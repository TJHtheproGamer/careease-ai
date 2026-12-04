import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router'
import { motion } from 'framer-motion'
import clsx from 'clsx'
import {
  Accessibility, AlertOctagon, ArrowLeft, Brain, Building2, CalendarCheck, CalendarClock, Check, Clock, Hospital, Languages, LocateFixed,
  Droplets, Frown, HeartCrack, MapPin, Mic, MicOff, MessageCircleQuestion, Phone, Pill, Stethoscope, Thermometer, Users, Wind,
} from 'lucide-react'
import { api, ApiError, type Clinic, type ClinicList, type Booking, type VisitReason, type VoiceAnswer } from '../lib/api'
import { listen, recognitionSupported } from '../lib/recognition'
import { speak as speakRaw } from '../lib/speech'
import { usePreferences } from '../context/Preferences'
import { CARE_TEXT, LOCALE } from '../i18n/care'
import { Button, Card, ErrorNote, PageHeader, Skeleton } from '../components/ui'

type Step = 'reason' | 'safety' | 'emergency' | 'clinic' | 'time' | 'confirm' | 'done'
const ORDER: Step[] = ['reason', 'safety', 'clinic', 'time', 'confirm']
const REASONS: VisitReason[] = ['UNWELL', 'FOLLOW_UP', 'REFILL', 'OTHER']
/** Pictures for the five danger signs, in the order of CARE_TEXT.safetyList: chest pain, breathing, face/arm (stroke), bleeding, fainting/confused. */
const DANGER_ICONS = [HeartCrack, Wind, Frown, Droplets, Brain]

/** A picture and colour for each reason, so the first question is four big picture tiles. */
const REASON_ART: Record<VisitReason, { Icon: typeof Pill; colour: string }> = {
  UNWELL: { Icon: Thermometer, colour: '#e05d44' },
  FOLLOW_UP: { Icon: CalendarCheck, colour: '#2563eb' },
  REFILL: { Icon: Pill, colour: '#0e7c6b' },
  OTHER: { Icon: MessageCircleQuestion, colour: '#7c3aed' },
}

/** A big microphone button that hears one short answer and asks the Java backend what it means. */
function VoiceAnswerButton({ expectNumber, onAnswer, autoStart }: {
  expectNumber: boolean
  onAnswer: (a: VoiceAnswer) => void
  autoStart: boolean
}) {
  const { prefs } = usePreferences()
  const c = CARE_TEXT[prefs.language]
  const [listening, setListening] = useState(false)
  const [heard, setHeard] = useState('')
  const [note, setNote] = useState<string | null>(null)
  const stopRef = useRef<() => void>(() => {})

  const start = useCallback(() => {
    setNote(null)
    setHeard('')
    setListening(true)
    stopRef.current = listen(prefs.language, setHeard, async (text) => {
      setListening(false)
      if (!text) return
      try {
        const a = await api.voiceAnswer(text, expectNumber)
        if (a.answer === 'NONE') setNote(c.notUnderstood)
        else onAnswer(a)
      } catch {
        setNote(c.notUnderstood)
      }
    }, (err) => {
      setListening(false)
      if (err !== 'unsupported' && err !== 'no-speech' && err !== 'aborted') setNote(err)
    })
  }, [prefs.language, expectNumber, onAnswer, c.notUnderstood])

  useEffect(() => {
    if (autoStart && recognitionSupported) start()
    return () => stopRef.current()
  }, [autoStart, start])

  if (!recognitionSupported) return null
  return (
    <div className="flex flex-col items-center gap-2">
      <button onClick={() => (listening ? stopRef.current() : start())} aria-pressed={listening}
        className={clsx('inline-flex min-h-14 items-center gap-2 rounded-2xl px-5 text-lg font-semibold text-white shadow',
          listening ? 'bg-danger' : 'bg-accent')}>
        {listening ? <MicOff className="size-6" aria-hidden /> : <Mic className="size-6" aria-hidden />}
        {listening ? (heard || c.listening) : c.answerByVoice}
      </button>
      {note && <p className="text-center text-sm text-warn" role="status">{note}</p>}
    </div>
  )
}

