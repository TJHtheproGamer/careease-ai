import { useEffect, useRef, type MutableRefObject } from 'react'
import clsx from 'clsx'
import { motion } from 'framer-motion'
import { AlertTriangle, CheckCircle2, EyeOff } from 'lucide-react'
import type { RepState } from '../lib/api'
import { figureFromAngles, type Point } from '../lib/pose'
import { usePreferences } from '../context/Preferences'
import { TWIN_TEXT } from '../i18n/twin'
import { Card } from './ui'

const L_SH = 0, R_SH = 1, L_EL = 2, R_EL = 3, L_HIP = 4, R_HIP = 5, L_KNEE = 6, R_KNEE = 7, L_ANK = 8, R_ANK = 9
const LIMBS: [number, number][] = [[L_SH, L_EL], [R_SH, R_EL], [L_HIP, L_KNEE], [R_HIP, R_KNEE], [L_KNEE, L_ANK], [R_KNEE, R_ANK]]
const seen = (p?: Point) => !!p && (p.visibility ?? 0) >= 0.5

const STATUS_COLOR = { GOOD: '#16a34a', NEEDS_ADJUSTMENT: '#d97706', NOT_VISIBLE: '#64748b' } as const

/**
 * Draws a body as a rounded 2D figure (not just lines): torso, head, thick limbs and joint dots, fitted to the canvas.
 * aspect = width / height of the picture the points came from, so the figure keeps its real proportions.
 */
export function drawFigure(ctx: CanvasRenderingContext2D, points: Point[], color: string, opts: {
  aspect: number; mirror?: boolean; ghost?: boolean; labels?: { at: number; text: string }[]
}) {
  const { width: W, height: H } = ctx.canvas
  ctx.clearRect(0, 0, W, H)
  const vis = points.map(seen)
  if (vis.filter(Boolean).length < 4) return
  const raw = points.map((p) => ({ x: (opts.mirror ? 1 - p.x : p.x) * opts.aspect, y: p.y }))
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
  raw.forEach((p, i) => {
    if (!vis[i]) return
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y)
  })
  const bodyH = Math.max(0.05, maxY - minY)
  const head = bodyH * 0.16
  const scale = Math.min((H * 0.82) / (bodyH + head * 2.2), (W * 0.8) / Math.max(0.05, maxX - minX + head * 2))
  const cx = (minX + maxX) / 2, cy = (minY - head * 2.2 + maxY) / 2
  const P = raw.map((p) => ({ x: W / 2 + (p.x - cx) * scale, y: H / 2 + (p.y - cy) * scale + H * 0.02 }))
  const unit = bodyH * scale

  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.globalAlpha = opts.ghost ? 0.9 : 1
  // floor
  ctx.strokeStyle = 'rgba(148,163,184,0.35)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(W * 0.1, Math.max(P[L_ANK]?.y ?? 0, P[R_ANK]?.y ?? 0) + unit * 0.03)
  ctx.lineTo(W * 0.9, Math.max(P[L_ANK]?.y ?? 0, P[R_ANK]?.y ?? 0) + unit * 0.03)
  ctx.stroke()

  const limb = (a: number, b: number, w: number) => {
    if (!vis[a] || !vis[b]) return
    ctx.lineWidth = w
    ctx.beginPath()
    ctx.moveTo(P[a].x, P[a].y)
    ctx.lineTo(P[b].x, P[b].y)
    ctx.stroke()
  }
  ctx.strokeStyle = color
  // torso: from the middle of the shoulders to the middle of the hips, drawn thick
  const mid = (a: number, b: number) => (vis[a] && vis[b] ? { x: (P[a].x + P[b].x) / 2, y: (P[a].y + P[b].y) / 2 } : vis[a] ? P[a] : vis[b] ? P[b] : null)
  const shoulders = mid(L_SH, R_SH), hips = mid(L_HIP, R_HIP)
  if (shoulders && hips) {
    ctx.lineWidth = unit * 0.16
    ctx.beginPath()
    ctx.moveTo(shoulders.x, shoulders.y)
    ctx.lineTo(hips.x, hips.y)
    ctx.stroke()
    // head, continuing the line of the back
    const dx = shoulders.x - hips.x, dy = shoulders.y - hips.y
    const len = Math.hypot(dx, dy) || 1
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(shoulders.x + (dx / len) * head * scale * 1.25, shoulders.y + (dy / len) * head * scale * 1.25, head * scale * 0.75, 0, Math.PI * 2)
    ctx.fill()
  }
  limb(L_SH, R_SH, unit * 0.08)
  limb(L_HIP, R_HIP, unit * 0.1)
  for (const [a, b] of LIMBS) limb(a, b, unit * (a >= L_HIP ? 0.085 : 0.065))
  // forearms continue the upper arm a little (there is no wrist point)
  for (const [s, e] of [[L_SH, L_EL], [R_SH, R_EL]] as const) {
    if (!vis[s] || !vis[e]) continue
    ctx.lineWidth = unit * 0.055
    ctx.beginPath()
    ctx.moveTo(P[e].x, P[e].y)
    ctx.lineTo(P[e].x + (P[e].x - P[s].x) * 0.85, P[e].y + (P[e].y - P[s].y) * 0.85)
    ctx.stroke()
  }
  // joints
  ctx.globalAlpha = 1
  ctx.fillStyle = '#ffffff'
  ctx.strokeStyle = color
  ctx.lineWidth = Math.max(2, unit * 0.015)
  P.forEach((p, i) => {
    if (!vis[i]) return
    ctx.beginPath()
    ctx.arc(p.x, p.y, Math.max(4, unit * 0.028), 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
  })
  // angle labels next to the joints
  ctx.font = `bold ${Math.max(13, Math.round(unit * 0.065))}px system-ui, sans-serif`
  ctx.textBaseline = 'middle'
  for (const l of opts.labels ?? []) {
    if (!vis[l.at]) continue
    const p = P[l.at]
    const w = ctx.measureText(l.text).width + 12
    const x = p.x + unit * 0.06, y = p.y
    ctx.fillStyle = 'rgba(15,23,42,0.82)'
    ctx.beginPath()
    ctx.roundRect(x, y - 13, w, 26, 8)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.fillText(l.text, x + 6, y + 1)
  }
}

