import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { NavLink, Route, Routes, useLocation } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { BookHeart, Flower2, Sparkles, TrendingUp, X } from 'lucide-react'
import { api, ApiError, type GardenState } from '../../lib/api'
import { usePreferences } from '../../context/Preferences'
import { GARDEN_TEXT } from '../../i18n/garden'
import { chime } from '../../lib/gardenSound'
import { Skeleton } from '../../components/ui'
import { GARDEN_BASE, GardenContext, type GardenContextValue, type MiloSays } from './gardenContext'
import GardenHome from './GardenHome'
import Activities from './Activities'
import CheckIn from './CheckIn'
import Breathe from './Breathe'
import RainyThoughts from './RainyThoughts'
import Memories from './Memories'
import Journey from './Journey'

interface Toast { id: number; items: string[]; big?: string }

/**
 * MindGarden: a small cozy garden game for wellbeing. Every rule (rewards, growth, levels, Milo's words) runs in
 * Java; this shell keeps the garden state, plays the celebrations and offers the bottom navigation.
 */
export default function MindGardenApp() {
  const { prefs } = usePreferences()
  const lang = prefs.language
  const gt = GARDEN_TEXT[lang]
  const [garden, setGarden] = useState<GardenState | null>(null)
  const [milo, setMilo] = useState<MiloSays>({ line: '', look: 'HAPPY' })
  const [celebrate, setCelebrate] = useState(-1)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState<Toast | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)
  const greeting = useRef('')
  const location = useLocation()
  // evening/night look from the clock; presenters can force it with ?time=day or ?time=night
  const hour = useMemo(() => {
    const forced = new URLSearchParams(window.location.search).get('time')
    return forced === 'day' ? 12 : forced === 'night' ? 23 : new Date().getHours()
  }, [])
  const night = hour >= 19 || hour < 6

  useEffect(() => {
    api.garden(lang, hour).then((g) => {
      setGarden(g)
      // replace only an earlier greeting (or nothing); a screen's own line, like the check-in question, stays
      setMilo((m) => (!m.line || m.line === greeting.current ? { line: g.milo.line, look: g.milo.look } : m))
      greeting.current = g.milo.line
    }).catch((e) => setError(e.message))
  }, [lang, hour])

  const run = useCallback(async (action: () => Promise<GardenState>) => {
    setError(null)
    try {
      const g = await action()
      setGarden(g)
      const ev = g.event
      if (ev) {
        setMilo({ line: ev.line, look: ev.look, ai: ev.ai })
        const items: string[] = []
        if (ev.seeds) items.push(`🌱 +${ev.seeds}`)
        if (ev.drops) items.push(`💧 +${ev.drops}`)
        if (ev.tokens) items.push(`🌸 +${ev.tokens}`)
        const big = ev.newLevel ? `✨ ${gt.levelUp}: ${ev.newLevelName}` : ev.decorationName ? `🎁 ${gt.newDecoration}: ${ev.decorationName}` : undefined
        if (items.length || big) {
          window.clearTimeout(toastTimer.current)
          setToast({ id: Date.now(), items, big })
          toastTimer.current = window.setTimeout(() => setToast(null), big ? 5000 : 3200)
        }
        if (ev.bloomedPlant > 0) {
          setCelebrate(ev.bloomedPlant)
          window.setTimeout(() => setCelebrate(-1), 1800)
          chime('bloom')
        } else if (items.length || big) {
          chime('reward')
        } else {
          chime('soft')
        }
      }
      return g
    } catch (e) {
      setError(e instanceof ApiError ? e.message : String(e))
      return null
    }
  }, [gt])

  if (!garden) {
    return error ? <p className="mg-card p-5 text-danger">{error}</p> : <Skeleton className="h-[60vh] rounded-[2rem]" />
  }

  const value: GardenContextValue = { garden, lang, gt, run, milo, setMilo, celebrate, night, error, setError }
  const tabs = [
    { to: GARDEN_BASE, end: true, label: gt.nav.garden, icon: Flower2 },
    { to: `${GARDEN_BASE}/activities`, end: false, label: gt.nav.activities, icon: Sparkles },
    { to: `${GARDEN_BASE}/memories`, end: false, label: gt.nav.memories, icon: BookHeart },
    { to: `${GARDEN_BASE}/journey`, end: false, label: gt.nav.journey, icon: TrendingUp },
  ]

  return (
    <GardenContext.Provider value={value}>
      <div className="mg-root relative -mx-3 -my-4 sm:-mx-4 sm:-my-6 min-h-[calc(100dvh-4rem)] px-3 pb-48 pt-3 md:-mx-8 md:-my-8 md:px-6 md:pt-6 lg:pb-24">
        <motion.div key={location.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
        <Routes>
          <Route index element={<GardenHome />} />
          <Route path="activities" element={<Activities />} />
          <Route path="activities/checkin" element={<CheckIn />} />
          <Route path="activities/breathe" element={<Breathe />} />
          <Route path="activities/rainy" element={<RainyThoughts />} />
          <Route path="memories" element={<Memories />} />
          <Route path="journey" element={<Journey />} />
        </Routes>
        </motion.div>

        {/* rewards and celebrations */}
        <AnimatePresence>
          {toast && (
            <motion.div key={toast.id} initial={{ opacity: 0, y: -20, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -20 }}
              className="pointer-events-none fixed inset-x-0 top-20 z-40 flex justify-center px-4" role="status" aria-live="polite">
              <div className="mg-toast">
                {toast.big && <p className="text-lg font-extrabold">{toast.big}</p>}
                {toast.items.length > 0 && (
                  <p className="flex items-center justify-center gap-3 text-lg font-extrabold">
                    <span className="text-sm font-bold opacity-70">{gt.rewardTitle}</span>
                    {toast.items.map((it) => <span key={it}>{it}</span>)}
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <div className="fixed inset-x-0 top-36 z-40 flex justify-center px-4" role="alert">
            <div className="mg-card flex items-center gap-3 border-2 border-[#ffd2c2] bg-[#fff6f2] px-4 py-3 font-semibold text-[#9a3b1e]">
              {error}
              <button onClick={() => setError(null)} aria-label="Close" className="grid size-8 place-items-center rounded-full hover:bg-white"><X className="size-4" /></button>
            </div>
          </div>
        )}

        {/* bottom navigation */}
        <nav aria-label="MindGarden" className="fixed inset-x-0 bottom-24 z-30 flex justify-center px-3 lg:bottom-5 lg:left-64">
          <div className="mg-nav grid w-full max-w-xl grid-cols-4">
            {tabs.map(({ to, end, label, icon: Icon }) => (
              <NavLink key={label} to={to} end={end}
                className={({ isActive }) => clsx('relative flex min-h-14 min-w-0 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-xs font-bold transition-colors sm:text-sm',
                  isActive ? 'text-[#3d6b4a]' : 'text-[#7a7290] hover:text-[#3d6b4a]')}>
                {({ isActive }) => (
                  <>
                    {isActive && <motion.span layoutId="mg-tab" className="absolute inset-1 rounded-2xl bg-[#e3f4e1]" transition={{ type: 'spring', stiffness: 300, damping: 28 }} />}
                    <Icon className="relative size-6" aria-hidden />
                    <span className="relative line-clamp-2 max-w-full break-words text-center leading-tight">{label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </nav>
      </div>
    </GardenContext.Provider>
  )
}
