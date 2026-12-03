import { useEffect, useRef, useState } from 'react'
import clsx from 'clsx'
import { Camera, CheckCircle2, Dumbbell, Flag, Play, ShieldCheck, Square, Wand2 } from 'lucide-react'
import { usePreferences } from '../context/Preferences'
import { api, ApiError, type Exercise, type RehabHistory, type RepState } from '../lib/api'
import { drawSkeleton, encodePoints, loadPoseModel, pickPoints, simulatedPoints, type Point } from '../lib/pose'
import { speak } from '../lib/speech'
import { Badge, Button, Card, ErrorNote, PageHeader, SafetyNote, Skeleton } from '../components/ui'
import { DigitalTwin } from '../components/DigitalTwin'

type Mode = 'camera' | 'simulated'
const SEND_EVERY_MS = 100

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
    const from = exercise.increases ? exercise.defaultRest - 25 : Math.min(178, exercise.defaultRest + 15)
    const to = exercise.increases ? Math.min(179, targetAngle + 8) : targetAngle - 8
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

  return (
    <div className="space-y-6">
      <PageHeader back="/mind-motion" icon={<Dumbbell className="size-6" />} title="RehabVision" subtitle={t('rvIntro')} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* stage */}
        <div className="space-y-4">
          <Card className="overflow-hidden">
            <div className="relative aspect-[4/3] bg-slate-900">
              <video ref={videoRef} playsInline muted className={clsx('absolute inset-0 size-full -scale-x-100 object-cover', mode !== 'camera' && 'hidden')} />
              <canvas ref={canvasRef} className={clsx('absolute inset-0 size-full object-cover', mode === 'camera' && '-scale-x-100')} />

              {!running && !loading && (
                <div className="absolute inset-0 grid place-items-center p-6 text-center text-white/80">
                  <div>
                    {mode === 'camera' ? <Camera className="mx-auto mb-3 size-10" aria-hidden /> : <Wand2 className="mx-auto mb-3 size-10" aria-hidden />}
                    <p className="mx-auto max-w-sm">{exercise?.howTo}</p>
                  </div>
                </div>
              )}
              {loading && <div className="absolute inset-0 grid place-items-center text-white">{t('rvLoadingModel')}</div>}

              {mode === 'simulated' && running && (
                <Badge tone="warn" className="absolute left-3 top-3">{t('rvSimulated')}</Badge>
              )}

              {state && (
                <div className="absolute right-3 top-3 rounded-2xl bg-black/60 px-4 py-2 text-right text-white backdrop-blur">
                  <div className="text-4xl font-bold tabular-nums leading-none">
                    {state.reps}<span className="text-xl text-white/70"> / {state.targetReps}</span>
                  </div>
                  <div className="text-xs uppercase tracking-wide text-white/70">{t('rvReps')}</div>
                </div>
              )}

              {state && (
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

          <DigitalTwin state={state} pointsRef={latestPoints} aspect={aspectUsed} mirror={mode === 'camera'} running={running} />

          {error && <ErrorNote message={error} />}
          {notice && (
            <div className="flex items-center gap-2 rounded-xl bg-ok-soft p-4 font-semibold text-ok">
              <CheckCircle2 className="size-5" aria-hidden /> {notice}
            </div>
          )}
          <p className="flex items-start gap-2 text-sm text-muted">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden /> {t('rvPrivacy')}
          </p>
        </div>

        {/* controls */}
        <div className="space-y-4">
          <Card className="space-y-4 p-5">
            <h2 className="font-bold">{t('rvChoose')}</h2>
            {exercises.length === 0 ? <Skeleton className="h-32" /> : (
              <div className="space-y-2">
                {exercises.map((ex) => (
                  <button
                    key={ex.key}
                    disabled={running}
                    onClick={() => setSelected(ex.key)}
                    className={clsx('w-full rounded-xl border p-3 text-left transition-colors disabled:opacity-60',
                      selected === ex.key ? 'border-brand bg-brand-soft' : 'border-line hover:bg-surface-2')}
                  >
                    <span className="font-semibold">{ex.name}</span>
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-1 rounded-xl bg-surface-2 p-1" role="radiogroup">
              {(['camera', 'simulated'] as const).map((m) => (
                <button
                  key={m}
                  role="radio"
                  aria-checked={mode === m}
                  disabled={running}
                  onClick={() => setMode(m)}
                  className={clsx('flex min-h-10 items-center justify-center gap-1.5 rounded-lg text-sm font-semibold',
                    mode === m ? 'bg-surface text-brand shadow-sm' : 'text-muted')}
                >
                  {m === 'camera' ? <Camera className="size-4" aria-hidden /> : <Wand2 className="size-4" aria-hidden />}
                  {m === 'camera' ? t('rvCamera') : t('rvSimulated')}
                </button>
              ))}
            </div>
            {mode === 'simulated' && <p className="text-sm text-warn">{t('rvSimulatedNote')}</p>}

            <label className="block">
              <span className="flex justify-between text-sm font-semibold">{t('rvTargetReps')} <b className="tabular-nums">{targetReps}</b></span>
              <input type="range" min={1} max={30} value={targetReps} disabled={running}
                onChange={(e) => setTargetReps(Number(e.target.value))} className="w-full accent-[var(--brand)]" />
            </label>
            {exercise && targetAngle != null && (
              <label className="block">
                <span className="flex justify-between text-sm font-semibold">
                  {t('rvTargetAngle')} ({exercise.joint}) <b className="tabular-nums">{targetAngle}°</b>
                </span>
                <input type="range" min={exercise.minTarget} max={exercise.maxTarget} step={5} value={targetAngle} disabled={running}
                  onChange={(e) => setTargetAngle(Number(e.target.value))} className="w-full accent-[var(--brand)]" />
                <span className="text-xs text-muted">{t('rvTargetAngleHelp')}</span>
              </label>
            )}

            {running ? (
              <Button variant="danger" size="lg" className="w-full" icon={<Square className="size-5" />} onClick={finish}>{t('rvFinish')}</Button>
            ) : (
              <Button size="lg" className="w-full" icon={<Play className="size-5" />} onClick={start} loading={loading} disabled={!exercise}>
                {t('rvStart')}
              </Button>
            )}
          </Card>

          <Card className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-bold">{t('rvHistory')}</h2>
              {history && <Badge tone="brand">{history.thisWeek} / {history.weeklyGoal} {t('rvThisWeek')}</Badge>}
            </div>
            {!history ? <Skeleton className="h-20" /> : history.sessions.length === 0 ? (
              <p className="text-sm text-muted">{t('rvNoSessions')}</p>
            ) : (
              <ul className="divide-y divide-line">
                {history.sessions.slice(0, 6).map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                    <div>
                      <p className="font-semibold">{s.exerciseName}</p>
                      <p className="text-muted">{new Date(s.startedAt).toLocaleDateString([], { day: 'numeric', month: 'short' })}
                        {s.source === 'SIMULATED' && ` · ${t('rvSimulated')}`}
                        {s.goodFormPercent != null && ` · ✓ ${s.goodFormPercent}%`}</p>
                    </div>
                    <span className="font-bold tabular-nums">{s.reps}/{s.targetReps}</span>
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
