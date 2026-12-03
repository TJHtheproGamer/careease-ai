import { useEffect, useRef, useState } from 'react'
import { animate, motion, useReducedMotion } from 'framer-motion'
import clsx from 'clsx'
import { Check, Moon, Sun } from 'lucide-react'
import type { Lang } from '../lib/api'
import { usePreferences } from '../context/Preferences'

/* Shared pieces for the stage screens (hero, "Try it live", Impact). All motion is decoration:
   with reduced motion every number, ring and card simply appears in its final state. */

/** Three slow, blurred colour fields behind the content. Pure CSS; nothing to load. */
export function MeshBackdrop() {
  return (
    <div className="mesh" aria-hidden>
      <span className="m1" />
      <span className="m2" />
      <span className="m3" />
    </div>
  )
}

/** Dark stage by default (best on a projector); a light version one tap away. Kept for this visit only. */
export function useStageTheme() {
  const [light, setLight] = useState(false)
  return { cls: light ? 'stage-light' : 'stage', light, toggle: () => setLight((v) => !v) }
}

export function ThemeFlip({ light, onToggle, labels }: { light: boolean; onToggle: () => void; labels: { light: string; dark: string } }) {
  return (
    <button onClick={onToggle} aria-label={light ? labels.dark : labels.light}
      className="press glass inline-flex min-h-11 items-center gap-2 rounded-2xl px-3 text-sm font-bold">
      {light ? <Moon className="size-4" aria-hidden /> : <Sun className="size-4" aria-hidden />}
      <span className="hidden sm:inline">{light ? labels.dark : labels.light}</span>
    </button>
  )
}

const SHORT: Record<Lang, string> = { en: 'EN', ms: 'BM', zh: '中文', ta: 'தமிழ்' }

