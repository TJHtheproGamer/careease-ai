import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { Check, IdCard, Languages, Maximize2, Phone, Siren, Square, UserPlus, Users, Volume2, X } from 'lucide-react'
import { api, ApiError, type EmergencyCardView, type EmergencyStored, type EmergencyView, type Lang } from '../lib/api'
import { speak, stopSpeaking } from '../lib/speech'
import { usePreferences } from '../context/Preferences'
import { EMERGENCY_TEXT } from '../i18n/emergency'
import { Badge, Button, Card, ErrorNote, Skeleton } from '../components/ui'
import { ShareLocation } from '../components/ShareLocation'

const LANG_NAMES: Record<Lang, string> = { en: 'English', ms: 'Bahasa Melayu', zh: '中文', ta: 'தமிழ்' }
const COMMUNICATION = ['SIMPLE_SPOKEN', 'WRITTEN', 'INTERPRETER', 'HARD_OF_HEARING']
const BLOOD = ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

function CardRows({ card, big }: { card: EmergencyCardView; big?: boolean }) {
  return (
    <dl className={clsx('grid gap-x-6', big ? 'gap-y-5 md:grid-cols-2' : 'gap-y-3 sm:grid-cols-2')}>
      {card.rows.map((r) => (
        <div key={r.key} className={clsx(r.key === 'SYMPTOMS' && 'sm:col-span-2')}>
          <dt className={clsx('font-semibold uppercase tracking-wide', big ? 'text-base text-white/70' : 'text-xs text-muted')}>{r.label}</dt>
          <dd className={clsx('font-bold', big ? 'text-3xl leading-snug' : 'text-lg', r.empty && 'font-normal opacity-60',
            r.key === 'SYMPTOMS' && !r.empty && (big ? 'text-red-300' : 'text-danger'))}>{r.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/**
 * Emergency Mode. 999 comes first and is never behind a question. Below it: the emergency contact, the symptoms the
 * person taps, and the emergency communication card built by Java in the responder's language, which can be
 * read aloud or shown full screen. Nothing here judges how serious the situation is.
 */
export default function EmergencyMode() {
  const { prefs } = usePreferences()
  const lang = prefs.language
  const e = EMERGENCY_TEXT[lang]
  const [responder, setResponder] = useState<Lang>('en')
  const [view, setView] = useState<EmergencyView | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [alerted, setAlerted] = useState(false)
  const [speaking, setSpeaking] = useState<'responder' | 'mine' | null>(null)
  const [big, setBig] = useState(false)
  const [form, setForm] = useState<Omit<EmergencyStored, 'symptoms' | 'symptomsAt'> | null>(null)
  const [savedNote, setSavedNote] = useState(false)
  const [busy, setBusy] = useState(false)
  const opened = useRef(false)

  const call = async (action: () => Promise<EmergencyView>) => {
    setError(null)
    try {
      const v = await action()
      setView(v)
      return v
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong.')
      return null
    }
  }

  // Opening Emergency Mode is recorded once; later loads only refresh the card.
  useEffect(() => {
    const first = !opened.current
    opened.current = true
    call(() => (first ? api.openEmergency(lang, responder) : api.emergencyView(lang, responder))).then((v) => {
      if (v && first) {
        const { symptoms: _s, symptomsAt: _a, ...stored } = v.stored
        setForm(stored)
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, responder])

  useEffect(() => () => stopSpeaking(), [])

  const toggleSymptom = (key: string) => {
    if (!view) return
    const now = view.symptomOptions.filter((o) => (o.key === key ? !o.selected : o.selected)).map((o) => o.key)
    call(() => api.setSymptoms(now, lang, responder))
  }

  const say = (which: 'responder' | 'mine') => {
    if (!view) return
    if (speaking === which) {
      stopSpeaking()
      setSpeaking(null)
      return
    }
    const card = which === 'responder' ? view.responder : view.mine
    setSpeaking(which)
    speak(card.message, card.language, 0.85, () => setSpeaking(null))
  }

  const sendAlert = async () => {
    setBusy(true)
    if (await call(() => api.emergencyAlert(lang, responder))) {
      setAlerted(true)
      setConfirming(false)
    }
    setBusy(false)
  }

  const save = async (ev: FormEvent) => {
    ev.preventDefault()
    if (!form) return
    setBusy(true)
    setSavedNote(false)
    if (await call(() => api.saveEmergencyCard(form, lang, responder))) setSavedNote(true)
    setBusy(false)
  }

  const contact = view?.contact

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* 1. 999 first, always */}
      <div className="rounded-3xl border-2 border-danger/40 bg-danger-soft p-4 md:p-5">
        <div className="mb-3 flex items-center gap-3 text-danger">
          <Siren className="size-8 shrink-0" aria-hidden />
          <h1 className="text-2xl font-bold md:text-3xl">{e.title}</h1>
        </div>
        <p className="mb-4 text-lg font-medium">{e.intro}</p>
        <motion.a href="tel:999" whileTap={{ scale: 0.97 }}
          className="flex min-h-24 flex-col items-center justify-center rounded-2xl bg-danger px-6 py-4 text-white shadow-lg">
          <span className="flex items-center gap-3 text-3xl font-extrabold md:text-4xl"><Phone className="size-9" aria-hidden /> {e.sos}</span>
          <span className="mt-1 text-sm text-white/85">{e.sosSub}</span>
        </motion.a>
        <div className="mt-3"><ShareLocation /></div>
      </div>

      {error && <ErrorNote message={error} />}
      {!view && !error && <Skeleton className="h-64" />}

      {view && (
        <>
          {/* 2. Emergency contact + family alert */}
          <Card className="p-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex items-center gap-2 text-sm font-semibold text-muted">
                <Languages className="size-4" aria-hidden /> {e.preferredLanguage}:
                <Badge tone="brand" className="text-sm">{LANG_NAMES[view.stored.preferredLanguage]}</Badge>
              </span>
              <span className="text-sm text-muted">· {e.comm[view.stored.communication]}</span>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {contact ? (
                <a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}
                  className="flex min-h-16 items-center gap-3 rounded-2xl border-2 border-brand bg-brand-soft px-4 text-lg font-bold text-brand">
                  <Phone className="size-6 shrink-0" aria-hidden />
                  <span className="min-w-0">
                    <span className="block truncate">{e.callContact} {contact.name}</span>
                    <span className="block text-sm font-semibold opacity-80">{contact.relation} · {contact.phone}</span>
                  </span>
                </a>
              ) : (
                <Link to="/medibridge/family" className="flex min-h-16 items-center gap-3 rounded-2xl border-2 border-dashed border-line px-4 font-semibold text-muted">
                  <UserPlus className="size-6" aria-hidden /> {e.noContact}
                </Link>
              )}
              {alerted ? (
                <p className="flex min-h-16 items-center gap-2 rounded-2xl bg-ok-soft px-4 font-semibold text-ok"><Check className="size-5 shrink-0" /> {e.alerted}</p>
              ) : confirming ? (
                <div className="rounded-2xl border-2 border-line p-3">
                  <p className="mb-2 font-semibold">{e.confirmAlert}</p>
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="secondary" onClick={() => setConfirming(false)}>{e.cancel}</Button>
                    <Button loading={busy} onClick={sendAlert}>{e.yesAlert}</Button>
                  </div>
                </div>
              ) : (
                <Button variant="secondary" size="lg" className="min-h-16" icon={<Users className="size-6" />} onClick={() => setConfirming(true)}>{e.alertFamily}</Button>
              )}
            </div>
          </Card>

          {/* 3. What I feel (user-selected, never diagnosed) */}
          <Card className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold">{e.whatFeel}</h2>
              {view.stored.symptoms.length > 0 && (
                <button onClick={() => call(() => api.setSymptoms([], lang, responder))} className="text-sm font-semibold text-muted underline">{e.clear}</button>
              )}
            </div>
            <p className="mb-3 text-sm text-muted">{e.whatFeelHelp}</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
              {view.symptomOptions.map((o) => (
                <button key={o.key} onClick={() => toggleSymptom(o.key)} aria-pressed={o.selected}
                  className={clsx('min-h-16 rounded-2xl border-2 px-3 py-2 text-base font-semibold transition-colors',
                    o.selected ? 'border-danger bg-danger text-white' : 'border-line bg-surface hover:border-danger')}>
                  {o.selected && <Check className="mr-1 inline size-4" aria-hidden />}{o.name}
                </button>
              ))}
            </div>
          </Card>

          {/* 4. The emergency communication card */}
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface-2 px-5 py-4">
              <div className="flex items-center gap-2">
                <IdCard className="size-6 text-brand" aria-hidden />
                <div>
                  <h2 className="text-xl font-bold">{e.cardTitle}</h2>
                  <p className="text-sm text-muted">{e.cardHelp}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5" role="radiogroup" aria-label={e.showIn}>
                <span className="mr-1 text-sm font-semibold text-muted">{e.showIn}:</span>
                {(Object.keys(LANG_NAMES) as Lang[]).map((l) => (
                  <button key={l} role="radio" aria-checked={responder === l} onClick={() => setResponder(l)}
                    className={clsx('min-h-10 rounded-full border-2 px-3 text-sm font-semibold',
                      responder === l ? 'border-brand bg-brand text-white' : 'border-line hover:border-brand')}>
                    {LANG_NAMES[l]}
                  </button>
                ))}
              </div>
            </div>
            <div className="p-5">
              <p className="mb-3 text-sm font-bold uppercase tracking-wide text-danger">{view.responder.title}</p>
              <CardRows card={view.responder} />
              <p className="mt-4 text-xs text-muted">{view.responder.disclaimer}</p>
              <div className="mt-5 grid gap-2 sm:grid-cols-3">
                <Button size="lg" icon={speaking === 'responder' ? <Square className="size-5" /> : <Volume2 className="size-6" />} onClick={() => say('responder')}>
                  {speaking === 'responder' ? e.stop : e.speak}
                </Button>
                <Button variant="secondary" size="lg" icon={speaking === 'mine' ? <Square className="size-5" /> : <Volume2 className="size-6" />} onClick={() => say('mine')}>
                  {speaking === 'mine' ? e.stop : e.hearMine}
                </Button>
                <Button variant="secondary" size="lg" icon={<Maximize2 className="size-5" />} onClick={() => setBig(true)}>{e.fullScreen}</Button>
              </div>
              <blockquote className="mt-4 rounded-xl border-l-4 border-brand bg-surface-2 p-3 text-sm italic text-muted">“{view.responder.message}”</blockquote>
            </div>
          </Card>

          {/* 5. What the person chose to store */}
          {form && (
            <Card className="p-5">
              <details>
                <summary className="cursor-pointer text-lg font-bold">{e.myInfo}</summary>
                <p className="mt-1 text-sm text-muted">{e.myInfoHelp}</p>
                <form onSubmit={save} className="mt-4 grid gap-3 sm:grid-cols-2">
                  <label className="flex flex-col gap-1 text-sm font-semibold">
                    {e.preferredLanguage}
                    <select value={form.preferredLanguage} onChange={(ev) => setForm({ ...form, preferredLanguage: ev.target.value as Lang })}
                      className="min-h-11 rounded-xl border border-line bg-surface px-3 font-normal">
                      {(Object.keys(LANG_NAMES) as Lang[]).map((l) => <option key={l} value={l}>{LANG_NAMES[l]}</option>)}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1 text-sm font-semibold">
                    {e.communication}
                    <select value={form.communication} onChange={(ev) => setForm({ ...form, communication: ev.target.value })}
                      className="min-h-11 rounded-xl border border-line bg-surface px-3 font-normal">
                      {COMMUNICATION.map((c) => <option key={c} value={c}>{e.comm[c]}</option>)}
                    </select>
                  </label>
                  {(['conditions', 'allergies', 'notes'] as const).map((k) => (
                    <label key={k} className={clsx('flex flex-col gap-1 text-sm font-semibold', k === 'notes' && 'sm:col-span-2')}>
                      {e[k]}
                      <input value={form[k]} maxLength={200} onChange={(ev) => setForm({ ...form, [k]: ev.target.value })}
                        className="min-h-11 rounded-xl border border-line bg-surface px-3 font-normal outline-none focus:border-brand" />
                    </label>
                  ))}
                  <label className="flex flex-col gap-1 text-sm font-semibold">
                    {e.bloodType}
                    <select value={form.bloodType} onChange={(ev) => setForm({ ...form, bloodType: ev.target.value })}
                      className="min-h-11 rounded-xl border border-line bg-surface px-3 font-normal">
                      {BLOOD.map((b) => <option key={b} value={b}>{b || e.unknown}</option>)}
                    </select>
                  </label>
                  <label className="flex min-h-11 items-center gap-2 text-sm font-semibold sm:col-span-2">
                    <input type="checkbox" className="size-5 accent-[var(--brand)]" checked={form.shareMedicines}
                      onChange={(ev) => setForm({ ...form, shareMedicines: ev.target.checked })} />
                    {e.shareMedicines}
                  </label>
                  <div className="flex items-center gap-3 sm:col-span-2">
                    <Button type="submit" loading={busy}>{e.save}</Button>
                    {savedNote && <span className="flex items-center gap-1 text-sm font-semibold text-ok"><Check className="size-4" /> {e.saved}</span>}
                  </div>
                </form>
              </details>
            </Card>
          )}
        </>
      )}

      {/* Full-screen card to hold up to responders */}
      <AnimatePresence>
        {big && view && (
          <motion.div role="dialog" aria-modal="true" aria-label={view.responder.title}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 overflow-y-auto bg-black p-6 text-white md:p-10">
            <div className="mx-auto max-w-5xl">
              <div className="mb-6 flex items-center justify-between gap-4">
                <p className="flex items-center gap-3 text-2xl font-extrabold uppercase tracking-wide text-red-400 md:text-4xl">
                  <Siren className="size-10" aria-hidden /> {view.responder.title}
                </p>
                <button onClick={() => setBig(false)} aria-label={e.closeCard}
                  className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/15 hover:bg-white/25"><X className="size-8" /></button>
              </div>
              <CardRows card={view.responder} big />
              <div className="mt-8 flex flex-wrap gap-3">
                <button onClick={() => say('responder')}
                  className="inline-flex min-h-16 items-center gap-3 rounded-2xl bg-white px-6 text-xl font-bold text-black">
                  {speaking === 'responder' ? <Square className="size-6" /> : <Volume2 className="size-7" />} {speaking === 'responder' ? e.stop : e.speak}
                </button>
                <a href="tel:999" className="inline-flex min-h-16 items-center gap-3 rounded-2xl bg-red-600 px-6 text-xl font-bold">
                  <Phone className="size-7" /> 999
                </a>
              </div>
              <p className="mt-6 text-sm text-white/60">{view.responder.disclaimer}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
