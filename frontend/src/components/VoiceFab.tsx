import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { ArrowRight, MessageCircle, Mic, Send, Square, X } from 'lucide-react'
import { api, ApiError, type Lang } from '../lib/api'
import { listen } from '../lib/recognition'
import { speak as speakRaw, stopSpeaking } from '../lib/speech'
import { usePreferences } from '../context/Preferences'
import { UX_TEXT } from '../i18n/ux'
import { EaseAvatar } from './ui'

const TEXT: Record<Lang, { button: string; listening: string; tapAgain: string; again: string; open: string; fullChat: string; close: string; thinking: string; typeHere: string; send: string }> = {
  en: { button: 'Talk to Ease', listening: 'I am listening. Take your time…', tapAgain: 'Tap the microphone and speak.', again: 'Speak again', open: 'Open it', fullChat: 'Open full chat', close: 'Close', thinking: 'Thinking…', typeHere: 'Or type here, e.g. what is a painkiller', send: 'Send' },
  ms: { button: 'Cakap dengan Ease', listening: 'Saya sedang mendengar. Ambil masa anda…', tapAgain: 'Tekan mikrofon dan bercakap.', again: 'Cakap lagi', open: 'Buka', fullChat: 'Buka sembang penuh', close: 'Tutup', thinking: 'Sedang berfikir…', typeHere: 'Atau taip di sini, cth. apa itu demam', send: 'Hantar' },
  zh: { button: '和 Ease 说话', listening: '我在听，请慢慢说…', tapAgain: '点麦克风，然后说话。', again: '再说一次', open: '打开', fullChat: '打开完整对话', close: '关闭', thinking: '正在思考…', typeHere: '或在这里输入，例如：什么是止痛药', send: '发送' },
  ta: { button: 'Ease உடன் பேசுங்கள்', listening: 'நான் கேட்கிறேன். நிதானமாகப் பேசுங்கள்…', tapAgain: 'மைக்கைத் தட்டிப் பேசுங்கள்.', again: 'மீண்டும் பேசு', open: 'திற', fullChat: 'முழு உரையாடலைத் திற', close: 'மூடு', thinking: 'யோசிக்கிறேன்…', typeHere: 'அல்லது இங்கே தட்டச்சு செய்யுங்கள்', send: 'அனுப்பு' },
}

/**
 * A round microphone button that floats at the bottom of every app screen. One tap opens a small pop-up that
 * starts listening at once, sends what was said to the Java assistant, shows and reads out the answer.
 */
