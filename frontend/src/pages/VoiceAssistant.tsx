import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { ArrowRight, CalendarClock, MapPin, Mic, MicOff, Send, ShieldQuestion } from 'lucide-react'
import { api, ApiError, type Lang } from '../lib/api'
import { speak as speakRaw } from '../lib/speech'
import { CARE_TEXT } from '../i18n/care'
import { UX_TEXT } from '../i18n/ux'
import { listen, recognitionSupported } from '../lib/recognition'
import { useAsync } from '../lib/useAsync'
import { usePreferences } from '../context/Preferences'
import { AiBadge, Badge, Card, CareNote, EaseAvatar, SpeakButton } from '../components/ui'
import { TriageFlow } from '../components/TriageFlow'
import { useSystemStatus } from '../lib/SystemStatus'

type Turn =
  | { id: number; kind: 'text'; who: 'you' | 'ease'; text: string; navigate?: string | null }
  | { id: number; kind: 'triage' }

const LANG_CHIPS: { code: Lang; label: string }[] = [
  { code: 'en', label: 'English' }, { code: 'ms', label: 'Bahasa Melayu' }, { code: 'zh', label: '中文' }, { code: 'ta', label: 'தமிழ்' },
]

const EXAMPLES: Record<Lang, string[]> = {
  en: ['I don’t feel well. I want to see a doctor.', 'Show my medication reminders', 'I took my medicine', 'Explain my prescription', 'Open my appointment information', 'Make the text bigger'],
  ms: ['Saya tak sihat. Saya nak jumpa doktor.', 'Tunjuk peringatan ubat saya', 'Saya sudah makan ubat', 'Terangkan preskripsi saya', 'Temujanji saya', 'Besarkan teks'],
  zh: ['我不舒服，我想看医生。', '显示我的服药提醒', '我吃了药', '解释我的处方', '我的预约', '放大字体'],
  ta: ['உடம்பு சரியில்லை. மருத்துவரைப் பார்க்க வேண்டும்.', 'என் மருந்து நினைவூட்டல்களைக் காட்டு', 'நான் மருந்து எடுத்தேன்', 'என் மருந்துச்சீட்டை விளக்கு', 'என் சந்திப்பு', 'பெரிய எழுத்து'],
}

/**
 * Ease, the CareEase helper: a calm chat with voice input, quick-reply chips, a typing indicator and structured
 * cards. Java understands every command (VoiceAssistant + VoiceCommand subclasses) and runs the urgency rules.
 */
