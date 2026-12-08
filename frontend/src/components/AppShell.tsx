import { Suspense, useEffect, useState } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { Accessibility, CalendarCheck, ChevronRight, CloudOff, House, BookOpenText, LogOut, Sprout, HeartPulse, Stethoscope, UserRound } from 'lucide-react'
import { api } from '../lib/api'
import { clearAllDrafts } from '../lib/useDraft'
import { AUTH_TEXT } from '../i18n/auth'
import { UX_TEXT } from '../i18n/ux'
import { usePreferences } from '../context/Preferences'
import { useRefreshStatus, useStatusFailed, useSystemStatus } from '../lib/SystemStatus'
import { ErrorBoundary } from './ErrorBoundary'
import { HelpButton } from './HelpButton'
import { VoiceFab } from './VoiceFab'
import type { StringKey } from '../i18n/strings'
import type { Lang } from '../lib/api'

const NAV: { to: string; key: StringKey; icon: typeof House }[] = [
  { to: '/dashboard', key: 'navHome', icon: House },
  { to: '/medibridge/appointments', key: 'navAppointments', icon: CalendarCheck },
  { to: '/terms', key: 'mtTerms', icon: BookOpenText },
  { to: '/mind-motion', key: 'navMindMotion', icon: Sprout },
  { to: '/profile', key: 'navProfile', icon: UserRound },
]

/** Short names for the phone's bottom menu, so each one fits its button in big Elderly Mode text. */
const NAV_SHORT: Record<Lang, string[]> = {
  en: ['Home', 'Visits', 'Words', 'Mind & Motion', 'Me'],
  ms: ['Utama', 'Temujanji', 'Istilah', 'Minda & Gerak', 'Saya'],
  zh: ['主页', '预约', '术语', '身心', '我的'],
  ta: ['முகப்பு', 'வருகை', 'சொல்', 'மனம்', 'நான்'],
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="CareEase AI home">
      <span className="bg-hero grid size-9 place-items-center rounded-xl text-white shadow-[0_6px_16px_-8px_var(--brand)]">
        <HeartPulse className="size-5" aria-hidden />
      </span>
      {!compact && (
        <span className="whitespace-nowrap text-lg font-bold tracking-tight">
          CareEase <span className="text-brand">AI</span>
        </span>
      )}
    </Link>
  )
}

/** Ends the session in Java (the cookie is cleared) and goes back to the home page. */
export function SignOutButton({ className, iconOnly = false }: { className?: string; iconOnly?: boolean }) {
  const { prefs } = usePreferences()
  const refresh = useRefreshStatus()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const out = async () => {
    setBusy(true)
    try { await api.signOut() } catch { /* already signed out */ }
    clearAllDrafts() // the next person on this device never sees half-typed health notes
    // leave the app screens first, so the sign-in guard does not catch this page on the way out
    navigate('/', { replace: true })
    await refresh()
  }
  return (
    <button type="button" onClick={out} disabled={busy}
      aria-label={iconOnly ? AUTH_TEXT[prefs.language].signOut : undefined} title={iconOnly ? AUTH_TEXT[prefs.language].signOut : undefined}
      className={clsx('inline-flex min-h-11 items-center gap-2 rounded-xl font-bold text-muted transition-colors hover:bg-danger-soft hover:text-danger disabled:opacity-60', iconOnly ? 'min-w-11 justify-center' : 'px-3', className)}>
      <LogOut className="size-5" aria-hidden /> {!iconOnly && AUTH_TEXT[prefs.language].signOut}
    </button>
  )
}

function AiModeBadge() {
  const status = useSystemStatus()
  const { t } = usePreferences()
  if (!status) return null
  return (
    <span
      title={status.demoMode ? (status.mode === 'real' ? t('aiOffTitle') : 'No AI key configured: AI features show clearly labelled sample output') : `Using ${status.aiModel}`}
      className={clsx(
        'hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold sm:inline-flex',
        status.demoMode ? 'bg-warn-soft text-warn' : 'bg-ok-soft text-ok',
      )}
    >
      <span className={clsx('size-1.5 rounded-full', status.demoMode ? 'bg-warn' : 'bg-ok')} />
      {status.demoMode ? t(status.mode === 'real' ? 'aiOff' : 'demoMode') : t('liveAi')}
    </span>
  )
}