/** One-tap language switch for the stage; does not change the person's saved language. */
export function LangSwitch({ value, onChange, label }: { value: Lang; onChange: (l: Lang) => void; label?: string }) {
  return (
    <div className="glass inline-flex items-center gap-1 rounded-2xl p-1" role="radiogroup" aria-label={label ?? 'Language'}>
      {(Object.keys(SHORT) as Lang[]).map((l) => (
        <button key={l} role="radio" aria-checked={value === l} onClick={() => onChange(l)}
          className={clsx('press relative min-h-10 rounded-xl px-3 text-sm font-bold', value === l ? 'text-white' : 'text-muted hover:text-ink')}>
          {value === l && <motion.span layoutId={`lang-pill-${label ?? ''}`} className="absolute inset-0 rounded-xl bg-brand" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
          <span className={clsx('relative', value === l && 'text-on-brand')}>{SHORT[l]}</span>
        </button>
      ))}
    </div>
  )
}

function useReduced() {
  const { prefs } = usePreferences()
  const system = useReducedMotion()
  return prefs.reduceMotion || !!system
}

/** A number that counts up to its value (about 1.2 s), then stays exact. */
export function CountUp({ value, duration = 1.2, decimals = 0, className }: { value: number; duration?: number; decimals?: number; className?: string }) {
  const reduce = useReduced()
  const [shown, setShown] = useState(reduce ? value : 0)
  const from = useRef(0)
  useEffect(() => {
    if (reduce) { setShown(value); return }
    const c = animate(from.current, value, { duration, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setShown(v) })
    from.current = value
    return () => c.stop()
  }, [value, duration, reduce])
  return <span className={clsx('tabular-nums', className)}>{shown.toLocaleString(undefined, { maximumFractionDigits: decimals, minimumFractionDigits: decimals })}</span>
}

/**
 * The score ring: fills to the share of results inside the lab's printed range and settles on a colour that
 * matches it (green most in range, amber some outside, coral many outside). The words beside it say the same.
 */
export function ScoreRing({ within, total, label, size = 168 }: { within: number; total: number; label: string; size?: number }) {
  const reduce = useReduced()
  const pct = total ? within / total : 0
  const colour = pct >= 0.8 ? 'var(--ok)' : pct >= 0.5 ? 'var(--warn)' : 'var(--danger)'
  const r = 42
  const c = 2 * Math.PI * r
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div className="absolute inset-3 rounded-full blur-2xl" style={{ background: colour, opacity: 0.25 }} aria-hidden />
      <svg viewBox="0 0 100 100" className="relative -rotate-90" style={{ width: size, height: size }} aria-hidden>
        <circle cx="50" cy="50" r={r} fill="none" stroke="color-mix(in srgb, var(--ink) 10%, transparent)" strokeWidth="8" />
        <motion.circle cx="50" cy="50" r={r} fill="none" strokeWidth="8" strokeLinecap="round" strokeDasharray={c}
          initial={reduce ? false : { strokeDashoffset: c, stroke: 'var(--brand)' }}
          animate={{ strokeDashoffset: c * (1 - pct), stroke: colour }}
          transition={{ duration: reduce ? 0 : 1.6, ease: [0.16, 1, 0.3, 1], delay: reduce ? 0 : 0.2 }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="font-display text-4xl font-extrabold leading-none"><CountUp value={within} duration={1.6} /><span className="ml-1 text-2xl font-bold text-muted">/ {total}</span></p>
          <p className="mt-1 text-xs font-bold uppercase tracking-wider text-muted">{label}</p>
        </div>
      </div>
    </div>
  )
}

/** The AI-thinking moment: a breathing orb, a voice-like wave and the three real steps ticking off. */
export function ThinkingOrb({ title, steps, done }: { title: string; steps: string[]; done: number }) {
  return (
    <div className="flex flex-col items-center text-center" role="status" aria-live="polite">
      <div className="relative size-36">
        <span className="orb-ring" aria-hidden />
        <span className="orb-ring" style={{ animationDelay: '0.9s' }} aria-hidden />
        <div className="orb absolute inset-4" aria-hidden />
      </div>
      <p className="mt-6 font-display text-2xl font-bold">{title}</p>
      <div className="wave mt-3" aria-hidden>
        {Array.from({ length: 9 }, (_, i) => <span key={i} style={{ animationDelay: `${(i % 5) * 0.12}s` }} />)}
      </div>
      <ol className="mt-6 flex flex-col gap-3 text-left">
        {steps.map((s, i) => (
          <motion.li key={s} initial={{ opacity: 0, x: -8 }} animate={{ opacity: i <= done ? 1 : 0.45, x: 0 }} transition={{ delay: i * 0.08 }}
            className="flex items-center gap-3">
            <span className={clsx('grid size-8 shrink-0 place-items-center rounded-full border-2 transition-colors duration-300',
              i < done ? 'border-ok bg-ok text-on-brand' : i === done ? 'border-brand' : 'border-line')}>
              {i < done ? <Check className="size-4" aria-hidden /> : i === done ? <span className="size-2.5 animate-pulse rounded-full bg-brand" /> : null}
            </span>
            <span className="text-lg font-semibold">{s}{i === done ? '…' : ''}</span>
          </motion.li>
        ))}
      </ol>
    </div>
  )
}

/** A short burst of dots behind a result: a quiet "done!" that never blocks anything. */
export function SuccessBurst() {
  const reduce = useReduced()
  if (reduce) return null
  const colours = ['var(--brand)', 'var(--coral)', 'var(--ok)', '#8cc6f2']
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center" aria-hidden>
      {Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2
        return (
          <motion.span key={i} className="absolute size-2.5 rounded-full" style={{ background: colours[i % 4] }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{ x: Math.cos(a) * 120, y: Math.sin(a) * 120, opacity: 0, scale: 0.4 }}
            transition={{ duration: 0.9, ease: 'easeOut', delay: 1.2 }} />
        )
      })}
    </div>
  )
}
