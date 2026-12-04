import { useEffect, useRef, useState } from 'react'
import clsx from 'clsx'
import { Armchair, Camera, Check, CheckCircle2, Dumbbell, Flag, Minus, Play, Plus, ScanFace, ShieldCheck, SlidersHorizontal, Square, User, Wand2 } from 'lucide-react'
import { usePreferences } from '../context/Preferences'
import { api, ApiError, type Exercise, type Lang, type RehabHistory, type RepState } from '../lib/api'
import { BONES, drawSkeleton, encodePoints, loadPoseModel, pickPoints, simulatedPoints, type Point } from '../lib/pose'
import { speak } from '../lib/speech'
import { Badge, Button, Card, ErrorNote, PageHeader, SafetyNote, Skeleton } from '../components/ui'
import { DigitalTwin } from '../components/DigitalTwin'

type Mode = 'camera' | 'simulated'
const SEND_EVERY_MS = 100

type Filter = 'ALL' | 'SEATED' | 'STANDING'
const RV: Record<Lang, {
  all: string; sitting: string; standing: string; either: string; front: string; side: string
  adjust: string; easier: string; harder: string; exercises: string
}> = {
  en: { all: 'All', sitting: 'Sitting', standing: 'Standing', either: 'Sit or stand', front: 'Face the camera', side: 'Side-on to camera',
    adjust: 'Adjust how far to move', easier: 'Easier', harder: 'Harder', exercises: 'exercises' },
  ms: { all: 'Semua', sitting: 'Duduk', standing: 'Berdiri', either: 'Duduk atau berdiri', front: 'Menghadap kamera', side: 'Sisi ke kamera',
    adjust: 'Laraskan sejauh mana bergerak', easier: 'Lebih mudah', harder: 'Lebih sukar', exercises: 'senaman' },
  zh: { all: '全部', sitting: '坐着做', standing: '站着做', either: '坐站都可以', front: '面对镜头', side: '侧身对镜头',
    adjust: '调整动作幅度', easier: '轻松一点', harder: '难一点', exercises: '个运动' },
  ta: { all: 'அனைத்தும்', sitting: 'உட்கார்ந்து', standing: 'நின்று', either: 'உட்கார்ந்தோ நின்றோ', front: 'கேமராவை நோக்கி', side: 'கேமராவுக்குப் பக்கவாட்டில்',
    adjust: 'எவ்வளவு அசைய வேண்டும் என மாற்றுங்கள்', easier: 'எளிதாக', harder: 'கடினமாக', exercises: 'பயிற்சிகள்' },
}

/** How far past the rest and target positions the practice figure moves, so every simulated rep is reachable. */
function simRange(ex: Exercise, target: number) {
  const span = Math.abs(target - ex.defaultRest)
  const pad = Math.min(15, Math.max(3, span * 0.5))
  const over = Math.min(8, Math.max(2, span * 0.3))
  return ex.increases
    ? { from: ex.defaultRest - pad, to: Math.min(179, target + over) }
    : { from: Math.min(178, ex.defaultRest + pad), to: target - over }
}

const SEAT_Y: Record<string, number> = { SIT_TO_STAND: 360, SEATED_KNEE: 305, SEATED_MARCH: 305 }

