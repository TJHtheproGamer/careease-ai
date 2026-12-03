import { useState } from 'react'
import { Link } from 'react-router'
import { motion } from 'framer-motion'
import clsx from 'clsx'
import {
  Accessibility, Activity as ActivityIcon, ArrowRight, Check, Clock, Dumbbell, FileText, Languages, Mic, PartyPopper, Pill, Plus,
  ScanLine, ShieldQuestion, Siren, Sprout, Stethoscope, Users, Wind,
} from 'lucide-react'
import { api, formatTime, type ActivityType, type ScheduleItem } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import { usePreferences } from '../context/Preferences'
import { Badge, Card, CareNote, ErrorNote, Skeleton, SpeakButton, TrustBadge } from '../components/ui'
import { DoseRow } from '../components/DoseRow'
import { FeelingCheckIn } from '../components/FeelingCheckIn'
import type { StringKey } from '../i18n/strings'
import { HOME_TEXT } from '../i18n/home'
import { REPORT_TEXT } from '../i18n/report'
import { CARE_TEXT, LOCALE } from '../i18n/care'
import { UX_TEXT } from '../i18n/ux'
import { EMERGENCY_TEXT } from '../i18n/emergency'
import { useSystemStatus } from '../lib/SystemStatus'

const MODULES: { to: string; title: StringKey; desc: StringKey; icon: typeof Pill; gradient: string }[] = [
  { to: '/medibridge', title: 'modMediBridgeTitle', desc: 'modMediBridgeDesc', icon: ScanLine, gradient: 'from-[#0b6d5e] to-[#2fae8f]' },
  { to: '/translate', title: 'modTranslateTitle', desc: 'modTranslateDesc', icon: Languages, gradient: 'from-[#1b6fa8] to-[#3d9ad1]' },
  { to: '/mind-motion', title: 'modMindMotionTitle', desc: 'modMindMotionDesc', icon: Sprout, gradient: 'from-[#c4522f] to-[#ef8a6b]' },
]

const ACTIVITY_ICON: Record<ActivityType, typeof Pill> = {
  MEDICATION: Pill, PRESCRIPTION: ScanLine, TRANSLATION: Languages, REHAB: Dumbbell, WELLBEING: Wind, ACCESSIBILITY: Accessibility,
  ASSISTANT: Mic, CARE: Users, REPORT: FileText,
}

function greetingKey(): StringKey {
  const h = new Date().getHours()
  return h < 12 ? 'goodMorning' : h < 18 ? 'goodAfternoon' : 'goodEvening'
}

function timeAgo(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (mins < 60) return `${Math.max(1, mins)} min ago`
  const hours = Math.round(mins / 60)
  if (hours < 24) return `${hours} h ago`
  const days = Math.round(hours / 24)
  return days === 1 ? 'yesterday' : `${days} days ago`
}

function ProgressRing({ value, max, label, color }: { value: number; max: number; label: string; color: string }) {
  const pct = max === 0 ? 0 : Math.min(1, value / max)
  const r = 30
  const c = 2 * Math.PI * r
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <div className="relative size-20">
        <svg viewBox="0 0 72 72" className="size-20 -rotate-90" aria-hidden>
          <circle cx="36" cy="36" r={r} fill="none" stroke="var(--surface-2)" strokeWidth="8" />
          <motion.circle
            cx="36" cy="36" r={r} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
            strokeDasharray={c}
            initial={{ strokeDashoffset: c }}
            animate={{ strokeDashoffset: c * (1 - pct) }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 grid place-items-center text-lg font-extrabold">{value}/{max}</div>
      </div>
      <div className="text-sm font-semibold text-muted">{label}</div>
    </div>
  )
}