function BigChoice({ onClick, children, tone = 'default', number, selected }: {
  onClick: () => void
  children: ReactNode
  tone?: 'default' | 'danger' | 'ok'
  number?: number
  selected?: boolean
}) {
  return (
    <motion.button whileTap={{ scale: 0.98 }} onClick={onClick}
      className={clsx('flex min-h-16 w-full items-center gap-4 rounded-2xl border-2 px-5 py-4 text-left text-lg font-semibold transition-colors',
        tone === 'danger' && 'border-danger/40 bg-danger-soft text-danger hover:border-danger',
        tone === 'ok' && 'border-ok/40 bg-ok-soft text-ok hover:border-ok',
        tone === 'default' && (selected ? 'border-brand bg-brand-soft' : 'border-line bg-surface hover:border-brand hover:bg-brand-soft'))}>
      {number !== undefined && (
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand text-base text-white" aria-hidden>{number}</span>
      )}
      <span className="min-w-0 flex-1">{children}</span>
    </motion.button>
  )
}

/**
 * Guided task: "I want to see a doctor". Reason -> safety check -> clinic -> time -> confirm -> booked.
 * Each step asks one question (spoken aloud) and can be answered by tapping or by voice. The Java backend checks
 * every rule (free slot, no clash, valid reason) and only books after the person says yes on the confirm step.
 */
