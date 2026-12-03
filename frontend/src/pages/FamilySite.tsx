import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { PhoneReminders } from '../components/PhoneReminders'
import { motion } from 'framer-motion'
import clsx from 'clsx'
import {
  AlertOctagon, BellRing, CalendarCheck, Check, CheckCircle2, Clock, Dumbbell, HeartHandshake, KeyRound, MapPin, Pill,
  RefreshCw, ShieldCheck, Siren, Sprout, XCircle,
} from 'lucide-react'
import { api, ApiError, formatTime, type CaregiverAlert, type FamilyView, type Lang } from '../lib/api'
import { usePreferences } from '../context/Preferences'
import { CARE_TEXT, LOCALE } from '../i18n/care'
import { FAMILY_TEXT } from '../i18n/family'
import { LANGUAGES } from '../i18n/strings'
import { Badge, Button, Card, Skeleton } from '../components/ui'

const STATUS_STYLE = {
  TAKEN: { tone: 'ok', icon: CheckCircle2 },
  MISSED: { tone: 'danger', icon: XCircle },
  DUE: { tone: 'warn', icon: Clock },
  UPCOMING: { tone: 'neutral', icon: Clock },
} as const

const ALERT_ICON: Record<CaregiverAlert['type'], typeof BellRing> = {
  EMERGENCY: AlertOctagon, MISSED_DOSE: Pill, APPOINTMENT: CalendarCheck,
}

/** This device remembers the family link it opened, so the caregiver can come back without the code. */
const SAVED_LINK = 'careease.familyLink'

/**
 * The caregiver site. Family members open it with the private link (or the 8-letter code) the older person
 * shared from their Family page. No account or password. Everything comes from Java; family can only look and
 * tick alerts as seen, and the older person can turn the link off at any time.
 */
export default function FamilySite() {
  const { link } = useParams()
  return link ? <FamilyDashboard link={link} /> : <EnterCode />
}

function Shell({ children, onRefresh, busy }: { children: React.ReactNode; onRefresh?: () => void; busy?: boolean }) {
  const { prefs, update } = usePreferences()
  const f = FAMILY_TEXT[prefs.language]
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-20 border-b border-line bg-surface/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-3 px-4 md:px-8">
          <span className="flex items-center gap-2.5 font-bold">
            <span className="bg-hero grid size-9 place-items-center rounded-xl text-white"><HeartHandshake className="size-5" aria-hidden /></span>
            <span className="whitespace-nowrap text-lg">{f.siteTitle}</span>
          </span>
          <div className="ml-auto flex items-center gap-2">
            {onRefresh && (
              <Button variant="ghost" onClick={onRefresh} disabled={busy} aria-label={f.refresh}
                icon={<RefreshCw className={clsx('size-5', busy && 'animate-spin')} aria-hidden />}>
                <span className="hidden sm:inline">{f.refresh}</span>
              </Button>
            )}
            <select value={prefs.language} onChange={(e) => update({ language: e.target.value as Lang })} aria-label="Language"
              className="min-h-11 rounded-xl border border-line bg-surface px-3 text-sm font-bold">
              {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.native}</option>)}
            </select>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-10">{children}</main>
    </div>
  )
}