export function VoiceFab() {
  const { t, prefs, update, speak } = usePreferences()
  const x = TEXT[prefs.language]
  const u = UX_TEXT[prefs.language]
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [listening, setListening] = useState(false)
  const [busy, setBusy] = useState(false)
  const [heard, setHeard] = useState('')
  const [reply, setReply] = useState<{ text: string; go?: string | null } | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [typed, setTyped] = useState('')
  const stopRef = useRef<() => void>(() => {})
  // true while Ease itself is moving to a page: the pop-up stays open so the answer can still be read
  const easeMoving = useRef(false)

  // close the pop-up when the page changes, and stop the microphone when it closes
  useEffect(() => {
    if (easeMoving.current) { easeMoving.current = false; return }
    setOpen(false)
  }, [pathname])
  useEffect(() => { if (!open) { stopRef.current(); setListening(false) } }, [open])
  useEffect(() => () => stopRef.current(), [])

  const go = (to: string) => { setOpen(false); navigate(to) }

  const ask = async (text: string) => {
    setBusy(true)
    try {
      const r = await api.assistant(text, prefs.language)
      const replyLang = r.language ?? prefs.language
      setReply({ text: r.reply, go: r.navigate })
      if (r.action === 'elderlyOn') update({ elderlyMode: true })
      if (r.action === 'elderlyOff') update({ elderlyMode: false })
      if (r.action === 'ACCESSIBLE_BOOKING' && r.navigate) {
        update({ language: replyLang })
        const target = r.navigate + '&voice=1'
        let moved = false
        const move = () => { if (!moved) { moved = true; go(target) } }
        speakRaw(r.reply, replyLang, 0.92, move)
        setTimeout(move, 12000)
        return
      }
      if (r.action === 'EMERGENCY_MODE' && r.navigate) {
        speakRaw(r.reply, replyLang, 0.92)
        go(r.navigate)
        return
      }
      speak(r.reply, replyLang)
      // take the person straight to the page the answer is about, keeping the answer on screen
      if (r.navigate) {
        const target = r.navigate
        setTimeout(() => {
          easeMoving.current = target.split('?')[0] !== window.location.pathname
          navigate(target)
        }, 1200)
      }
    } catch (e) {
      const msg = e instanceof ApiError && e.status !== 0 ? e.message : u.serverDown
      setReply({ text: msg })
      speak(msg)
    } finally {
      setBusy(false)
    }
  }

  const startListening = () => {
    stopSpeaking()
    setNotice(null)
    setReply(null)
    setHeard('')
    setListening(true)
    stopRef.current = listen(
      prefs.language,
      setHeard,
      (final) => {
        setListening(false)
        if (final.trim()) { setHeard(final); ask(final) }
      },
      (err) => {
        setListening(false)
        setNotice(err === 'unsupported' ? t('speechUnsupported') : err)
      },
    )
  }

  const toggleMic = () => (listening ? stopRef.current() : startListening())

  const openPopup = () => {
    setOpen(true)
    startListening()
  }

  // the big "Talk to Ease" button on the home page opens this same pop-up
  useEffect(() => {
    const onTalk = () => openPopup()
    window.addEventListener('careease:talk', onTalk)
    return () => window.removeEventListener('careease:talk', onTalk)
  })

  // the full assistant page already has its own big microphone
  if (pathname.startsWith('/medibridge/assistant')) return null

  return (
    <div className="print:hidden">
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog" aria-modal="false" aria-label={x.button}
            initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-3 bottom-44 z-40 mx-auto max-w-sm rounded-3xl border border-line bg-surface p-5 shadow-lift sm:inset-x-auto sm:right-6 sm:w-[22rem] lg:bottom-28"
          >
            <div className="flex items-center gap-3">
              <EaseAvatar size={40} thinking={busy || listening} />
              <p className="flex-1 text-lg font-extrabold">{u.chatName}</p>
              <button type="button" onClick={() => setOpen(false)} aria-label={x.close}
                className="grid size-11 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-ink">
                <X className="size-5" aria-hidden />
              </button>
            </div>

            <div className="mt-4 flex min-h-24 flex-col gap-3" aria-live="polite">
              {heard && <p className="self-end rounded-2xl rounded-br-md bg-brand px-4 py-2.5 text-white">{heard}</p>}
              {listening && !heard && <p className="text-lg text-muted">{x.listening}</p>}
              {busy && <p className="text-muted">{x.thinking}</p>}
              {reply && (
                <div className="rounded-2xl rounded-bl-md bg-surface-2 px-4 py-3">
                  <p className="text-lg leading-relaxed">{reply.text}</p>
                  {reply.go && reply.go.split('?')[0] !== pathname && (
                    <button type="button" onClick={() => go(reply.go!)}
                      className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand px-4 font-bold text-white">
                      {x.open} <ArrowRight className="size-4" aria-hidden />
                    </button>
                  )}
                </div>
              )}
              {notice && <p className="text-sm font-semibold text-danger" role="alert">{notice}</p>}
              {!listening && !busy && !reply && !notice && !heard && <p className="text-muted">{x.tapAgain}</p>}
            </div>

            {/* typing works too: for quiet places, or browsers without speech recognition */}
            <form className="mt-3 flex gap-2" onSubmit={(e) => {
              e.preventDefault()
              const q = typed.trim()
              if (!q || busy) return
              stopRef.current(); setNotice(null); setReply(null); setHeard(q); setTyped(''); ask(q)
            }}>
              <input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={x.typeHere} aria-label={x.typeHere} maxLength={300}
                className="min-h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 text-base outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
              <button type="submit" disabled={!typed.trim() || busy} aria-label={x.send}
                className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand text-white disabled:opacity-50">
                <Send className="size-5" aria-hidden />
              </button>
            </form>

            <div className="mt-4 flex items-center gap-3">
              <button type="button" onClick={toggleMic} disabled={busy}
                aria-label={listening ? x.close : x.again}
                className={clsx('relative grid size-16 shrink-0 place-items-center rounded-full text-white shadow-lift transition-colors disabled:opacity-60',
                  listening ? 'bg-danger' : 'bg-brand')}>
                {listening && <span className="absolute inset-0 animate-ping rounded-full bg-danger/40" aria-hidden />}
                {listening ? <Square className="relative size-6" aria-hidden /> : <Mic className="relative size-7" aria-hidden />}
              </button>
              <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
                {!listening && <span className="font-bold">{x.again}</span>}
                <button type="button" onClick={() => go('/medibridge/assistant')}
                  className="inline-flex min-h-9 items-center gap-1.5 text-sm font-bold text-brand hover:underline">
                  <MessageCircle className="size-4" aria-hidden /> {x.fullChat}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* the home page has its own big Talk to Ease button, so the small one is not shown there */}
      {pathname !== '/dashboard' && <motion.button
        type="button"
        onClick={() => (open ? setOpen(false) : openPopup())}
        aria-label={x.button}
        aria-expanded={open}
        whileTap={{ scale: 0.94 }}
        className={clsx('fixed right-4 z-40 flex min-h-16 items-center gap-2 rounded-full pl-4 pr-5 font-extrabold shadow-lift ring-4 ring-surface transition-colors sm:right-6 lg:bottom-8',
          // Mind Garden has its own tab bar above the bottom menu: sit above it so no tab is covered
          pathname.startsWith('/mind-motion/garden') ? 'bottom-44' : 'bottom-24',
          open ? 'border border-line bg-surface-2 text-ink' : 'bg-hero text-white')}
      >
        <span className={clsx('grid size-10 place-items-center rounded-full', open ? 'bg-surface' : 'bg-white/20')}>
          {open ? <X className="size-6" aria-hidden /> : <Mic className="size-6" aria-hidden />}
        </span>
        <span className="hidden sm:inline">{x.button}</span>
      </motion.button>}
    </div>
  )
}
