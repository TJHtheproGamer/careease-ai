import { useState } from 'react'
import { Link } from 'react-router'
import { motion } from 'framer-motion'
import clsx from 'clsx'
import {
  Check, Clock, FileText, PartyPopper, Pill, Plus,
  CalendarCheck, Dumbbell, Flower2, ScanLine, Stethoscope,
} from 'lucide-react'
import { api, formatTime, type ScheduleItem } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import { usePreferences } from '../context/Preferences'
import { Badge, Card, CareNote, ErrorNote, Skeleton, SpeakButton, TrustBadge } from '../components/ui'
import { TodayTodo } from '../components/TodayTodo'
import type { StringKey } from '../i18n/strings'
import { HOME_TEXT } from '../i18n/home'
import { REPORT_TEXT } from '../i18n/report'
import { CARE_TEXT, LOCALE } from '../i18n/care'
import { useSystemStatus } from '../lib/SystemStatus'

const QUICK_MORE = {
  en: { exercise: 'Do exercise', relax: 'Relax my mind', appointments: 'My appointments' },
  ms: { exercise: 'Bersenam', relax: 'Tenangkan fikiran', appointments: 'Temujanji saya' },
  zh: { exercise: '做运动', relax: '放松心情', appointments: '我的预约' },
  ta: { exercise: 'உடற்பயிற்சி செய்', relax: 'மனதை அமைதிப்படுத்து', appointments: 'என் சந்திப்புகள்' },
} as const

function greetingKey(): StringKey {
  const h = new Date().getHours()
  return h < 12 ? 'goodMorning' : h < 18 ? 'goodAfternoon' : 'goodEvening'
}