function EnterCode() {
  const { prefs } = usePreferences()
  const f = FAMILY_TEXT[prefs.language]
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  // a caregiver who opened a link on this phone before goes straight back to it
  useEffect(() => {
    const saved = localStorage.getItem(SAVED_LINK)
    if (saved) navigate(`/family/${saved}`, { replace: true })
  }, [navigate])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const { link } = await api.familyCode(code)
      navigate(`/family/${link}`, { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-md pt-6">
        <Card className="p-6 md:p-8">
          <span className="grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand"><KeyRound className="size-6" aria-hidden /></span>
          <h1 className="font-display mt-4 text-3xl font-extrabold">{f.enterTitle}</h1>
          <p className="mt-2 text-muted">{f.enterSub}</p>
          <form onSubmit={submit} className="mt-6 flex flex-col gap-3">
            <label className="font-bold" htmlFor="family-code">{f.codeLabel}</label>
            <input id="family-code" value={code} onChange={(e) => setCode(e.target.value)} autoFocus autoCapitalize="characters"
              autoComplete="one-time-code" spellCheck={false} maxLength={12} placeholder="K7PM-2QXA" aria-invalid={!!error}
              className={clsx('min-h-16 rounded-2xl border bg-surface px-4 text-center font-mono text-2xl tracking-[0.2em] uppercase outline-none focus:ring-2 focus:ring-brand/25',
                error ? 'border-danger' : 'border-line focus:border-brand')} />
            {error && <p className="font-semibold text-danger" role="alert">{error}</p>}
            <Button type="submit" size="lg" loading={busy} disabled={code.replace(/[^a-z0-9]/gi, '').length < 8}>{f.open}</Button>
          </form>
          <p className="mt-4 text-sm text-muted">{f.haveLink}</p>
        </Card>
      </motion.div>
    </Shell>
  )
}

function FamilyDashboard({ link }: { link: string }) {
  const { prefs } = usePreferences()
  const lang = prefs.language
  const f = FAMILY_TEXT[lang]
  const c = CARE_TEXT[lang]
  const [view, setView] = useState<FamilyView | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async (action?: () => Promise<FamilyView>) => {
    setBusy(true)
    try {
      setView(await (action ?? (() => api.familyView(link, lang)))())
      setError(null)
      localStorage.setItem(SAVED_LINK, link)
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        localStorage.removeItem(SAVED_LINK)
        setView(null)
        setError(f.inactive)
      } else {
        setError(e instanceof ApiError ? e.message : String(e))
      }
    } finally {
      setBusy(false)
    }
  }, [link, lang, f.inactive])

  useEffect(() => { load() }, [load])
  // keep it fresh while it is open (every minute, only when the page is on screen)
  useEffect(() => {
    const id = window.setInterval(() => { if (document.visibilityState === 'visible') load() }, 60000)
    return () => window.clearInterval(id)
  }, [load])

  const when = (iso: string) => new Date(iso).toLocaleString(LOCALE[lang], { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

  if (!view) {
    return (
      <Shell onRefresh={() => load()} busy={busy}>
        {error ? (
          <Card className="mx-auto max-w-md p-6 text-center">
            <p className="text-lg font-semibold">{error}</p>
            <Link to="/family" className="mt-4 inline-flex min-h-11 items-center font-bold text-brand hover:underline">{f.enterTitle}</Link>
          </Card>
        ) : <Skeleton className="h-72" />}
      </Shell>
    )
  }

  const w = view.week
  const tiles = [
    { label: f.dosesTaken, value: w.planned > 0 ? `${w.taken} / ${w.planned}` : `${w.taken}`, icon: Pill, tone: 'text-brand' },
    { label: f.missed, value: String(w.missed), icon: XCircle, tone: w.missed > 0 ? 'text-danger' : 'text-ok' },
    { label: f.exercise, value: `${w.exercise} / ${w.exerciseGoal}`, icon: Dumbbell, tone: 'text-accent' },
    { label: f.wellbeing, value: String(w.wellbeing), icon: Sprout, tone: 'text-ok' },
    { label: f.helpCalls, value: String(w.helpCalls), icon: Siren, tone: w.helpCalls > 0 ? 'text-danger' : 'text-muted' },
  ]

  return (
    <Shell onRefresh={() => load()} busy={busy}>
      <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-3xl font-extrabold md:text-4xl">{f.hello(view.caregiver.name, view.patientName)}</h1>
        <p className="mt-2 flex items-center gap-2 text-muted"><ShieldCheck className="size-4 shrink-0 text-ok" aria-hidden /> {f.sharedBy(view.patientName)}</p>
        <p className={clsx('mt-5 rounded-2xl px-4 py-3 text-lg font-bold',
          view.unseen > 0 ? 'bg-danger-soft text-danger' : 'bg-ok-soft text-ok')} role="status">
          {view.unseen > 0 ? f.needsLook(view.unseen) : f.allGood}
        </p>
      </motion.section>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <div className="flex flex-col gap-6 lg:col-span-3">
          <Card className="p-5">
            <h2 className="mb-1 text-lg font-bold">{c.todayMeds}</h2>
            <p className="mb-3 text-sm text-muted">{c.missedRule}</p>
            {view.doses.length === 0 && <p className="text-muted">{c.noMeds}</p>}
            <ul className="divide-y divide-line">
              {view.doses.map((d) => {
                const st = STATUS_STYLE[d.caregiverStatus]
                const Icon = st.icon
                return (
                  <li key={d.reminderId} className="flex items-center gap-3 py-3">
                    <span className="w-20 shrink-0 font-semibold tabular-nums">{formatTime(d.time)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{d.medicationName}</span>
                      {d.dosage && <span className="block truncate text-sm text-muted">{d.dosage}</span>}
                    </span>
                    <Badge tone={st.tone}><Icon className="size-3.5" aria-hidden /> {c.status[d.caregiverStatus]}</Badge>
                  </li>
                )
              })}
            </ul>
          </Card>

          <Card className="p-5">
            <div className="mb-3 flex items-center gap-2">
              <BellRing className="size-5 text-brand" aria-hidden />
              <h2 className="text-lg font-bold">{c.alerts}</h2>
              {view.unseen > 0 && <Badge tone="danger">{view.unseen} {c.unseen}</Badge>}
            </div>
            {view.alerts.length === 0 && <p className="text-muted">{c.noAlerts}</p>}
            <ul className="flex flex-col gap-2">
              {view.alerts.map((a) => {
                const Icon = ALERT_ICON[a.type]
                return (
                  <motion.li key={a.id} layout className={clsx('flex gap-3 rounded-xl border p-3',
                    a.seen ? 'border-line opacity-70' : a.severity === 'HIGH' ? 'border-danger/40 bg-danger-soft/50' : 'border-brand/30 bg-brand-soft/40')}>
                    <Icon className={clsx('mt-0.5 size-5 shrink-0', a.severity === 'HIGH' ? 'text-danger' : 'text-brand')} aria-hidden />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{a.message}</p>
                      <p className="mt-1 text-xs text-muted">{when(a.time)}</p>
                    </div>
                    {a.seen ? (
                      <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-muted"><Check className="size-4" /> {c.seen}</span>
                    ) : (
                      <Button variant="ghost" className="shrink-0 text-sm" disabled={busy} onClick={() => load(() => api.familySeen(link, a.id, lang))}>{c.markSeen}</Button>
                    )}
                  </motion.li>
                )
              })}
            </ul>
          </Card>
        </div>

        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card className="p-5">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-bold"><CalendarCheck className="size-5 text-brand" aria-hidden /> {f.nextAppt}</h2>
            {view.nextAppointment ? (
              <div>
                <p className="text-lg font-bold">{view.nextAppointment.title}</p>
                <p className="mt-1 font-semibold text-brand">{when(view.nextAppointment.when)}</p>
                {view.nextAppointment.place && (
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><MapPin className="size-4" aria-hidden /> {view.nextAppointment.place}</p>
                )}
              </div>
            ) : <p className="text-muted">{f.noAppt}</p>}
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 text-lg font-bold">{f.weekTitle}</h2>
            <ul className="grid grid-cols-2 gap-3">
              {tiles.map(({ label, value, icon: Icon, tone }) => (
                <li key={label} className="rounded-2xl bg-surface-2 p-3">
                  <Icon className={clsx('size-5', tone)} aria-hidden />
                  <p className="font-display mt-2 text-2xl font-extrabold tabular-nums">{value}</p>
                  <p className="text-sm text-muted">{label}</p>
                </li>
              ))}
            </ul>
          </Card>

          <PhoneReminders href={`/api/family/${link}/calendar.ics`} lang={lang} forName={view.patientName} />

          <p className="text-sm text-muted">{f.viewOnly}</p>
          <p className="text-xs text-muted">{f.updated} {when(view.updatedAt)}</p>
        </div>
      </div>
    </Shell>
  )
}