export function AppShell() {
  const { t, prefs } = usePreferences()
  const location = useLocation()
  const isHome = location.pathname === '/dashboard'
  const pageKey = location.pathname.startsWith('/mind-motion/garden') ? '/mind-motion/garden' : location.pathname
  const status = useSystemStatus()
  const failed = useStatusFailed()
  const u = UX_TEXT[prefs.language]
  const [online, setOnline] = useState(() => navigator.onLine)
  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off) }
  }, [])

  // every screen inside the app needs an account: wait for Java's answer, then send signed-out visitors to sign in
  if (!status && !failed) {
    return <div className="grid min-h-dvh place-items-center" role="status"><span className="size-8 animate-spin rounded-full border-4 border-brand-soft border-t-brand" /></div>
  }
  if (status && !status.signedIn) {
    return <Navigate to={'/signin?next=' + encodeURIComponent(location.pathname + location.search)} replace />
  }
  // a new account sets up their name first
  if (status?.needsSetup) return <Navigate to="/welcome" replace />

  return (
    <div className="min-h-dvh">
      {/* Desktop sidebar: Elderly Mode gets a simple phone-launcher look with big picture tiles */}
      {prefs.elderlyMode ? <ElderSidebar /> : <aside className="print:hidden fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-surface/90 px-4 py-5 backdrop-blur lg:flex">
        <div className="px-2"><Logo /></div>
        <nav className="mt-8 flex flex-col gap-1.5" aria-label="Main">
          {/* Profile lives at the bottom, under "Signed in as" */}
          {NAV.filter(({ to }) => to !== '/profile').map(({ to, key, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => clsx(
                'group flex items-center gap-3 rounded-2xl px-2 py-2 font-semibold transition-colors',
                isActive ? 'bg-brand-soft text-ink' : 'text-muted hover:bg-surface-2 hover:text-ink',
              )}
            >
              {({ isActive }) => (
                <>
                  <span className={clsx('grid size-9 place-items-center rounded-xl transition-colors',
                    isActive ? 'bg-hero text-white shadow-[0_6px_16px_-8px_var(--brand)]' : 'bg-surface-2 text-muted group-hover:text-ink')}>
                    <Icon className="size-[1.15rem]" aria-hidden />
                  </span>
                  {t(key)}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto rounded-2xl bg-surface-2 p-3">
          <NavLink
            to="/accessibility"
            className={({ isActive }) => clsx(
              'flex items-center gap-3 rounded-xl px-2 py-2 font-semibold',
              isActive ? 'bg-accent-soft text-accent' : 'text-ink hover:bg-surface',
            )}
          >
            <Accessibility className="size-5 text-accent" aria-hidden /> {t('navAccessibility')}
          </NavLink>
        </div>
        {status?.username && (
          <div className="mt-3 flex items-center gap-1">
            <NavLink to="/profile" aria-label={t('navProfile')}
              className={({ isActive }) => clsx('flex min-w-0 flex-1 items-center gap-2.5 rounded-2xl px-2 py-2 transition-colors',
                isActive ? 'bg-brand-soft' : 'hover:bg-surface-2')}>
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-2 text-muted"><UserRound className="size-[1.15rem]" aria-hidden /></span>
              <span className="min-w-0 whitespace-nowrap text-xs text-muted">
                {AUTH_TEXT[prefs.language].signedInAs}<b className="block truncate text-sm text-ink">{status.username}</b>
              </span>
            </NavLink>
            <SignOutButton iconOnly />
          </div>
        )}
      </aside>}

      {/* Top bar: the home page keeps only the logo (on phones), nothing else */}
      <header className={clsx('print:hidden sticky top-0 z-20 border-b border-line bg-surface/85 backdrop-blur lg:ml-64', isHome && 'lg:hidden')}>
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 md:px-8">
          <div className="lg:hidden"><Logo /></div>
          {!isHome && <div className="ml-auto flex items-center gap-2">
            <AiModeBadge />
            <Link to="/medibridge/book" aria-label={u.talkToDoctor}
              className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-line bg-surface px-3 font-bold text-brand shadow-card transition-colors hover:border-brand/50">
              <Stethoscope className="size-5" aria-hidden /><span className="hidden md:inline">{u.talkToDoctor}</span>
            </Link>
            <HelpButton />
          </div>}
        </div>
      </header>

      {/* kind connection banners: offline, or the Java backend cannot be reached */}
      {(!online || failed) && (
        <div role="status" className="print:hidden lg:ml-64">
          <div className="mx-auto mt-3 flex max-w-6xl items-start gap-3 px-4 md:px-8">
            <div className="flex w-full items-start gap-3 rounded-2xl border border-warn/30 bg-warn-soft px-4 py-3 text-sm font-semibold">
              <CloudOff className="mt-0.5 size-5 shrink-0 text-warn" aria-hidden />
              <span>{!online ? u.offline : u.serverDown}</span>
            </div>
          </div>
        </div>
      )}

      {/* MindGarden keeps its own state across its tabs, so its sub-pages share one page key */}
      <main className="pb-28 lg:ml-64 lg:pb-32 print:ml-0 print:pb-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={pageKey}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="mx-auto max-w-6xl px-3 py-4 sm:px-4 sm:py-6 md:px-8 md:py-8"
          >
            <ErrorBoundary key={pageKey}>
              <Suspense fallback={<div className="grid min-h-[40vh] place-items-center" role="status"><span className="size-8 animate-spin rounded-full border-4 border-brand-soft border-t-brand" /></div>}>
                <Outlet />
              </Suspense>
            </ErrorBoundary>
          </motion.div>
        </AnimatePresence>
      </main>

      <VoiceFab />

      {/* Mobile bottom navigation */}
      <nav aria-label="Main" className="print:hidden fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-5 rounded-3xl border border-line bg-surface/95 p-1 shadow-lift backdrop-blur">
          {NAV.map(({ to, key, icon: Icon }, i) => (
            <NavLink
              key={to}
              to={to}
              aria-label={t(key)}
              className={({ isActive }) => clsx(
                'flex min-w-0 flex-col items-center justify-start gap-0.5 rounded-2xl py-2 text-[0.7rem] font-bold transition-colors',
                isActive ? 'bg-brand-soft text-brand' : 'text-muted',
              )}
            >
              <Icon className="size-6 shrink-0" aria-hidden />
              <span className="line-clamp-2 max-w-full break-words px-0.5 text-center leading-tight">{NAV_SHORT[prefs.language][i]}</span>
            </NavLink>
          ))}
        </div>
      </nav>

    </div>
  )
}

/** Elderly Mode's sidebar, laid out like a simple phone launcher: big picture tiles in two columns (sign out is on the Profile page). */
const TILES: { to: string; label: (t: (k: StringKey) => string) => string; icon: typeof House; colour: string }[] = [
  { to: '/dashboard', label: (t) => t('navHome'), icon: House, colour: '#0e7c6b' },
  { to: '/medibridge/appointments', label: (t) => t('navAppointments'), icon: CalendarCheck, colour: '#2563eb' },
  { to: '/terms', label: (t) => t('mtTerms'), icon: BookOpenText, colour: '#7c3aed' },
  { to: '/mind-motion', label: (t) => t('navMindMotion'), icon: Sprout, colour: '#c4522f' },
  { to: '/accessibility', label: (t) => t('navAccessibility'), icon: Accessibility, colour: '#db2777' },
  { to: '/profile', label: (t) => t('navProfile'), icon: UserRound, colour: '#0891b2' },
]
function ElderSidebar() {
  const { t } = usePreferences()
  return (
    <aside className="print:hidden fixed inset-y-0 left-0 z-30 hidden w-64 flex-col gap-4 overflow-y-auto border-r border-line bg-surface px-3 py-4 lg:flex">
      <div className="px-1"><Logo /></div>

      {/* the four main places: big, square picture tiles, each in its own colour */}
      <nav aria-label="Main" className="grid max-h-[40rem] min-h-[20rem] flex-1 auto-rows-fr grid-cols-2 gap-2.5">
        {TILES.slice(0, 4).map(({ to, label, icon: Icon, colour }) => (
          <NavLink key={to} to={to} end={to === '/dashboard'}
            style={({ isActive }) => (isActive ? { background: colour, borderColor: colour } : { background: `${colour}1a`, borderColor: `${colour}40` })}
            className={({ isActive }) => clsx('group flex flex-col items-center justify-center gap-2.5 rounded-3xl border-2 p-2 text-center transition-transform hover:-translate-y-0.5 active:scale-[0.97]',
              isActive && 'shadow-lift')}>
            {({ isActive }) => (
              <>
                <span className={clsx('grid size-16 place-items-center rounded-full shadow-card', isActive ? 'bg-white/25 text-white' : 'text-white')}
                  style={isActive ? undefined : { background: colour }}>
                  <Icon className="size-8" aria-hidden />
                </span>
                <span className={clsx('text-[0.95rem] font-extrabold leading-tight', isActive ? 'text-white' : 'text-ink')}>{label(t)}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* settings and profile matter less: two quiet rows at the bottom */}
      <div className="mt-auto flex flex-col gap-1.5 border-t border-line pt-3">
        {TILES.slice(4).map(({ to, label, icon: Icon, colour }) => (
          <NavLink key={to} to={to}
            className={({ isActive }) => clsx('flex min-h-12 items-center gap-3 rounded-2xl px-2.5 transition-colors',
              isActive ? 'bg-brand-soft' : 'hover:bg-surface-2')}>
            <span className="grid size-8 shrink-0 place-items-center rounded-full text-white" style={{ background: colour }}>
              <Icon className="size-[1.1rem]" aria-hidden />
            </span>
            <span className="min-w-0 flex-1 truncate text-sm font-bold text-ink">{label(t)}</span>
            <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden />
          </NavLink>
        ))}
      </div>
    </aside>
  )
}
