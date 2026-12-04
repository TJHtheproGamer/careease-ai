import { Link } from 'react-router'
import { Dumbbell, Flower2, ScanLine, Stethoscope } from 'lucide-react'
import { api, type ScheduleItem } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import { usePreferences } from '../context/Preferences'
import { CareNote, ErrorNote, SpeakButton } from '../components/ui'
import { TodayTodo } from '../components/TodayTodo'
import type { StringKey } from '../i18n/strings'
import { HOME_TEXT } from '../i18n/home'
import { CARE_TEXT, LOCALE } from '../i18n/care'
import { useSystemStatus } from '../lib/SystemStatus'

const QUICK_MORE = {
  en: { exercise: 'Do exercise', relax: 'Relax my mind' },
  ms: { exercise: 'Bersenam', relax: 'Tenangkan fikiran' },
  zh: { exercise: '做运动', relax: '放松心情' },
  ta: { exercise: 'உடற்பயிற்சி செய்', relax: 'மனதை அமைதிப்படுத்து' },
} as const

function greetingKey(): StringKey {
  const h = new Date().getHours()
  return h < 12 ? 'goodMorning' : h < 18 ? 'goodAfternoon' : 'goodEvening'
}

export default function Dashboard() {
  const sysStatus = useSystemStatus()
  const { t, prefs } = usePreferences()
  const h = HOME_TEXT[prefs.language]
  const { data, setData, error, loading, reload } = useAsync(api.dashboard)
  const appts = useAsync(api.todaysAppointments, [])
  const todayKey = new Date().toDateString()
  const todaysVisits = (appts.data ?? []).filter((a) => new Date(a.when).toDateString() === todayKey)

  const updateDose = (d: ScheduleItem) => {
    if (!data) return
    const doses = data.todaysDoses.map((x) => (x.reminderId === d.reminderId ? d : x))
    setData({ ...data, todaysDoses: doses, progress: { ...data.progress, dosesTaken: doses.filter((x) => x.status === 'TAKEN').length } })
  }

  if (error) return <ErrorNote message={error} onRetry={reload} />

  const greeting = data ? `${t(greetingKey())}, ${data.displayName}` : t(greetingKey())
  const pending = data?.todaysDoses.filter((d) => d.status !== 'TAKEN') ?? []
  const visibleDoses = prefs.elderlyMode ? pending.slice(0, 3) : data?.todaysDoses ?? []
  const today = new Date().toLocaleDateString(LOCALE[prefs.language], { weekday: 'long', day: 'numeric', month: 'long' })

  const quick = [
    { to: '/medibridge/scan', label: t('scanTitle'), icon: ScanLine },
    { to: '/medibridge/book', label: CARE_TEXT[prefs.language].bookTitle, icon: Stethoscope },
    { to: '/mind-motion/rehab', label: QUICK_MORE[prefs.language].exercise, icon: Dumbbell },
    { to: '/mind-motion/garden', label: QUICK_MORE[prefs.language].relax, icon: Flower2 },
  ]

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      {/* greeting: plain words, no busy banner */}
      <section className="flex flex-wrap items-end justify-between gap-3 px-1">
        <div className="min-w-0">
          <p className="text-base font-semibold capitalize text-muted">{today}</p>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl font-extrabold tracking-tight">{greeting}</h1>
            {sysStatus?.mode === 'demo' && <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-bold text-brand">{t('demoProfile')}</span>}
          </div>
        </div>
        <SpeakButton
          label={t('readAloud')}
          text={`${greeting}. ${t('todaysMedicine')}: ${pending.map((d) => `${d.medicationName}`).join(', ') || t('noDoses')}`}
        />
      </section>

      {/* the most important thing first: today's medicines and visits */}
      <TodayTodo doses={visibleDoses} totalDoses={data?.todaysDoses ?? []} visits={todaysVisits}
        loading={loading && !data} onDose={updateDose} />

      {/* what to do next: big, plain buttons in one colour */}
      <section aria-labelledby="quick-title">
        <h2 id="quick-title" className="mb-2 px-1 text-lg font-extrabold">{h.quickTitle}</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {quick.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to}
              className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-2xl border border-line/80 bg-surface p-3 text-center shadow-card transition-colors hover:border-brand/50 hover:bg-brand-soft/40">
              <span className="grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand"><Icon className="size-6" aria-hidden /></span>
              <span className="text-base font-bold leading-tight">{label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* this week, in one quiet line */}
      {data && (
        <p className="px-1 text-base text-muted">
          {t('recoveryProgress')}: <b className="text-ink">{data.progress.rehabSessionsThisWeek}/{data.progress.rehabWeeklyGoal}</b> {t('rehabSessions').toLowerCase()} ·{' '}
          <b className="text-ink">{data.progress.wellbeingActivitiesThisWeek}/{data.progress.wellbeingWeeklyGoal}</b> {t('wellbeingActivities').toLowerCase()}
        </p>
      )}

      <CareNote className="px-1" />
    </div>
  )
}