function ProgressRing({ value, max, label, color }: { value: number; max: number; label: string; color: string }) {
  const pct = max === 0 ? 0 : Math.min(1, value / max)
  const r = 30
  const c = 2 * Math.PI * r
  return (
    <div className="flex flex-col items-center gap-1.5 text-center sm:gap-2">
      <div className="relative size-16 sm:size-20">
        <svg viewBox="0 0 72 72" className="size-16 -rotate-90 sm:size-20" aria-hidden>
          <circle cx="36" cy="36" r={r} fill="none" stroke="var(--surface-2)" strokeWidth="8" />
          <motion.circle
            cx="36" cy="36" r={r} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
            strokeDasharray={c}
            initial={{ strokeDashoffset: c }}
            animate={{ strokeDashoffset: c * (1 - pct) }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 grid place-items-center text-base font-extrabold sm:text-lg">{value}/{max}</div>
      </div>
      <div className="text-xs font-semibold leading-tight text-muted sm:text-sm">{label}</div>
    </div>
  )
}

export default function Dashboard() {
  const sysStatus = useSystemStatus()
  const { t, prefs, speak } = usePreferences()
  const h = HOME_TEXT[prefs.language]
  const { data, setData, error, loading, reload } = useAsync(api.dashboard)
  const appts = useAsync(api.todaysAppointments, [])
  const todayKey = new Date().toDateString()
  const todaysVisits = (appts.data ?? []).filter((a) => new Date(a.when).toDateString() === todayKey)
  const [marking, setMarking] = useState(false)

  const updateDose = (d: ScheduleItem) => {
    if (!data) return
    const doses = data.todaysDoses.map((x) => (x.reminderId === d.reminderId ? d : x))
    setData({ ...data, todaysDoses: doses, progress: { ...data.progress, dosesTaken: doses.filter((x) => x.status === 'TAKEN').length } })
  }

  if (error) return <ErrorNote message={error} onRetry={reload} />

  const greeting = data ? `${t(greetingKey())}, ${data.displayName}` : t(greetingKey())
  const pending = data?.todaysDoses.filter((d) => d.status !== 'TAKEN') ?? []
  const next = pending[0]
  const visibleDoses = prefs.elderlyMode ? pending.slice(0, 3) : data?.todaysDoses ?? []
  const today = new Date().toLocaleDateString(LOCALE[prefs.language], { weekday: 'long', day: 'numeric', month: 'long' })

  const takeNext = async () => {
    if (!next) return
    setMarking(true)
    try {
      updateDose(await api.markTaken(next.reminderId, true))
      if (prefs.voiceMode) speak(`${next.medicationName}: ${t('taken')}`)
    } finally {
      setMarking(false)
    }
  }

  const quick = [
    { to: '/medibridge/scan', label: t('scanTitle'), icon: ScanLine, tone: 'tone-teal' },
    { to: '/medibridge/report', label: REPORT_TEXT[prefs.language].title, icon: FileText, tone: 'tone-navy' },
    { to: '/medibridge/book', label: CARE_TEXT[prefs.language].bookTitle, icon: Stethoscope, tone: 'tone-amber' },
    { to: '/medibridge/appointments', label: QUICK_MORE[prefs.language].appointments, icon: CalendarCheck, tone: 'tone-mint' },
    { to: '/mind-motion/rehab', label: QUICK_MORE[prefs.language].exercise, icon: Dumbbell, tone: 'tone-sky' },
    { to: '/mind-motion/garden', label: QUICK_MORE[prefs.language].relax, icon: Flower2, tone: 'tone-rose' },
  ]

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      {/* hero: greeting and the one thing to do next */}
      <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        className="bg-hero relative overflow-hidden rounded-3xl p-4 text-white shadow-lift sm:rounded-[2rem] sm:p-5 md:p-8">
        <div className="dot-grid absolute inset-0 opacity-50" aria-hidden />
        <div className="hero-glow -right-10 -top-24 size-72" aria-hidden />
        <div className="absolute -bottom-24 left-1/3 size-64 rounded-full bg-white/10 blur-2xl" aria-hidden />
        <div className="relative grid gap-3 sm:gap-6 lg:grid-cols-[1fr_minmax(0,24rem)] lg:items-center">
          <div>
            <p className="text-sm font-semibold capitalize text-white/80">{today}</p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl md:text-4xl">{greeting}</h1>
              {sysStatus?.mode === 'demo' && <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-bold">{t('demoProfile')}</span>}
            </div>
            <p className="mt-2 hidden text-white/85 sm:block">{t('dashboardIntro')}</p>
            <SpeakButton
              label={t('readAloud')}
              className="mt-2 !bg-white/15 !text-white hover:!bg-white/25 sm:mt-4"
              text={`${greeting}. ${t('todaysMedicine')}: ${pending.map((d) => `${d.medicationName}`).join(', ') || t('noDoses')}`}
            />
          </div>

          <div className="rounded-2xl bg-surface p-3.5 text-ink shadow-lift sm:rounded-3xl sm:p-5">
            {loading && !data ? (
              <Skeleton className="h-28" />
            ) : next ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold uppercase tracking-wide text-muted">{h.nextDose}</p>
                  {next.status === 'DUE' && <Badge tone="warn">{h.dueNow}</Badge>}
                </div>
                <div className="mt-2 flex items-center gap-3 sm:mt-3">
                  <span className="grid size-10 sm:size-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand"><Pill className="size-6" aria-hidden /></span>
                  <div className="min-w-0">
                    <p className="truncate text-xl font-extrabold">{next.medicationName}</p>
                    <p className="flex flex-wrap items-center gap-x-2 text-sm font-semibold text-muted">
                      <span className="inline-flex items-center gap-1"><Clock className="size-3.5" aria-hidden />{formatTime(next.time)}</span>
                      {next.dosage && <span>· {next.dosage}</span>}
                      {next.label && <span>· {next.label}</span>}
                    </p>
                  </div>
                </div>
                <button onClick={takeNext} disabled={marking}
                  className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-brand px-4 py-2.5 text-base font-extrabold sm:mt-4 sm:min-h-13 sm:py-3 sm:text-lg text-white shadow-[0_10px_24px_-12px_var(--brand)] transition-all hover:bg-brand-strong active:scale-[0.98] disabled:opacity-60">
                  <Check className="size-6" aria-hidden /> {t('markTaken')}
                </button>
              </>
            ) : data && data.todaysDoses.length > 0 ? (
              <div className="flex items-center gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-ok-soft text-ok sm:size-14"><PartyPopper className="size-6 sm:size-7" aria-hidden /></span>
                <div><p className="text-lg font-extrabold">{h.allDone}</p><p className="text-sm text-muted">{h.allDoneBody}</p></div>
              </div>
            ) : (
              <div>
                <p className="font-semibold text-muted">{h.noMeds}</p>
                <Link to="/medibridge/reminders" className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-brand px-4 font-extrabold text-white hover:bg-brand-strong">
                  <Plus className="size-5" aria-hidden /> {t('addMedicine')}
                </Link>
              </div>
            )}
          </div>
        </div>
      </motion.section>

      {/* quick actions */}
      <section aria-labelledby="quick-title">
        <h2 id="quick-title" className="mb-2 text-base font-extrabold sm:mb-3 sm:text-lg">{h.quickTitle}</h2>
        <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:grid-cols-6">
          {quick.map(({ to, label, icon: Icon, tone }, i) => (
            <motion.div key={to} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.04 }}>
              <Link to={to} className="lift flex h-full flex-col items-center gap-1.5 rounded-2xl border border-line/80 bg-surface px-1.5 py-2.5 text-center shadow-card sm:items-start sm:gap-3 sm:rounded-3xl sm:p-4 sm:text-left">
                <span className={clsx('grid size-9 place-items-center rounded-xl sm:size-11 sm:rounded-2xl', tone)}><Icon className="size-5 sm:size-[1.35rem]" aria-hidden /></span>
                <span className="text-[0.8rem] font-bold leading-tight sm:text-base">{label}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Today's to-do: medicines and doctor visits as one timeline */}
        <TodayTodo doses={visibleDoses} totalDoses={data?.todaysDoses ?? []} visits={todaysVisits}
          loading={loading && !data} onDose={updateDose} />

        {/* Progress */}
        <Card className="p-4 sm:p-5 lg:col-span-2">
          <h2 className="mb-3 text-base font-extrabold sm:mb-5 sm:text-lg">{t('recoveryProgress')}</h2>
          {data ? (
            <div className="grid grid-cols-3 gap-2">
              <ProgressRing value={data.progress.dosesTaken} max={data.progress.dosesToday} label={t('dosesTakenToday')} color="var(--brand)" />
              <ProgressRing value={data.progress.rehabSessionsThisWeek} max={data.progress.rehabWeeklyGoal} label={t('rehabSessions')} color="var(--accent)" />
              <ProgressRing value={data.progress.wellbeingActivitiesThisWeek} max={data.progress.wellbeingWeeklyGoal} label={t('wellbeingActivities')} color="#a855f7" />
            </div>
          ) : (
            <Skeleton className="h-28" />
          )}
        </Card>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <TrustBadge />
        <CareNote />
      </div>
    </div>
  )
}