/** A small moving picture of the exercise, drawn from the same stick figure the practice mode uses. */
function ExerciseFigure({ ex, animate, className, light }: { ex: Exercise; animate: boolean; className?: string; light?: boolean }) {
  const [time, setTime] = useState(2)
  useEffect(() => {
    if (!animate) { setTime(2); return }
    let raf = 0
    const t0 = performance.now()
    const step = (now: number) => { setTime((now - t0) / 1000); raf = requestAnimationFrame(step) }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [animate])
  const { from, to } = simRange(ex, ex.defaultTarget)
  const p = simulatedPoints(ex.key, time, from, to).map((q) => ({ x: q.x * 640, y: q.y * 480 }))
  const mid = { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 }
  const hip = { x: (p[4].x + p[5].x) / 2, y: (p[4].y + p[5].y) / 2 }
  const len = Math.hypot(mid.x - hip.x, mid.y - hip.y) || 1
  const head = { x: mid.x + ((mid.x - hip.x) / len) * 42, y: mid.y + ((mid.y - hip.y) / len) * 42 }
  const seat = SEAT_Y[ex.key]
  const ink = light ? '#ffffff' : 'var(--brand)'
  return (
    <svg viewBox="140 20 360 460" className={className} aria-hidden>
      <line x1="170" y1="470" x2="470" y2="470" stroke={light ? 'rgba(255,255,255,.25)' : 'var(--line)'} strokeWidth="6" strokeLinecap="round" />
      {seat && (
        <g stroke={light ? 'rgba(255,255,255,.35)' : 'var(--muted)'} strokeOpacity={light ? 1 : 0.45} strokeWidth="9" strokeLinecap="round" fill="none">
          <path d={`M210 ${seat - 140} L210 470 M210 ${seat + 8} L320 ${seat + 8} L320 470`} />
        </g>
      )}
      <g stroke={ink} strokeWidth="15" strokeLinecap="round" strokeLinejoin="round">
        {BONES.map(([a, b]) => <line key={`${a}-${b}`} x1={p[a].x} y1={p[a].y} x2={p[b].x} y2={p[b].y} />)}
      </g>
      <circle cx={head.x} cy={head.y} r="27" fill={ink} />
    </svg>
  )
}

function ExerciseCard({ ex, selected, disabled, onPick, lang }: { ex: Exercise; selected: boolean; disabled: boolean; onPick: () => void; lang: Lang }) {
  const x = RV[lang]
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onPick}
      aria-pressed={selected}
      className={clsx('group relative flex w-[42%] shrink-0 snap-start flex-col rounded-2xl border-2 p-2.5 sm:w-auto text-left transition-all disabled:opacity-60 sm:p-3',
        selected ? 'border-brand bg-brand-soft shadow-card' : 'border-line/80 bg-surface hover:-translate-y-0.5 hover:border-brand/50')}
    >
      {selected && <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-brand text-white"><Check className="size-4" aria-hidden /></span>}
      <div className={clsx('mb-2 grid aspect-[5/4] place-items-center rounded-xl', selected ? 'bg-surface/70' : 'bg-surface-2')}>
        <ExerciseFigure ex={ex} animate={selected} className="h-full max-h-28 w-full" />
      </div>
      <span className="font-bold leading-tight">{ex.name}</span>
      <span className="mt-0.5 line-clamp-2 text-xs text-muted sm:text-sm">{ex.benefit}</span>
      <span className="mt-auto flex items-center gap-1 pt-2 text-xs font-semibold text-muted">
        {ex.position === 'STANDING' ? <User className="size-3.5" aria-hidden /> : <Armchair className="size-3.5" aria-hidden />}
        {ex.position === 'SEATED' ? x.sitting : ex.position === 'STANDING' ? x.standing : x.either}
      </span>
    </button>
  )
}