function Compare({ label, yours, target, main }: { label: string; yours: number | null; target: number; main: boolean }) {
  const pct = (v: number) => `${Math.max(0, Math.min(100, (v / 180) * 100))}%`
  const diff = yours == null ? null : yours - target
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <span className={clsx('font-semibold', main && 'text-brand')}>{label}</span>
        <span className="tabular-nums">
          <b className="text-lg">{yours ?? '–'}°</b>
          <span className="text-muted"> / {target}°</span>
          {diff != null && <span className={clsx('ml-1.5 text-xs font-semibold', Math.abs(diff) <= 10 ? 'text-ok' : 'text-muted')}>{diff > 0 ? '+' : ''}{diff}</span>}
        </span>
      </div>
      <div className="relative mt-1 h-2.5 rounded-full bg-surface-2">
        {yours != null && <div className="absolute inset-y-0 left-0 rounded-full bg-brand transition-[width] duration-150" style={{ width: pct(yours) }} />}
        <div className="absolute -inset-y-1 w-1 rounded bg-ink" style={{ left: pct(target) }} aria-hidden />
      </div>
    </div>
  )
}

/**
 * RehabVision's digital twin: a figure that mirrors the person live (drawn from the camera points), next to the
 * target movement built from the angles Java gives for this exercise, and a side-by-side angle comparison.
 * All angles, the status and the tip come from Java; this component only draws them.
 */