export default function VoiceAssistant() {
  const sysStatus = useSystemStatus()
  const { t, prefs, update, speak } = usePreferences()
  const u = UX_TEXT[prefs.language]
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [turns, setTurns] = useState<Turn[]>(() => (params.get('triage') === '1' ? [{ id: 1, kind: 'triage' }] : []))
  const [live, setLive] = useState('')
  const [listening, setListening] = useState(false)
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const stopRef = useRef<() => void>(() => {})
  const endRef = useRef<HTMLDivElement>(null)
  const appointment = useAsync(api.nextAppointment)
  const profile = useAsync(api.profile)
  // The language the microphone listens for. It starts as the app language and can be switched with one tap,
  // so a Mandarin speaker can talk even when the screen is in English.
  const [spokenLang, setSpokenLang] = useState<Lang>(prefs.language)
  const lang = spokenLang

  useEffect(() => () => stopRef.current(), [])
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) }, [turns, busy])

  const add = (turn: Omit<Extract<Turn, { kind: 'text' }>, 'id' | 'kind'>) =>
    setTurns((ts) => [...ts, { id: Date.now() + Math.random(), kind: 'text', ...turn }])

  const startTriage = () => setTurns((ts) => [...ts, { id: Date.now(), kind: 'triage' }])

  const ask = async (text: string) => {
    if (!text.trim()) return
    setBusy(true)
    add({ who: 'you', text })
    try {
      const r = await api.assistant(text, lang)
      const replyLang = r.language ?? lang
      if (r.action === 'elderlyOn') update({ elderlyMode: true })
      if (r.action === 'elderlyOff') update({ elderlyMode: false })
      add({ who: 'ease', text: r.reply, navigate: r.navigate })
      if (r.action === 'ACCESSIBLE_BOOKING' && r.navigate) {
        // The guided task: switch the whole app to the language the person spoke and to Elderly Mode,
        // then open the booking steps once the answer has been read out.
        update({ elderlyMode: true, language: replyLang })
        setSpokenLang(replyLang)
        const target = r.navigate + '&voice=1'
        let moved = false
        const move = () => { if (!moved) { moved = true; navigate(target) } }
        speakRaw(r.reply, replyLang, 0.92, move)
        setTimeout(move, 12000)
        return
      }
      if (r.action === 'EMERGENCY_MODE' && r.navigate) {
        update({ elderlyMode: true })
        speakRaw(r.reply, replyLang, 0.92)
        navigate(r.navigate)
        return
      }
      speak(r.reply, replyLang)
      // Ease takes the person straight to the page the answer is about (a word, a screen, their medicines)
      if (r.navigate && r.navigate !== '/medibridge/assistant') setTimeout(() => navigate(r.navigate!), 1200)
    } catch (e) {
      const msg = e instanceof ApiError && e.status !== 0 ? e.message : u.serverDown
      add({ who: 'ease', text: msg })
      speak(msg)
    } finally {
      setBusy(false)
    }
  }

  const toggleMic = () => {
    if (listening) {
      stopRef.current()
      return
    }
    setNotice(null)
    setLive('')
    setListening(true)
    stopRef.current = listen(
      lang,
      setLive,
      (final) => {
        setListening(false)
        setLive('')
        if (final) ask(final)
      },
      (err) => {
        setListening(false)
        setNotice(err === 'unsupported' ? t('speechUnsupported') : err)
      },
    )
  }

  const submitTyped = (e: FormEvent) => {
    e.preventDefault()
    ask(typed)
    setTyped('')
  }

  const hello = u.chatHello.replace('{name}', profile.data?.displayName || '')

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <Card className="flex min-h-[70vh] flex-col overflow-hidden">
        {/* who you are talking to */}
        <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">
          <EaseAvatar size={48} thinking={busy || listening} />
          <div className="min-w-[10rem] flex-1">
            <h1 className="text-xl font-extrabold">{u.chatName}</h1>
            <p className="text-sm text-muted">{u.chatRole}</p>
          </div>
          <AiBadge ai={false} />
        </div>

        {/* conversation */}
        <div className="flex flex-1 flex-col gap-3 overflow-y-auto bg-surface-2/40 px-4 py-5 md:px-5" aria-live="polite">
          <Bubble who="ease">{hello}</Bubble>
          <AnimatePresence initial={false}>
            {turns.map((turn) => turn.kind === 'triage' ? (
              <motion.div key={turn.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="ml-11">
                <TriageFlow />
              </motion.div>
            ) : (
              <motion.div key={turn.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                <Bubble who={turn.who}>
                  {turn.text}
                  {turn.who === 'ease' && (
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <SpeakButton text={turn.text} />
                      {turn.navigate && (
                        <button onClick={() => navigate(turn.navigate!)}
                          className="inline-flex min-h-10 items-center gap-1 rounded-xl px-2.5 text-sm font-bold text-brand hover:bg-brand-soft">
                          {t('openPage')} <ArrowRight className="size-4" aria-hidden />
                        </button>
                      )}
                    </div>
                  )}
                </Bubble>
              </motion.div>
            ))}
          </AnimatePresence>
          {busy && (
            <div className="flex items-end gap-2" role="status" aria-label={u.thinking}>
              <EaseAvatar size={32} thinking />
              <div className="flex gap-1 rounded-3xl rounded-bl-md border border-line bg-surface px-4 py-3.5">
                {[0, 1, 2].map((i) => <span key={i} className="typing-dot size-2 rounded-full bg-muted" style={{ animationDelay: `${i * 0.15}s` }} />)}
              </div>
            </div>
          )}
          {listening && (
            <div className="flex justify-end"><div className="max-w-[85%] rounded-3xl rounded-br-md border-2 border-dashed border-brand/50 px-4 py-3 text-muted">{live || t('listening')}</div></div>
          )}
          <div ref={endRef} />
        </div>

        {/* quick replies + input */}
        <div className="border-t border-line bg-surface px-4 pb-4 pt-3 md:px-5">
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-3" role="group" aria-label={t('examples')}>
            <button onClick={startTriage} className="tone-coral inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-bold">
              <ShieldQuestion className="size-4" aria-hidden /> {u.triageChip}
            </button>
            {EXAMPLES[lang].map((ex) => (
              <button key={ex} onClick={() => ask(ex)} disabled={busy}
                className="min-h-11 shrink-0 rounded-full border border-line bg-surface px-4 text-sm font-semibold hover:border-brand hover:bg-brand-soft">
                {ex}
              </button>
            ))}
          </div>
          <form onSubmit={submitTyped} className="flex items-center gap-2">
            <motion.button type="button" onClick={toggleMic} disabled={busy} whileTap={{ scale: 0.94 }}
              aria-pressed={listening} aria-label={listening ? t('listening') : t('tapToSpeak')}
              className={clsx('relative grid size-14 shrink-0 place-items-center rounded-full text-white shadow-md transition-colors disabled:opacity-60',
                listening ? 'bg-danger' : 'bg-brand hover:bg-brand-strong')}>
              {listening && <motion.span className="absolute inset-0 rounded-full bg-danger/40" animate={{ scale: [1, 1.4], opacity: [0.6, 0] }} transition={{ repeat: Infinity, duration: 1.2 }} />}
              {listening ? <MicOff className="size-6" /> : <Mic className="size-6" />}
            </motion.button>
            <input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={t('typeInstead')} aria-label={t('typeInstead')}
              className="min-h-14 min-w-0 flex-1 rounded-2xl border border-line bg-surface-2 px-4 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
            <button type="submit" disabled={busy || !typed.trim()} aria-label={t('send')}
              className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand text-white disabled:opacity-40">
              <Send className="size-5" />
            </button>
          </form>
          {(!recognitionSupported || notice) && <p className="mt-2 text-sm text-warn">{notice ?? t('speechUnsupported')}</p>}
        </div>
      </Card>

      <div className="flex flex-col gap-4">
        <Card className="p-5">
          <p className="mb-2 text-sm font-bold text-muted">{CARE_TEXT[prefs.language].speakIn}</p>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={CARE_TEXT[prefs.language].speakIn}>
            {LANG_CHIPS.map((l) => (
              <button key={l.code} role="radio" aria-checked={spokenLang === l.code} onClick={() => setSpokenLang(l.code)}
                className={clsx('min-h-11 rounded-2xl border-2 px-2 text-sm font-bold',
                  spokenLang === l.code ? 'border-brand bg-brand-soft text-brand' : 'border-line hover:border-muted')}>
                {l.label}
              </button>
            ))}
          </div>
        </Card>

        {appointment.data && (
          <Card className="p-5">
            <div className="flex items-center gap-2">
              <span className="tone-sky grid size-9 place-items-center rounded-xl"><CalendarClock className="size-5" aria-hidden /></span>
              <h2 className="font-bold">{t('nextAppointment')}</h2>
              {sysStatus?.mode === 'demo' && <Badge tone="neutral">{t('demoProfile')}</Badge>}
            </div>
            <p className="mt-3 font-semibold">{appointment.data.title}</p>
            <p className="mt-1 text-muted">
              {new Date(appointment.data.when).toLocaleString(undefined, { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><MapPin className="size-4" aria-hidden /> {appointment.data.place}</p>
          </Card>
        )}
        <CareNote className="px-1" />
        <p className="px-1 text-xs text-muted">{t('speechNote')}</p>
      </div>
    </div>
  )
}

function Bubble({ who, children }: { who: 'you' | 'ease'; children: React.ReactNode }) {
  if (who === 'you') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-3xl rounded-br-md bg-brand px-4 py-3 leading-relaxed text-white">{children}</div>
      </div>
    )
  }
  return (
    <div className="flex items-end gap-2">
      <EaseAvatar size={32} />
      <div className="max-w-[85%] rounded-3xl rounded-bl-md border border-line bg-surface px-4 py-3 leading-relaxed shadow-card">{children}</div>
    </div>
  )
}