export default function Dashboard() {
  const sysStatus = useSystemStatus()
  const { t, prefs, speak } = usePreferences()
  const h = HOME_TEXT[prefs.language]
  const { data, setData, error, loading, reload } = useAsync(api.dashboard)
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
    { to: '/medibridge/assistant?triage=1', label: UX_TEXT[prefs.language].triageChip, icon: ShieldQuestion, tone: 'tone-coral' },
    { to: '/medibridge/assistant', label: t('assistantTitle'), icon: Mic, tone: 'tone-sky' },
    { to: '/medibridge/report', label: REPORT_TEXT[prefs.language].title, icon: FileText, tone: 'tone-navy' },
    { to: '/medibridge/book', label: CARE_TEXT[prefs.language].bookTitle, icon: Stethoscope, tone: 'tone-amber' },
    { to: '/emergency', label: EMERGENCY_TEXT[prefs.language].title, icon: Siren, tone: 'bg-danger-soft text-danger' },
  ]

  return (
    <div className="flex flex-col gap-6">
      {/* hero: greeting and the one thing to do next */}
      <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        className="bg-hero relative overflow-hidden rounded-[2rem] p-5 text-white shadow-lift md:p-8">
        <div className="dot-grid absolute inset-0 opacity-50" aria-hidden />
        <div className="hero-glow -right-10 -top-24 size-72" aria-hidden />
        <div className="absolute -bottom-24 left-1/3 size-64 rounded-full bg-white/10 blur-2xl" aria-hidden />
        <div className="relative grid gap-6 lg:grid-cols-[1fr_minmax(0,24rem)] lg:items-center">
          <div>
            <p className="text-sm font-semibold capitalize text-white/80">{today}</p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">{greeting}</h1>
              {sysStatus?.mode === 'demo' && <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-bold">{t('demoProfile')}</span>}
            </div>
            <p className="mt-2 text-white/85">{t('dashboardIntro')}</p>
            <SpeakButton
              label={t('readAloud')}
              className="mt-4 !bg-white/15 !text-white hover:!bg-white/25"
              text={`${greeting}. ${t('todaysMedicine')}: ${pending.map((d) => `${d.medicationName}`).join(', ') || t('noDoses')}`}
            />
          </div>

          <div className="rounded-3xl bg-surface p-5 text-ink shadow-lift">
            {loading && !data ? (
              <Skeleton className="h-28" />
            ) : next ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold uppercase tracking-wide text-muted">{h.nextDose}</p>
                  {next.status === 'DUE' && <Badge tone="warn">{h.dueNow}</Badge>}
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand"><Pill className="size-6" aria-hidden /></span>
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
                  className="mt-4 flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-brand px-4 py-3 text-lg font-extrabold text-white shadow-[0_10px_24px_-12px_var(--brand)] transition-all hover:bg-brand-strong active:scale-[0.98] disabled:opacity-60">
                  <Check className="size-6" aria-hidden /> {t('markTaken')}
                </button>
              </>
            ) : data && data.todaysDoses.length > 0 ? (
              <div className="flex items-center gap-4">
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-ok-soft text-ok"><PartyPopper className="size-7" aria-hidden /></span>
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

      <FeelingCheckIn />

      {/* quick actions */}
      <section aria-labelledby="quick-title">
        <h2 id="quick-title" className="mb-3 text-lg font-extrabold">{h.quickTitle}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {quick.map(({ to, label, icon: Icon, tone }, i) => (
            <motion.div key={to} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.04 }}>
              <Link to={to} className="lift flex h-full flex-col items-start gap-3 rounded-3xl border border-line/80 bg-surface p-4 shadow-card">
                <span className={clsx('grid size-11 place-items-center rounded-2xl', tone)}><Icon className="size-[1.35rem]" aria-hidden /></span>
                <span className="font-bold leading-tight">{label}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Today's medicine */}
        <Card className="p-5 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-extrabold"><Pill className="size-5 text-brand" aria-hidden /> {t('todaysMedicine')}</h2>
            <Link to="/medibridge/reminders" className="rounded-full px-3 py-1.5 text-sm font-bold text-brand hover:bg-brand-soft">{t('seeAll')}</Link>
          </div>
          {loading && !data ? (
            <div className="flex flex-col gap-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16" />)}</div>
          ) : visibleDoses.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line bg-surface-2 p-6 text-center">
              <p className="text-muted">{t('noDoses')}</p>
              <Link to="/medibridge/reminders" className="mt-3 inline-flex items-center gap-1.5 font-bold text-brand">
                <Plus className="size-4" /> {t('addMedicine')}
              </Link>
            </div>
          ) : (
            <ul className="flex flex-col gap-2">
              {visibleDoses.map((d) => <DoseRow key={d.reminderId} dose={d} onChange={updateDose} />)}
            </ul>
          )}
        </Card>

        {/* Progress */}
        <Card className="p-5 lg:col-span-2">
          <h2 className="mb-5 text-lg font-extrabold">{t('recoveryProgress')}</h2>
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

      {!prefs.elderlyMode && (
        <>
          {/* modules */}
          <section aria-labelledby="explore-title">
            <h2 id="explore-title" className="mb-3 text-lg font-extrabold">{h.explore}</h2>
            <div className="grid gap-4 md:grid-cols-3">
              {MODULES.map(({ to, title, desc, icon: Icon, gradient }) => (
                <Link key={to} to={to} className="group lift relative flex h-full flex-col overflow-hidden rounded-3xl border border-line/80 bg-surface p-5 shadow-card">
                  <div className={clsx('absolute -right-10 -top-10 size-32 rounded-full bg-gradient-to-br opacity-10', gradient)} aria-hidden />
                  <div className={clsx('grid size-12 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-md', gradient)}>
                    <Icon className="size-6" aria-hidden />
                  </div>
                  <h3 className="mt-4 text-lg font-extrabold">{t(title)}</h3>
                  <p className="mt-1 flex-1 text-sm text-muted">{t(desc)}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-brand">
                    {t('open')} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                  </span>
                </Link>
              ))}
            </div>
          </section>

          <Card className="p-5">
            <h2 className="mb-2 text-lg font-extrabold">{t('recentActivity')}</h2>
            {data && data.recentActivity.length === 0 && <p className="py-3 text-muted">—</p>}
            <ul className="grid gap-x-8 md:grid-cols-2">
              {data?.recentActivity.map((a) => {
                const Icon = ACTIVITY_ICON[a.type] ?? ActivityIcon
                return (
                  <li key={a.id} className="flex items-center gap-3 border-b border-line/70 py-3">
                    <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-2 text-muted"><Icon className="size-4" aria-hidden /></div>
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold">{a.title}</span>
                    <span className="shrink-0 text-xs text-muted">{timeAgo(a.occurredAt)}</span>
                  </li>
                )
              })}
            </ul>
          </Card>
        </>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <TrustBadge />
        <CareNote />
      </div>
    </div>
  )
}
