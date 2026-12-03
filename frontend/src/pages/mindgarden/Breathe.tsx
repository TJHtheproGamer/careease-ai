import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { motion, useReducedMotion } from 'framer-motion'
import clsx from 'clsx'
import { Pause, Play, Square } from 'lucide-react'
import { api } from '../../lib/api'
import { Milo } from '../../components/garden/Milo'
import { GARDEN_BASE, useGarden } from './gardenContext'

type Phase = 'idle' | 'in' | 'out' | 'done'
const PACES = [{ key: 'gentle', inhale: 4, exhale: 4 }, { key: 'slower', inhale: 4, exhale: 6 }, { key: 'lighter', inhale: 3, exhale: 3 }] as const

/**
 * Breathe with Milo: a glowing magical flower opens as you breathe in and closes as you breathe out.
 * The browser only keeps the timer; Java checks the session and gives the water drops.
 */
export default function Breathe() {
  const { gt, lang, run, milo, garden } = useGarden()
  const reduce = useReducedMotion()
  const [inhale, setInhale] = useState(4)
  const [exhale, setExhale] = useState(4)
  const [target, setTarget] = useState(5)
  const [phase, setPhase] = useState<Phase>('idle')
  const [paused, setPaused] = useState(false)
  const [breaths, setBreaths] = useState(0)
  const [left, setLeft] = useState(0)
  const timer = useRef<number | undefined>(undefined)
  const state = useRef({ phase: 'idle' as Phase, left: 0, breaths: 0 })

  const finish = async (count: number) => {
    window.clearInterval(timer.current)
    setPhase('done')
    state.current.phase = 'done'
    if (count > 0) await run(() => api.gardenBreathe(inhale, exhale, count, lang))
  }

  // one tick per second; the phase flips when its seconds run out
  useEffect(() => {
    if (phase === 'idle' || phase === 'done' || paused) return
    timer.current = window.setInterval(() => {
      const s = state.current
      s.left -= 1
      if (s.left <= 0) {
        if (s.phase === 'in') {
          s.phase = 'out'
          s.left = exhale
        } else {
          s.breaths += 1
          setBreaths(s.breaths)
          if (s.breaths >= target) {
            finish(s.breaths)
            return
          }
          s.phase = 'in'
          s.left = inhale
        }
        setPhase(s.phase)
      }
      setLeft(s.left)
    }, 1000)
    return () => window.clearInterval(timer.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase === 'idle' || phase === 'done', paused])

  const start = () => {
    state.current = { phase: 'in', left: inhale, breaths: 0 }
    setBreaths(0)
    setLeft(inhale)
    setPaused(false)
    setPhase('in')
  }

  const running = phase === 'in' || phase === 'out'
  const open = phase === 'in'
  const dur = phase === 'in' ? inhale : exhale
  const label = phase === 'in' ? gt.breatheIn : phase === 'out' ? gt.breatheOut : phase === 'done' ? '' : gt.ready

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mg-night relative overflow-hidden rounded-[2rem] px-4 pb-8 pt-6 text-white shadow-xl sm:px-8">
        {/* slowly moving background and fireflies */}
        <motion.div className="absolute inset-0 opacity-60" aria-hidden
          animate={reduce ? undefined : { backgroundPosition: ['0% 0%', '100% 100%'] }} transition={{ duration: 30, repeat: Infinity, repeatType: 'mirror' }}
          style={{ backgroundImage: 'radial-gradient(circle at 20% 30%, rgba(185,166,255,.35), transparent 40%), radial-gradient(circle at 80% 70%, rgba(159,220,154,.3), transparent 45%)', backgroundSize: '200% 200%' }} />
        {Array.from({ length: 12 }, (_, i) => (
          <motion.span key={i} aria-hidden className="absolute size-1.5 rounded-full bg-[#fff59d] shadow-[0_0_10px_#fff59d]"
            style={{ left: `${(i * 83) % 100}%`, top: `${(i * 47) % 100}%` }}
            animate={reduce ? { opacity: 0.6 } : { opacity: [0, 1, 0], y: [0, -20, 0] }} transition={{ duration: 3 + (i % 3), repeat: Infinity, delay: i * 0.3 }} />
        ))}

        <div className="relative flex flex-col items-center">
          <p className="min-h-9 text-center text-2xl font-extrabold tracking-wide sm:text-3xl" aria-live="polite">{label}</p>
          {running && <p className="text-lg font-bold tabular-nums opacity-80">{left}</p>}

          {/* the magical flower */}
          <div className="relative my-4 grid size-72 place-items-center sm:size-80">
            <motion.div className="absolute inset-0 rounded-full" aria-hidden
              animate={{ scale: open ? 1.15 : running ? 0.75 : 0.9, opacity: open ? 0.9 : 0.5 }} transition={{ duration: running ? dur : 1, ease: 'easeInOut' }}
              style={{ background: 'radial-gradient(circle, rgba(255,247,194,.8), rgba(255,182,214,.25) 50%, transparent 70%)' }} />
            <motion.svg viewBox="-100 -100 200 200" className="relative size-64" aria-hidden
              animate={{ scale: open ? 1.1 : running ? 0.62 : 0.8, rotate: open ? 20 : 0 }} transition={{ duration: running ? dur : 1, ease: 'easeInOut' }}>
              {Array.from({ length: 8 }, (_, i) => (
                <ellipse key={i} cx="0" cy="-50" rx="22" ry="46" fill={i % 2 ? '#ffc3d9' : '#e6d4ff'} opacity="0.92" transform={`rotate(${i * 45})`} />
              ))}
              {Array.from({ length: 8 }, (_, i) => (
                <ellipse key={i} cx="0" cy="-30" rx="12" ry="28" fill="#fff1f7" opacity="0.9" transform={`rotate(${i * 45 + 22.5})`} />
              ))}
              <circle r="20" fill="#fff59d" />
              <circle r="10" fill="#fffbe6" />
            </motion.svg>
            {/* light particles flowing out while breathing in */}
            {open && !reduce && Array.from({ length: 10 }, (_, i) => {
              const a = (i / 10) * Math.PI * 2
              return (
                <motion.span key={`${breaths}-${i}`} className="absolute size-2 rounded-full bg-[#fffbe6]" aria-hidden
                  initial={{ x: 0, y: 0, opacity: 0.9 }} animate={{ x: Math.cos(a) * 150, y: Math.sin(a) * 150, opacity: 0 }} transition={{ duration: inhale, ease: 'easeOut' }} />
              )
            })}
          </div>

          {/* Milo breathes too */}
          <div className="-mt-6 flex items-end gap-3">
            <Milo look={phase === 'done' ? milo.look : 'CALM'} size={90} label={gt.milo} />
            {phase === 'done' && milo.line && <p className="mg-bubble mb-6 max-w-xs !text-[#3b3355] font-bold">{milo.line}</p>}
          </div>

          <p className="mt-2 text-sm font-semibold opacity-80">{breaths} / {target} {gt.breaths}</p>

          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {phase === 'idle' && <button className="mg-btn !px-8 text-lg" onClick={start}><Play className="size-5" aria-hidden /> {gt.start}</button>}
            {running && (
              <>
                <button className="mg-btn-glass" onClick={() => setPaused(!paused)}>{paused ? <><Play className="size-5" aria-hidden /> {gt.resume}</> : <><Pause className="size-5" aria-hidden /> {gt.pause}</>}</button>
                <button className="mg-btn-glass" onClick={() => finish(state.current.breaths)}><Square className="size-5" aria-hidden /> {gt.stop}</button>
              </>
            )}
            {phase === 'done' && (
              <>
                <Link to={GARDEN_BASE} className="mg-btn">{gt.backToGarden}</Link>
                <button className="mg-btn-glass" onClick={() => setPhase('idle')}>{gt.start}</button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* pace: gentle 4-4 by default; change it or stop whenever you like */}
      {phase === 'idle' && (
        <div className="mg-card mt-4 space-y-4 p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 font-extrabold text-[#3b3355]">{gt.pace}</span>
            {PACES.map((p) => (
              <button key={p.key} onClick={() => { setInhale(p.inhale); setExhale(p.exhale) }} aria-pressed={inhale === p.inhale && exhale === p.exhale}
                className={clsx('rounded-full border-2 px-4 py-2 font-bold', inhale === p.inhale && exhale === p.exhale ? 'border-[#9fdc9a] bg-[#e3f4e1] text-[#2f6b3c]' : 'border-[#ebe5f5] bg-white text-[#5d5674]')}>
                {gt[p.key]} · {p.inhale}–{p.exhale}{gt.seconds}
              </button>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Slider label={`${gt.inSec}: ${inhale}${gt.seconds}`} min={2} max={8} value={inhale} onChange={setInhale} />
            <Slider label={`${gt.outSec}: ${exhale}${gt.seconds}`} min={2} max={10} value={exhale} onChange={setExhale} />
            <Slider label={`${target} ${gt.breaths}`} min={1} max={20} value={target} onChange={setTarget} />
          </div>
          <p className="text-sm text-[#6d6585]">🌿 {gt.comfort}{garden.today.breathingRewardsLeft > 0 && ` · ${gt.earn} 💧 +2`}</p>
        </div>
      )}
    </div>
  )
}

function Slider({ label, min, max, value, onChange }: { label: string; min: number; max: number; value: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-[#5d5674]">{label}</span>
      <input type="range" aria-label={label} min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-2 w-full accent-[#7cc59a]" />
    </label>
  )
}
