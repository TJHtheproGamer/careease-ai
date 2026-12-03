import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { Cloud, CloudRain, Leaf, Moon, Phone, Sun, Wind } from 'lucide-react'
import { api, type Emotion, type GardenState } from '../lib/api'
import { usePreferences } from '../context/Preferences'
import { UX_TEXT } from '../i18n/ux'
import { Card, EaseAvatar, Skeleton } from './ui'

const FEEL: Record<Emotion, { icon: typeof Sun; tone: string }> = {
  HAPPY: { icon: Sun, tone: 'tone-amber' },
  CALM: { icon: Leaf, tone: 'tone-mint' },
  OKAY: { icon: Cloud, tone: 'tone-navy' },
  STRESSED: { icon: CloudRain, tone: 'tone-sky' },
  SAD: { icon: Moon, tone: 'tone-rose' },
}
const HEAVY: Emotion[] = ['STRESSED', 'SAD']

/**
 * "How are you feeling today?" on the home screen. It is the same daily check-in as MindGarden, so Java saves it
 * once, grows the garden and picks Milo's kind reply; heavy days also show the support lines.
 */
export function FeelingCheckIn() {
  const { prefs } = usePreferences()
  const u = UX_TEXT[prefs.language]
  const [garden, setGarden] = useState<GardenState | null>(null)
  const [reply, setReply] = useState<string | null>(null)
  const [busy, setBusy] = useState<Emotion | null>(null)
  const [changing, setChanging] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    api.garden(prefs.language, new Date().getHours()).then(setGarden).catch(() => setFailed(true))
  }, [prefs.language])

  const choose = async (e: Emotion) => {
    setBusy(e)
    try {
      const g = await api.gardenCheckIn(e, '', prefs.language)
      setGarden(g)
      setReply(g.event?.line ?? u.feelSaved)
      setChanging(false)
    } catch {
      setFailed(true)
    } finally {
      setBusy(null)
    }
  }

  if (failed) return null
  const today = garden?.today.checkIn?.emotion ?? null
  const showPicker = !today || changing
  const heavy = today ? HEAVY.includes(today) : false

  return (
    <Card className="p-5">
      <div className="flex items-center gap-3">
        <EaseAvatar size={40} thinking={!!busy} />
        <h2 className="text-lg font-extrabold">{u.feelTitle}</h2>
        {today && !changing && (
          <button onClick={() => setChanging(true)} className="ml-auto min-h-11 rounded-full px-3 text-sm font-bold text-brand hover:bg-brand-soft">{u.feelChange}</button>
        )}
      </div>

      {!garden ? (
        <Skeleton className="mt-4 h-20" />
      ) : showPicker ? (
        <div className="mt-4 grid grid-cols-5 gap-2" role="group" aria-label={u.feelTitle}>
          {garden.emotions.map(({ key, name }) => {
            const { icon: Icon, tone } = FEEL[key]
            return (
              <button key={key} onClick={() => choose(key)} disabled={!!busy} aria-pressed={today === key}
                className={clsx('flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-2xl border-2 px-1 py-2 text-center text-xs font-bold transition-all sm:text-sm',
                  today === key ? 'border-brand' : 'border-transparent', tone, busy === key && 'scale-95 opacity-70')}>
                <Icon className="size-6" aria-hidden />
                <span className="leading-tight">{name}</span>
              </button>
            )
          })}
        </div>
      ) : null}

      <AnimatePresence>
        {today && !changing && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
            <div className="flex items-center gap-3">
              {(() => { const { icon: Icon, tone } = FEEL[today]; return <span className={clsx('grid size-11 shrink-0 place-items-center rounded-2xl', tone)}><Icon className="size-5" aria-hidden /></span> })()}
              <div className="min-w-0">
                <p className="text-sm font-semibold text-muted">{u.feelDone}: <span className="text-ink">{garden?.emotions.find((x) => x.key === today)?.name}</span></p>
                {reply && <p className="font-semibold" role="status">{reply}</p>}
              </div>
            </div>
            {heavy && (
              <div className="mt-4 rounded-2xl bg-surface-2 p-4">
                <p className="font-semibold">{u.feelHeavyTip}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link to="/mind-motion/garden/activities/breathe" className="tone-mint inline-flex min-h-11 items-center gap-2 rounded-full px-4 font-bold">
                    <Wind className="size-4" aria-hidden /> {u.feelBreathe}
                  </Link>
                  <a href="tel:0376272929" className="tone-sky inline-flex min-h-11 items-center gap-2 rounded-full px-4 font-bold">
                    <Phone className="size-4" aria-hidden /> {u.feelTalk} · 03-7627 2929
                  </a>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  )
}