export default function BookAppointment() {
  const { prefs } = usePreferences()
  const lang = prefs.language
  const c = CARE_TEXT[lang]
  const [params] = useSearchParams()
  const startReason = REASONS.find((r) => r === params.get('reason')) ?? null
  const fromVoice = params.get('voice') === '1'
  const handsFree = fromVoice || prefs.voiceMode

  const [step, setStep] = useState<Step>(startReason ? 'safety' : 'reason')
  const [reason, setReason] = useState<VisitReason | null>(startReason)
  const [clinics, setClinics] = useState<ClinicList | null>(null)
  const [locNote, setLocNote] = useState<string | null>(null)
  const [clinic, setClinic] = useState<Clinic | null>(null)
  const [slots, setSlots] = useState<string[] | null>(null)
  const [day, setDay] = useState(0)
  const [slot, setSlot] = useState<string | null>(null)
  const [familyNames, setFamilyNames] = useState<string>('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [booking, setBooking] = useState<Booking | null>(null)
  const [alerted, setAlerted] = useState(false)
  const [listenNow, setListenNow] = useState(false)

  const dateFmt = useMemo(() => new Intl.DateTimeFormat(LOCALE[lang], { weekday: 'long', day: 'numeric', month: 'long' }), [lang])
  const timeFmt = useMemo(() => new Intl.DateTimeFormat(LOCALE[lang], { hour: 'numeric', minute: '2-digit' }), [lang])
  const fullFmt = (iso: string) => `${dateFmt.format(new Date(iso))}, ${timeFmt.format(new Date(iso))}`

  // Family names for the confirm step.
  useEffect(() => {
    api.caregiverView(lang).then((v) => setFamilyNames(v.caregivers.map((p) => p.name).join(', '))).catch(() => setFamilyNames(''))
  }, [lang])

  const loadClinics = useCallback((lat?: number, lon?: number) => {
    setError(null)
    api.clinics(lang, lat, lon).then(setClinics).catch((e: Error) => setError(e.message))
  }, [lang])

  useEffect(() => {
    if (step === 'clinic' && !clinics) loadClinics()
  }, [step, clinics, loadClinics])

  useEffect(() => {
    if (step === 'time' && clinic) {
      setSlots(null)
      setDay(0)
      api.slots(clinic.id).then((r) => setSlots(r.slots)).catch((e: Error) => setError(e.message))
    }
  }, [step, clinic])

  // Group the free slots by day.
  const days = useMemo(() => {
    const groups: { key: string; slots: string[] }[] = []
    for (const s of slots ?? []) {
      const key = s.slice(0, 10)
      const g = groups.find((x) => x.key === key)
      if (g) g.slots.push(s)
      else groups.push({ key, slots: [s] })
    }
    return groups
  }, [slots])
  const daySlots = days[day]?.slots ?? []

  // Ask each step's question aloud; in hands-free mode, listen for the answer once the question has been read.
  const question = step === 'reason' ? c.reasonQ : step === 'safety' ? `${c.safetyQ} ${c.safetyList.join('. ')}.`
    : step === 'clinic' ? c.clinicQ : step === 'time' ? c.timeQ
    : step === 'confirm' && clinic && slot ? `${c.confirmQ}. ${clinic.name}. ${fullFmt(slot)}.`
    : step === 'emergency' ? `${c.emergencyTitle}. ${c.emergencyBody}`
    : step === 'done' ? `${c.doneTitle}. ${c.doneBody}` : ''
  const ready = !(step === 'clinic' && !clinics) && !(step === 'time' && !slots)
  useEffect(() => {
    setListenNow(false)
    if (!question || !ready) return
    const t = setTimeout(() => speakRaw(question, lang, 0.9, () => {
      if (handsFree && step !== 'emergency' && step !== 'done') setListenNow(true)
    }), 250)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, ready, lang])

  const go = (s: Step) => {
    setError(null)
    setStep(s)
    window.scrollTo({ top: 0 })
  }

  const chooseClinic = (cl: Clinic) => {
    setClinic(cl)
    setSlot(null)
    go('time')
  }

  const useLocation = () => {
    if (!navigator.geolocation) {
      setLocNote(c.locationFailed)
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => { setLocNote(null); loadClinics(pos.coords.latitude, pos.coords.longitude) },
      () => setLocNote(c.locationFailed),
      { timeout: 8000 },
    )
  }

  const confirm = async () => {
    if (!clinic || !slot || !reason) return
    setBusy(true)
    setError(null)
    try {
      const b = await api.book(clinic.id, slot, reason, !!familyNames) // family is always told when there is one
      setBooking(b)
      go('done')
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  const alertFamily = async () => {
    setBusy(true)
    try {
      await api.emergency('Booking safety check: an emergency sign was reported', lang)
      setAlerted(true)
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  const onVoice = (a: VoiceAnswer) => {
    setListenNow(false)
    if (step === 'reason' && a.answer === 'NUMBER' && a.number <= REASONS.length) {
      setReason(REASONS[a.number - 1]); go('safety')
    } else if (step === 'safety' && a.answer !== 'NUMBER') {
      go(a.answer === 'YES' ? 'emergency' : 'clinic')
    } else if (step === 'clinic' && a.answer === 'NUMBER' && clinics && a.number <= clinics.clinics.length) {
      chooseClinic(clinics.clinics[a.number - 1])
    } else if (step === 'time' && a.answer === 'NUMBER' && a.number <= daySlots.length) {
      setSlot(daySlots[a.number - 1]); go('confirm')
    } else if (step === 'confirm') {
      if (a.answer === 'YES') confirm()
      else if (a.answer === 'NO') go('time')
    }
  }

  const index = ORDER.indexOf(step)
  const backTo: Partial<Record<Step, Step>> = { safety: 'reason', clinic: 'safety', time: 'clinic', confirm: 'time', emergency: 'safety' }
  const voice = (expectNumber: boolean) => (
    <VoiceAnswerButton key={step + day} expectNumber={expectNumber} onAnswer={onVoice} autoStart={listenNow} />
  )

  return (
    <>
      {/* Elderly Mode keeps the screen short: no intro line (the confirm step still asks before anything is booked) */}
      <PageHeader back="/dashboard" icon={<Stethoscope className="size-6" />} title={c.bookTitle} subtitle={prefs.elderlyMode ? undefined : c.bookIntro} />

      <div className="mx-auto max-w-4xl">
        {index >= 0 && (
          <div className="mb-5 flex items-center gap-3" aria-label={`${index + 1} / ${ORDER.length}`}>
            {backTo[step] && (
              <button onClick={() => go(backTo[step]!)} className="inline-flex min-h-11 items-center gap-1 rounded-xl px-3 font-semibold text-muted hover:bg-surface-2">
                <ArrowLeft className="size-5" aria-hidden /> {c.back}
              </button>
            )}
            <div className="flex flex-1 gap-1.5">
              {ORDER.map((s, i) => (
                <span key={s} className={clsx('h-2 flex-1 rounded-full', i <= index ? 'bg-brand' : 'bg-surface-2')} />
              ))}
            </div>
            <span className="text-sm font-semibold text-muted">{index + 1} / {ORDER.length}</span>
          </div>
        )}

        {error && <div className="mb-4"><ErrorNote message={error} /></div>}

        <motion.div key={step} initial={{ opacity: 0.4, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.18 }}>
            {step === 'reason' && (
              <Card className="flex flex-col gap-3 p-5 md:p-6">
                <h2 className="text-2xl font-bold">{c.reasonQ}</h2>
                {/* four picture tiles in a 2 x 2 grid: all fit on one screen, even with bigger text */}
                <div className="grid grid-cols-2 gap-3">
                  {REASONS.map((r, i) => {
                    const { Icon, colour } = REASON_ART[r]
                    return (
                      <motion.button key={r} type="button" whileTap={{ scale: 0.97 }} onClick={() => { setReason(r); go('safety') }}
                        aria-label={`${i + 1}. ${c.reasons[r]}`}
                        style={{ background: reason === r ? `${colour}33` : `${colour}14`, borderColor: reason === r ? colour : `${colour}40` }}
                        className="relative flex min-h-36 flex-col items-center justify-center gap-2.5 rounded-3xl border-2 p-3 text-center transition-transform hover:-translate-y-0.5">
                        <span className="absolute left-3 top-3 grid size-7 place-items-center rounded-full bg-surface text-sm font-bold text-muted" aria-hidden>{i + 1}</span>
                        <span className="grid size-14 place-items-center rounded-full text-white shadow-card" style={{ background: colour }}><Icon className="size-7" aria-hidden /></span>
                        <span className="text-lg font-extrabold leading-tight">{c.reasons[r]}</span>
                      </motion.button>
                    )
                  })}
                </div>
                {voice(true)}
              </Card>
            )}

            {step === 'safety' && (
              <Card className="flex flex-col gap-4 p-5 md:p-6">
                <h2 className="text-2xl font-bold">{c.safetyQ}</h2>
                {/* the five danger signs as pictures (the short words stay: these must never be misread) */}
                <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                  {c.safetyList.map((s, i) => {
                    const Icon = DANGER_ICONS[i] ?? AlertOctagon
                    return (
                      <li key={s} className="flex flex-col items-center gap-2 rounded-2xl border-2 border-danger/30 bg-danger-soft/60 px-2 py-3 text-center">
                        <span className="grid size-14 place-items-center rounded-full bg-danger text-white shadow-card"><Icon className="size-7" aria-hidden /></span>
                        <span className="text-sm font-bold leading-snug">{s}</span>
                      </li>
                    )
                  })}
                </ul>
                <div className="grid gap-3 sm:grid-cols-2">
                  <BigChoice tone="danger" onClick={() => go('emergency')}>{c.safetyYes}</BigChoice>
                  <BigChoice tone="ok" onClick={() => go('clinic')}>{c.safetyNo}</BigChoice>
                </div>
                {voice(false)}
              </Card>
            )}

            {step === 'emergency' && (
              <Card className="flex flex-col gap-4 border-danger/40 p-5 md:p-6">
                <div className="flex items-center gap-3 text-danger">
                  <AlertOctagon className="size-8" aria-hidden />
                  <h2 className="text-2xl font-bold">{c.emergencyTitle}</h2>
                </div>
                <p className="text-lg">{c.emergencyBody}</p>
                <a href="tel:999" className="inline-flex min-h-16 items-center justify-center gap-3 rounded-2xl bg-danger px-6 text-2xl font-bold text-white shadow">
                  <Phone className="size-7" aria-hidden /> {c.call999}
                </a>
                {alerted ? (
                  <p className="flex items-center gap-2 rounded-xl bg-ok-soft px-4 py-3 font-semibold text-ok"><Check className="size-5" /> {c.familyAlerted}</p>
                ) : (
                  <Button variant="secondary" size="lg" loading={busy} icon={<Users className="size-5" />} onClick={alertFamily}>{c.alertFamily}</Button>
                )}
                <button onClick={() => go('clinic')} className="text-sm font-semibold text-muted underline">{c.notEmergency}</button>
              </Card>
            )}

            {step === 'clinic' && (
              <Card className="flex flex-col gap-3 p-5 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-2xl font-bold">{c.clinicQ}</h2>
                  <Button variant="secondary" icon={<LocateFixed className="size-5" />} onClick={useLocation}>{c.useLocation}</Button>
                </div>
                {locNote && <p className="text-sm font-semibold text-warn" role="alert">{locNote}</p>}
                {!clinics && [0, 1, 2].map((i) => <Skeleton key={i} className="h-24" />)}
                {clinics?.clinics.map((cl, i) => (
                  <BigChoice key={cl.id} number={i + 1} onClick={() => chooseClinic(cl)}>
                    <span className="flex items-center gap-2">
                      {cl.kind === 'HOSPITAL' ? <Hospital className="size-5 shrink-0 text-brand" aria-hidden /> : <Building2 className="size-5 shrink-0 text-brand" aria-hidden />}
                      <span className="truncate">{cl.name}</span>
                    </span>
                    <span className="mt-1 flex items-start gap-1.5 text-sm font-normal text-muted"><MapPin className="mt-0.5 size-4 shrink-0" aria-hidden /> {cl.address}</span>
                    {/* the facts as pictures: distance, language, wheelchair, opening hours (the words are in the tooltip / screen reader) */}
                    <span className="mt-2 flex flex-wrap items-center gap-1.5 text-sm font-bold">
                      <span title={`${cl.distanceKm} ${c.kmAway}`} className="inline-flex items-center gap-1 rounded-full bg-surface-2 py-0.5 pl-0.5 pr-2.5">
                        <span className="grid size-6 place-items-center rounded-full bg-[#2563eb] text-white"><MapPin className="size-3.5" aria-hidden /></span>
                        {cl.distanceKm} km<span className="sr-only"> {c.kmAway}</span>
                      </span>
                      {cl.speaksYourLanguage && (
                        <span title={c.speaksYou} className="grid size-7 place-items-center rounded-full bg-[#16a34a] text-white">
                          <Languages className="size-4" aria-hidden /><span className="sr-only">{c.speaksYou}</span>
                        </span>
                      )}
                      <span title={cl.wheelchair ? c.wheelchair : c.noWheelchair}
                        className={clsx('relative grid size-7 place-items-center rounded-full text-white', cl.wheelchair ? 'bg-[#0e7c6b]' : 'bg-[#94a3b8]')}>
                        <Accessibility className="size-4" aria-hidden />
                        {!cl.wheelchair && <span className="absolute h-0.5 w-6 rotate-45 rounded bg-danger" aria-hidden />}
                        <span className="sr-only">{cl.wheelchair ? c.wheelchair : c.noWheelchair}</span>
                      </span>
                      <span title={`${c.hours} ${cl.hours}${cl.openSaturday ? '' : ` · ${c.satClosed}`}`} className="inline-flex items-center gap-1 rounded-full bg-surface-2 py-0.5 pl-0.5 pr-2.5">
                        <span className="grid size-6 place-items-center rounded-full bg-[#f59e0b] text-white"><Clock className="size-3.5" aria-hidden /></span>
                        <span className="sr-only">{c.hours} </span>{cl.hours.replace('-', '–')}
                        {!cl.openSaturday && <span className="sr-only"> · {c.satClosed}</span>}
                      </span>
                    </span>
                  </BigChoice>
                ))}
                {clinics && voice(true)}
              </Card>
            )}

            {step === 'time' && clinic && (
              <Card className="flex flex-col gap-3 p-5 md:p-6">
                <h2 className="text-2xl font-bold">{c.timeQ}</h2>
                <p className="font-semibold text-muted">{clinic.name}</p>
                {!slots && <Skeleton className="h-40" />}
                {slots && days.length === 0 && <p className="text-lg text-warn">{c.noSlots}</p>}
                {days.length > 0 && (
                  <div className="flex flex-wrap gap-2" role="tablist">
                    {days.map((d, i) => (
                      <button key={d.key} role="tab" aria-selected={i === day} onClick={() => setDay(i)}
                        className={clsx('min-h-12 rounded-xl border-2 px-4 font-semibold',
                          i === day ? 'border-brand bg-brand text-white' : 'border-line hover:border-brand')}>
                        {dateFmt.format(new Date(d.key + 'T12:00'))}
                      </button>
                    ))}
                  </div>
                )}
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {daySlots.map((s, i) => (
                    <BigChoice key={s} number={i + 1} onClick={() => { setSlot(s); go('confirm') }}>
                      {timeFmt.format(new Date(s))}
                    </BigChoice>
                  ))}
                </div>
                {slots && days.length > 0 && voice(true)}
              </Card>
            )}

            {step === 'confirm' && clinic && slot && reason && (
              <Card className="flex flex-col gap-4 p-5 md:p-6">
                <h2 className="text-2xl font-bold">{c.confirmQ}</h2>
                <dl className="grid gap-3 rounded-2xl bg-surface-2 p-4 text-lg">
                  <div><dt className="text-sm font-semibold text-muted">{c.clinic}</dt><dd className="font-bold">{clinic.name}</dd><dd className="text-sm text-muted">{clinic.address}</dd></div>
                  <div><dt className="text-sm font-semibold text-muted">{c.time}</dt><dd className="font-bold">{fullFmt(slot)}</dd></div>
                  <div><dt className="text-sm font-semibold text-muted">{c.reason}</dt><dd className="font-bold">{c.reasons[reason]}</dd></div>
                </dl>
                <Button size="lg" loading={busy} icon={<CalendarCheck className="size-6" />} onClick={confirm} className="min-h-16 text-xl">
                  {busy ? c.booking : c.yesBook}
                </Button>
                <Button variant="secondary" onClick={() => go('time')}>{c.back}</Button>
                {voice(false)}
              </Card>
            )}

            {step === 'done' && booking && (
              <Card className="flex flex-col items-center gap-4 p-6 text-center md:p-8">
                <motion.div initial={{ scale: 0.6 }} animate={{ scale: 1 }} className="grid size-20 place-items-center rounded-full bg-ok-soft text-ok">
                  <Check className="size-10" aria-hidden />
                </motion.div>
                <h2 className="text-2xl font-bold">{c.doneTitle}</h2>
                <div className="w-full rounded-2xl bg-surface-2 p-4 text-left text-lg">
                  <p className="flex items-center gap-2 font-bold"><CalendarClock className="size-5 text-brand" /> {fullFmt(booking.appointment.when)}</p>
                  <p className="mt-1 flex items-start gap-2 text-muted"><MapPin className="mt-1 size-5 shrink-0" /> {booking.appointment.place}</p>
                </div>
                <p className="text-lg">{c.doneBody}</p>
                {booking.caregiversNotified && (
                  <p className="flex items-center gap-2 rounded-xl bg-ok-soft px-4 py-3 font-semibold text-ok">
                    <Users className="size-5 shrink-0" /> {c.familyNotified} {booking.notifiedNames}
                  </p>
                )}
                <div className="flex flex-wrap justify-center gap-3">
                  <Link to="/dashboard" className="inline-flex min-h-11 items-center rounded-xl border border-line px-6 py-3.5 text-lg font-semibold hover:bg-surface-2">{c.home}</Link>
                </div>
              </Card>
            )}
        </motion.div>
      </div>
    </>
  )
}