export function DigitalTwin({ state, pointsRef, aspect, mirror, running }: {
  state: RepState | null
  pointsRef: MutableRefObject<Point[] | null>
  aspect: number
  mirror: boolean
  running: boolean
}) {
  const { prefs } = usePreferences()
  const tw = TWIN_TEXT[prefs.language]
  const youRef = useRef<HTMLCanvasElement>(null)
  const targetRef = useRef<HTMLCanvasElement>(null)
  const stateRef = useRef(state)
  stateRef.current = state

  useEffect(() => {
    let raf = 0
    const start = performance.now()
    const frame = (now: number) => {
      const s = stateRef.current
      const you = youRef.current?.getContext('2d')
      const tgt = targetRef.current?.getContext('2d')
      const color = STATUS_COLOR[s?.formStatus ?? 'NOT_VISIBLE']
      if (you && pointsRef.current) {
        const j = s?.joints
        const labels: { at: number; text: string }[] = []
        if (j?.knee != null) labels.push({ at: L_KNEE, text: `${j.knee}°` })
        if (j?.hip != null) labels.push({ at: L_HIP, text: `${j.hip}°` })
        if (j?.shoulder != null) labels.push({ at: L_SH, text: `${j.shoulder}°` })
        drawFigure(you, pointsRef.current, color, { aspect, mirror, labels })
      }
      if (tgt && s?.reference) {
        // the target figure moves slowly from rest to target and back, showing how the movement should look
        const w = 0.5 - 0.5 * Math.cos(((now - start) / 4000) * 2 * Math.PI)
        const r = s.reference.rest, t = s.reference.target
        const knee = r.knee + (t.knee - r.knee) * w, hip = r.hip + (t.hip - r.hip) * w, sh = r.shoulder + (t.shoulder - r.shoulder) * w
        drawFigure(tgt, figureFromAngles(knee, hip, sh), '#6366f1', {
          aspect: 640 / 480, ghost: true,
          labels: [{ at: L_KNEE, text: `${Math.round(knee)}°` }, { at: L_HIP, text: `${Math.round(hip)}°` }],
        })
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [aspect, mirror, pointsRef])

  const status = state?.formStatus ?? 'NOT_VISIBLE'
  const StatusIcon = status === 'GOOD' ? CheckCircle2 : status === 'NEEDS_ADJUSTMENT' ? AlertTriangle : EyeOff

  return (
    <Card className="p-5">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold">{tw.title}</h2>
          <p className="text-sm text-muted">{tw.subtitle}</p>
        </div>
        {state && state.goodFormPercent >= 0 && (
          <span className="rounded-full bg-ok-soft px-3 py-1 text-sm font-semibold text-ok">{tw.goodForm}: {state.goodFormPercent}%</span>
        )}
      </div>

      {!state && !running ? (
        <p className="rounded-xl bg-surface-2 p-6 text-center text-muted">{tw.waiting}</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-[1fr_1fr_minmax(0,1.1fr)]">
          <figure className="overflow-hidden rounded-2xl bg-slate-900">
            <canvas ref={youRef} width={360} height={420} className="aspect-[6/7] w-full" aria-label={tw.you} />
            <figcaption className="flex items-center justify-between px-3 py-2 text-sm font-semibold text-white">
              {tw.you}
              <span className="flex items-center gap-1" style={{ color: STATUS_COLOR[status] }}><StatusIcon className="size-4" aria-hidden /> {tw.statusText[status]}</span>
            </figcaption>
          </figure>
          <figure className="overflow-hidden rounded-2xl bg-slate-900">
            <canvas ref={targetRef} width={360} height={420} className="aspect-[6/7] w-full" aria-label={tw.target} />
            <figcaption className="px-3 py-2 text-sm font-semibold text-indigo-300">{tw.target}</figcaption>
          </figure>

          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-surface-2 p-3">
                <p className="text-xs font-semibold text-muted">{tw.reps}</p>
                <p className="text-2xl font-bold tabular-nums">{state?.reps ?? 0}<span className="text-base text-muted"> / {state?.targetReps ?? '–'}</span></p>
              </div>
              <div className="rounded-xl bg-surface-2 p-3">
                <p className="text-xs font-semibold text-muted">{tw.lean}</p>
                <p className="text-2xl font-bold tabular-nums">{state?.joints?.trunkLean ?? '–'}°</p>
              </div>
            </div>
            <motion.div key={state?.formCode} initial={{ scale: 0.97 }} animate={{ scale: 1 }}
              className={clsx('rounded-xl p-3', status === 'GOOD' ? 'bg-ok-soft' : status === 'NEEDS_ADJUSTMENT' ? 'bg-warn-soft' : 'bg-surface-2')}>
              <p className="text-xs font-semibold text-muted">{tw.status}</p>
              <p className="flex items-center gap-1.5 text-lg font-bold" style={{ color: STATUS_COLOR[status] }}>
                <StatusIcon className="size-5" aria-hidden /> {tw.statusText[status]}
              </p>
              {state && status !== 'GOOD' && <p className="mt-0.5 text-sm">{state.formTip}</p>}
            </motion.div>
            {state?.reference && (
              <div className="space-y-2.5">
                <p className="text-sm font-bold">{tw.compare}</p>
                <Compare label={tw.knee} yours={state.joints?.knee ?? null} target={state.reference.target.knee} main={state.reference.main === 'knee'} />
                <Compare label={tw.hip} yours={state.joints?.hip ?? null} target={state.reference.target.hip} main={state.reference.main === 'hip'} />
                <Compare label={tw.shoulder} yours={state.joints?.shoulder ?? null} target={state.reference.target.shoulder} main={state.reference.main === 'shoulder'} />
                <p className="text-xs text-muted"><span className="font-semibold text-brand">■</span> {tw.measured}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </Card>
  )
}
