import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { CloudRain, Droplets, Heart, Lock, Shovel, Sparkles, Volume2, VolumeX, Wind, X } from 'lucide-react'
import { api, type Keepsake } from '../../lib/api'
import { GardenScene } from '../../components/garden/GardenScene'
import { gardenSoundOn, setGardenSound } from '../../lib/gardenSound'
import { GARDEN_BASE, useGarden } from './gardenContext'
import { ResourceBar } from './parts'

/** The living garden: the main screen of MindGarden. */
export default function GardenHome() {
  const { garden, gt, lang, run, milo, celebrate, night } = useGarden()
  const [planting, setPlanting] = useState(false)
  const [keepsake, setKeepsake] = useState<Keepsake | null>(null)
  const [sleepy, setSleepy] = useState(false)
  const [sound, setSound] = useState(gardenSoundOn())
  const idle = useRef<number | undefined>(undefined)

  // Milo dozes off under the tree when nothing happens for a while, and wakes up on any touch.
  useEffect(() => {
    const wake = () => {
      setSleepy(false)
      window.clearTimeout(idle.current)
      idle.current = window.setTimeout(() => setSleepy(true), 60000)
    }
    wake()
    window.addEventListener('pointerdown', wake)
    window.addEventListener('keydown', wake)
    return () => {
      window.clearTimeout(idle.current)
      window.removeEventListener('pointerdown', wake)
      window.removeEventListener('keydown', wake)
    }
  }, [])

  const look = sleepy ? 'SLEEPING' : milo.look
  const nextAt = garden.nextLevelAt
  const progress = nextAt < 0 ? 1 : (garden.growth - garden.levelStartsAt) / (nextAt - garden.levelStartsAt)
  const quick = [
    !garden.today.checkIn && { to: `${GARDEN_BASE}/activities/checkin`, label: gt.checkIn, icon: Heart, tone: 'bg-[#ffe9ef] text-[#a8395d]' },
    { to: `${GARDEN_BASE}/activities/breathe`, label: gt.breathe, icon: Wind, tone: 'bg-[#e3f4e1] text-[#2f6b3c]' },
    { to: `${GARDEN_BASE}/activities/rainy`, label: gt.rainy, icon: CloudRain, tone: 'bg-[#e5e9fb] text-[#3b4a9c]' },
  ].filter(Boolean) as { to: string; label: string; icon: typeof Heart; tone: string }[]

  return (
    <div className="space-y-4">
      {/* the garden takes most of the screen */}
      <div className="mg-scene relative aspect-square w-full overflow-hidden sm:aspect-[16/10] lg:aspect-auto lg:h-[66vh] lg:min-h-[460px]">
        <GardenScene garden={garden} miloLook={look} night={night} celebrate={celebrate} miloLabel={gt.milo}
          onPlant={(p) => run(() => api.waterPlant(p.id, lang))} onKeepsake={setKeepsake}>
          {/* top bar: level and resources */}
          <div className="absolute inset-x-0 top-0 flex flex-wrap items-start justify-between gap-2 p-3 sm:p-4">
            <div className="mg-glass min-w-0 px-3 py-1.5 sm:min-w-44 sm:px-4 sm:py-2">
              <p className="text-xs font-bold uppercase tracking-wide text-[#6d6585]">{gt.level} {garden.level}</p>
              <p className="font-extrabold leading-tight text-[#3b3355]">{garden.levelName}</p>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/70" aria-hidden>
                <motion.div className="h-full rounded-full bg-gradient-to-r from-[#9fdc9a] to-[#f7c6d9]" initial={false} animate={{ width: `${Math.max(4, progress * 100)}%` }} />
              </div>
              <p className="mt-1 text-[0.7rem] font-semibold text-[#6d6585]">
                {nextAt < 0 ? gt.topLevel : `${nextAt - garden.growth} ${gt.toNextLevel}`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <ResourceBar />
              <button onClick={() => { setGardenSound(!sound); setSound(!sound) }} aria-pressed={sound} aria-label={gt.sound}
                className="mg-glass grid size-11 place-items-center text-[#6d6585]">
                {sound ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
              </button>
            </div>
          </div>

          {/* Milo's speech bubble, above Milo */}
          <AnimatePresence mode="wait">
            {milo.line && (
              <motion.div key={milo.line + look} initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6 }}
                className="absolute bottom-[40%] left-1/2 hidden w-[min(88%,26rem)] -translate-x-1/2 sm:block" role="status" aria-live="polite">
                <div className="mg-bubble relative text-center">
                  {milo.ai && <span className="mb-1 inline-block rounded-full bg-[#efe6fb] px-2 py-0.5 text-xs font-bold text-[#5b3f99]">{gt.aiMilo}</span>}
                  <p className="text-base font-bold leading-snug sm:text-lg">{sleepy ? 'Zzz…' : milo.line}</p>
                  <span className="mg-bubble-tail left-1/2 -translate-x-1/2" aria-hidden />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* a memory or kept thought that was tapped */}
          <AnimatePresence>
            {keepsake && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
                className="absolute inset-x-3 bottom-3 mx-auto max-w-md">
                <div className="mg-glass flex items-start gap-3 p-4">
                  <span className="text-2xl" aria-hidden>{keepsake.type === 'CLOUD' ? '☁️' : keepsake.shape === 'LANTERN' ? '🏮' : keepsake.shape === 'FLOWER' ? '🌼' : '🪨'}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#6d6585]">{keepsake.type === 'CLOUD' ? gt.keptThought : gt.shapes[keepsake.shape]} · {new Date(keepsake.time).toLocaleDateString()}</p>
                    <p className="font-semibold">{keepsake.text}</p>
                  </div>
                  <button onClick={() => setKeepsake(null)} aria-label={gt.cancel} className="grid size-9 place-items-center rounded-full hover:bg-white"><X className="size-4" /></button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </GardenScene>
      </div>

      {/* on phones Milo's words sit under the garden so they never cover it */}
      {milo.line && (
        <div className="mg-bubble relative sm:hidden" role="status" aria-live="polite">
          {milo.ai && <span className="mb-1 inline-block rounded-full bg-[#efe6fb] px-2 py-0.5 text-xs font-bold text-[#5b3f99]">{gt.aiMilo}</span>}
          <p className="font-bold leading-snug">{sleepy ? 'Zzz…' : milo.line}</p>
          <span className="mg-bubble-tail -top-2 bottom-auto left-1/2 -translate-x-1/2" aria-hidden />
        </div>
      )}

      {/* actions under the garden */}
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="mg-card flex flex-wrap items-center gap-3 p-4">
          <button onClick={() => setPlanting(true)} className="mg-btn"><Shovel className="size-5" aria-hidden /> {gt.plantSeed}</button>
          <p className="flex items-center gap-2 text-sm font-semibold text-[#6d6585]">
            <Droplets className="size-4 text-[#5fb8e6]" aria-hidden /> {garden.drops > 0 ? gt.tapToWater : gt.noDrops}
          </p>
          {garden.seeds === 0 && <p className="w-full text-sm text-[#6d6585]">🌱 {gt.noSeeds}</p>}
        </div>
        <div className="mg-card flex flex-wrap gap-2 p-3">
          {quick.map((q) => (
            <Link key={q.to} to={q.to} className={clsx('flex min-h-12 flex-1 basis-40 items-center gap-2 rounded-2xl px-3 font-bold transition-transform hover:-translate-y-0.5', q.tone)}>
              <q.icon className="size-5 shrink-0" aria-hidden /> <span>{q.label}</span>
            </Link>
          ))}
        </div>
      </div>

      {garden.decorations.length > 0 && (
        <div className="mg-card flex flex-wrap items-center gap-2 p-4">
          <p className="mr-2 font-extrabold text-[#3b3355]">🎁 {gt.decorations}</p>
          {garden.decorations.map((d) => (
            <button key={d.key} onClick={() => run(() => api.showDecoration(d.key, !d.shown, lang))} aria-pressed={d.shown}
              className={clsx('rounded-full border-2 px-3 py-1.5 text-sm font-bold', d.shown ? 'border-[#9fdc9a] bg-[#e3f4e1] text-[#2f6b3c]' : 'border-[#e5e0ef] bg-white text-[#7a7290]')}>
              {d.name}
            </button>
          ))}
        </div>
      )}

      {/* planting sheet */}
      <AnimatePresence>
        {planting && (
          <motion.div className="fixed inset-0 z-40 flex items-end justify-center bg-[#2b2540]/30 p-3 sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setPlanting(false)}>
            <motion.div role="dialog" aria-modal aria-label={gt.plantSeed} className="mg-card w-full max-w-2xl p-5" initial={{ y: 60 }} animate={{ y: 0 }} exit={{ y: 60 }}
              onClick={(e) => e.stopPropagation()}>
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-xl font-extrabold text-[#3b3355]">{gt.kinds}</h2>
                <ResourceBar />
                <button onClick={() => setPlanting(false)} aria-label={gt.cancel} className="grid size-10 place-items-center rounded-full hover:bg-[#f3eefb]"><X className="size-5" /></button>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {garden.kinds.map((k) => {
                  const room = k.tree ? garden.freeTreeSlots : garden.freeFlowerSlots
                  return (
                    <div key={k.key} className={clsx('flex flex-col items-center gap-2 rounded-2xl border-2 p-3 text-center', k.unlocked ? 'border-[#cfeccb] bg-[#f6fcf4]' : 'border-[#ebe5f5] bg-[#faf8fd]')}>
                      <span className="text-3xl" aria-hidden>{KIND_ICON[k.key] ?? '🌼'}</span>
                      <p className="font-extrabold leading-tight">{k.name}</p>
                      {!k.levelReached ? (
                        <p className="flex items-center gap-1 text-xs font-bold text-[#7a7290]"><Lock className="size-3.5" aria-hidden /> {gt.fromLevel} {k.minLevel}</p>
                      ) : k.unlocked ? (
                        <button className="mg-btn w-full !min-h-10 !px-3 !text-sm" disabled={!room}
                          onClick={async () => { if (await run(() => api.plantSeed(k.key, lang))) setPlanting(false) }}>
                          🌱 {room ? gt.plant : gt.full}
                        </button>
                      ) : (
                        <button className="mg-btn-soft w-full justify-center" onClick={() => run(() => api.unlockPlant(k.key, lang))}>
                          <Sparkles className="size-4" aria-hidden /> {gt.unlock} · 🌸 {k.tokenCost}
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const KIND_ICON: Record<string, string> = {
  DAISY: '🌼', TULIP: '🌷', SUNFLOWER: '🌻', ROSE: '🌹', LAVENDER: '💜', LOTUS: '🪷', BLOSSOM_TREE: '🌸', FRUIT_TREE: '🍊',
}