export default function RehabVision() {
  const { t, prefs } = usePreferences()
  const lang = prefs.language
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [selected, setSelected] = useState('SIT_TO_STAND')
  const [targetReps, setTargetReps] = useState(10)
  const [targetAngle, setTargetAngle] = useState<number | null>(null)
  const [mode, setMode] = useState<Mode>('camera')
  const [running, setRunning] = useState(false)
  const [loading, setLoading] = useState(false)
  const [state, setState] = useState<RepState | null>(null)
  const [history, setHistory] = useState<RehabHistory | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [filter, setFilter] = useState<Filter>('ALL')
  const x = RV[lang]

  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const loop = useRef({ raf: 0, stream: null as MediaStream | null, sending: false, lastSent: 0, start: 0, active: false })
  const lastReps = useRef(0)
  const latestPoints = useRef<Point[] | null>(null)
  const [aspectUsed, setAspectUsed] = useState(4 / 3)

  const exercise = exercises.find((e) => e.key === selected)

  useEffect(() => {
    api.exercises(lang).then(setExercises).catch((e) => setError(e.message))
    api.rehabSessions(lang).then(setHistory).catch(() => {})
  }, [lang])

  useEffect(() => {
    if (exercise) setTargetAngle(exercise.defaultTarget)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, exercises.length])

  useEffect(() => () => stopLoop(), [])

  // speak each new repetition in Voice Mode
  useEffect(() => {
    if (!state) return
    if (state.reps > lastReps.current && prefs.voiceMode) speak(state.goalReached ? state.feedback : String(state.reps), lang)
    lastReps.current = state.reps
  }, [state, prefs.voiceMode, lang])

  function stopLoop() {
    const l = loop.current
    l.active = false
    cancelAnimationFrame(l.raf)
    l.stream?.getTracks().forEach((tr) => tr.stop())
    l.stream = null
  }

  async function start() {
    if (!exercise || targetAngle == null) return
    setError(null)
    setNotice(null)
    setState(null)
    lastReps.current = 0
    const canvas = canvasRef.current!
    canvas.width = 640
    canvas.height = 480
    let aspect = 4 / 3
    let landmarker: Awaited<ReturnType<typeof loadPoseModel>> | null = null

    if (mode === 'camera') {
      setLoading(true)
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 480 }, audio: false })
        loop.current.stream = stream
        const video = videoRef.current!
        video.srcObject = stream
        await video.play()
        aspect = video.videoWidth / video.videoHeight || aspect
        canvas.width = video.videoWidth || 640
        canvas.height = video.videoHeight || 480
        landmarker = await loadPoseModel()
      } catch (e) {
        stopLoop()
        setLoading(false)
        setError(e instanceof Error && e.name === 'NotAllowedError' ? t('rvCameraError') : `${t('rvCameraError')} (${e instanceof Error ? e.message : e})`)
        return
      }
      setLoading(false)
    }

    try {
      setState(await api.startRehab({ exercise: selected, targetReps, targetAngle, aspect, simulated: mode === 'simulated', lang }))
    } catch (e) {
      stopLoop()
      setError(e instanceof ApiError ? e.message : String(e))
      return
    }

    setAspectUsed(aspect)
    // the simulated figure moves a little past the rest and target positions so every rep is reachable
    const { from, to } = simRange(exercise, targetAngle)
    const l = loop.current
    l.active = true
    l.start = performance.now()
    l.lastSent = 0
    setRunning(true)

    const ctx = canvas.getContext('2d')!
    const brand = getComputedStyle(document.documentElement).getPropertyValue('--brand').trim() || '#0d9488'

    const tick = (now: number) => {
      if (!l.active) return
      let points: Point[]
      if (landmarker && videoRef.current) {
        const result = landmarker.detectForVideo(videoRef.current, now)
        points = result.landmarks[0] ? pickPoints(result.landmarks[0]) : pickPoints([])
        ctx.clearRect(0, 0, canvas.width, canvas.height)
      } else {
        points = simulatedPoints(selected, (now - l.start) / 1000, from, to)
        ctx.fillStyle = '#0f172a'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.fillStyle = '#334155'
        ctx.fillRect(0, canvas.height * 0.975, canvas.width, canvas.height * 0.025)
      }
      drawSkeleton(ctx, points, brand, false)
      latestPoints.current = points

      if (!l.sending && now - l.lastSent >= SEND_EVERY_MS) {
        l.sending = true
        l.lastSent = now
        api.rehabFrame(encodePoints(points), now - l.start, lang)
          .then((s) => { if (l.active) setState(s) })
          .catch((e) => { setError(e instanceof ApiError ? e.message : String(e)); finish() })
          .finally(() => { l.sending = false })
      }
      l.raf = requestAnimationFrame(tick)
    }
    l.raf = requestAnimationFrame(tick)
  }

  async function finish() {
    if (!loop.current.active && !running) return
    stopLoop()
    setRunning(false)
    try {
      const saved = await api.finishRehab(lang)
      setNotice(saved ? `${t('rvSaved')} ${saved.exerciseName}: ${saved.reps} ${t('rvReps')}` : t('rvNothingSaved'))
      setHistory(await api.rehabSessions(lang))
    } catch (e) {
      setError(e instanceof ApiError ? e.message : String(e))
    }
  }

  const progressPct = Math.round((state?.progress ?? 0) * 100)
  const shown = exercises.filter((e) => filter === 'ALL' || e.position === filter || e.position === 'EITHER')
  const weekPct = history ? Math.min(100, Math.round((100 * history.thisWeek) / Math.max(1, history.weeklyGoal))) : 0

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader back="/mind-motion" icon={<Dumbbell className="size-6" />} title="RehabVision" subtitle={t('rvIntro')} />

      {/* 1. pick an exercise */}
      <Card className="p-3 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">{t('rvChoose')} {exercises.length > 0 && <span className="text-sm font-semibold text-muted">· {exercises.length} {x.exercises}</span>}</h2>
          <div className="flex gap-1 rounded-xl bg-surface-2 p-1" role="radiogroup" aria-label={t('rvChoose')}>
            {(['ALL', 'SEATED', 'STANDING'] as const).map((f) => (
              <button key={f} type="button" role="radio" aria-checked={filter === f} onClick={() => setFilter(f)}
                className={clsx('flex min-h-9 items-center gap-1 rounded-lg px-3 text-sm font-semibold', filter === f ? 'bg-surface text-brand shadow-sm' : 'text-muted')}>
                {f === 'SEATED' && <Armchair className="size-4" aria-hidden />}
                {f === 'STANDING' && <User className="size-4" aria-hidden />}
                {f === 'ALL' ? x.all : f === 'SEATED' ? x.sitting : x.standing}
              </button>
            ))}
          </div>
        </div>
        {exercises.length === 0 ? <Skeleton className="h-40" /> : (
          <div className="no-scrollbar -mx-3 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-3 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-3 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-5">
            {shown.map((ex) => (
              <ExerciseCard key={ex.key} ex={ex} lang={lang} selected={selected === ex.key} disabled={running} onPick={() => setSelected(ex.key)} />
            ))}
          </div>
        )}
      </Card>

      <div className="grid gap-5 sm:gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* 2. the practice stage */}
        <div className="space-y-4">
          <Card className="overflow-hidden">
            <div className="relative aspect-[4/3] bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950">
              <video ref={videoRef} playsInline muted className={clsx('absolute inset-0 size-full -scale-x-100 object-cover', mode !== 'camera' && 'hidden')} />
              <canvas ref={canvasRef} className={clsx('absolute inset-0 size-full object-cover', mode === 'camera' && '-scale-x-100', !running && 'invisible')} />

              {!running && !loading && exercise && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center text-white sm:p-8">
                  <ExerciseFigure ex={exercise} animate light className="h-[45%] w-auto drop-shadow-[0_8px_24px_rgba(45,212,191,.35)]" />
                  <h3 className="text-xl font-bold sm:text-2xl">{exercise.name}</h3>
                  <p className="max-w-md text-sm text-white/80 sm:text-base">{exercise.howTo}</p>
                  <div className="flex flex-wrap justify-center gap-2 text-xs font-semibold">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1">
                      {exercise.position === 'STANDING' ? <User className="size-3.5" aria-hidden /> : <Armchair className="size-3.5" aria-hidden />}
                      {exercise.position === 'SEATED' ? x.sitting : exercise.position === 'STANDING' ? x.standing : x.either}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1">
                      <ScanFace className="size-3.5" aria-hidden /> {exercise.view === 'FRONT' ? x.front : x.side}
                    </span>
                  </div>
                </div>
              )}
              {loading && <div className="absolute inset-0 grid place-items-center text-white">{t('rvLoadingModel')}</div>}

              {mode === 'simulated' && running && (
                <Badge tone="warn" className="absolute left-3 top-3">{t('rvSimulated')}</Badge>
              )}

              {state && running && (
                <div className="absolute right-3 top-3 rounded-2xl bg-black/60 px-4 py-2 text-right text-white backdrop-blur">
                  <div className="text-4xl font-bold tabular-nums leading-none">
                    {state.reps}<span className="text-xl text-white/70"> / {state.targetReps}</span>
                  </div>
                  <div className="text-xs uppercase tracking-wide text-white/70">{t('rvReps')}</div>
                </div>
              )}

              {state && running && (
                <div className="absolute inset-x-3 bottom-3 space-y-2">
                  <div
                    role="status"
                    aria-live="polite"
                    className={clsx('rounded-xl px-4 py-2.5 text-lg font-semibold backdrop-blur',
                      state.feedbackCode === 'NOT_VISIBLE' ? 'bg-warn/90 text-white'
                        : state.feedbackCode === 'GOAL_REACHED' || state.feedbackCode === 'GOOD_REP' ? 'bg-ok/90 text-white'
                          : 'bg-black/60 text-white')}
                  >
                    {state.feedback}
                  </div>
                  <div className="flex items-center gap-3 rounded-xl bg-black/60 px-3 py-2 text-sm text-white backdrop-blur">
                    <span className="w-24 shrink-0">{exercise?.joint} {t('rvAngle')}: <b className="tabular-nums">{state.angle ?? '–'}°</b></span>
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/20" aria-hidden>
                      <div className="h-full rounded-full bg-brand transition-[width] duration-150" style={{ width: `${progressPct}%` }} />
                    </div>
                    <Flag className="size-4" aria-hidden />
                  </div>
                </div>
              )}
            </div>
          </Card>

          {error && <ErrorNote message={error} />}
          {notice && (
            <div className="flex items-center gap-2 rounded-xl bg-ok-soft p-4 font-semibold text-ok">
              <CheckCircle2 className="size-5" aria-hidden /> {notice}
            </div>
          )}

          {/* on phones the twin shows only during practice, so Start sits right under the picture */}
          <div className={clsx(!running && !state && 'hidden lg:block')}>
            <DigitalTwin state={state} pointsRef={latestPoints} aspect={aspectUsed} mirror={mode === 'camera'} running={running} />
          </div>

          <p className="flex items-start gap-2 text-sm text-muted">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden /> {t('rvPrivacy')}
          </p>
        </div>

        {/* 3. simple controls */}
        <div className="space-y-4">
          <Card className="space-y-4 p-4 sm:p-5">
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-surface-2 p-1" role="radiogroup">
              {(['camera', 'simulated'] as const).map((m) => (
                <button
                  key={m}
                  role="radio"
                  aria-checked={mode === m}
                  disabled={running}
                  onClick={() => setMode(m)}
                  className={clsx('flex min-h-11 items-center justify-center gap-1.5 rounded-lg text-sm font-semibold',
                    mode === m ? 'bg-surface text-brand shadow-sm' : 'text-muted')}
                >
                  {m === 'camera' ? <Camera className="size-4" aria-hidden /> : <Wand2 className="size-4" aria-hidden />}
                  {m === 'camera' ? t('rvCamera') : t('rvSimulated')}
                </button>
              ))}
            </div>
            {mode === 'simulated' && <p className="text-sm text-warn">{t('rvSimulatedNote')}</p>}

            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold">{t('rvTargetReps')}</span>
              <div className="flex items-center gap-2">
                <button type="button" aria-label="-1" disabled={running || targetReps <= 1} onClick={() => setTargetReps((n) => Math.max(1, n - 1))}
                  className="grid size-11 place-items-center rounded-full border border-line bg-surface-2 disabled:opacity-40"><Minus className="size-5" aria-hidden /></button>
                <span className="w-10 text-center text-2xl font-bold tabular-nums" aria-live="polite">{targetReps}</span>
                <button type="button" aria-label="+1" disabled={running || targetReps >= 30} onClick={() => setTargetReps((n) => Math.min(30, n + 1))}
                  className="grid size-11 place-items-center rounded-full border border-line bg-surface-2 disabled:opacity-40"><Plus className="size-5" aria-hidden /></button>
              </div>
            </div>

            {exercise && targetAngle != null && (
              <details className="group rounded-xl border border-line/80 p-3">
                <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-muted">
                  <SlidersHorizontal className="size-4" aria-hidden /> {x.adjust}
                  <b className="ml-auto tabular-nums text-ink">{targetAngle}°</b>
                </summary>
                <input type="range" min={exercise.minTarget} max={exercise.maxTarget} step={exercise.maxTarget - exercise.minTarget > 30 ? 5 : 1}
                  value={targetAngle} disabled={running} aria-label={`${t('rvTargetAngle')} (${exercise.joint})`}
                  onChange={(e) => setTargetAngle(Number(e.target.value))} className="mt-3 w-full accent-[var(--brand)]" />
                <div className="flex justify-between text-xs text-muted">
                  <span>{exercise.increases ? x.easier : x.harder}</span>
                  <span>{exercise.increases ? x.harder : x.easier}</span>
                </div>
                <p className="mt-1 text-xs text-muted">{t('rvTargetAngleHelp')}</p>
              </details>
            )}

            {running ? (
              <Button variant="danger" size="lg" className="w-full" icon={<Square className="size-5" />} onClick={finish}>{t('rvFinish')}</Button>
            ) : (
              <Button size="lg" className="w-full" icon={<Play className="size-5" />} onClick={start} loading={loading} disabled={!exercise}>
                {t('rvStart')}{exercise ? ` · ${exercise.name}` : ''}
              </Button>
            )}
          </Card>

          <Card className="p-4 sm:p-5">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-bold">{t('rvHistory')}</h2>
              {history && <span className="text-sm font-semibold text-brand">{history.thisWeek} / {history.weeklyGoal} {t('rvThisWeek')}</span>}
            </div>
            {history && (
              <div className="mb-3 h-2.5 overflow-hidden rounded-full bg-surface-2" aria-hidden>
                <div className="h-full rounded-full bg-gradient-to-r from-brand to-accent" style={{ width: `${weekPct}%` }} />
              </div>
            )}
            {!history ? <Skeleton className="h-20" /> : history.sessions.length === 0 ? (
              <p className="text-sm text-muted">{t('rvNoSessions')}</p>
            ) : (
              <ul className="divide-y divide-line">
                {history.sessions.slice(0, 5).map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{s.exerciseName}</p>
                      <p className="text-muted">{new Date(s.startedAt).toLocaleDateString([], { day: 'numeric', month: 'short' })}
                        {s.source === 'SIMULATED' && ` · ${t('rvSimulated')}`}
                        {s.goodFormPercent != null && ` · ✓ ${s.goodFormPercent}%`}</p>
                    </div>
                    <span className={clsx('shrink-0 rounded-full px-2.5 py-0.5 font-bold tabular-nums',
                      s.reps >= s.targetReps ? 'bg-ok-soft text-ok' : 'bg-surface-2')}>{s.reps}/{s.targetReps}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <SafetyNote>{t('rvSafety')}</SafetyNote>
        </div>
      </div>
    </div>
  )
}
