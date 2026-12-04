// Camera input for RehabVision. MediaPipe Pose runs in the browser and finds body points in each video frame;
// only 10 of those points are sent to the Java backend, which measures the angles and counts repetitions.
import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision'

export interface Point { x: number; y: number; visibility?: number }

/** MediaPipe landmark numbers, in the order Java expects (Pose.java): shoulders, elbows, hips, knees, ankles. */
export const POINT_IDS = [11, 12, 13, 14, 23, 24, 25, 26, 27, 28] as const
/** Lines to draw between the 10 points (indexes into POINT_IDS). */
export const BONES: [number, number][] = [[0, 1], [0, 2], [1, 3], [0, 4], [1, 5], [4, 5], [4, 6], [5, 7], [6, 8], [7, 9]]

const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'

let loading: Promise<PoseLandmarker> | null = null

export function loadPoseModel(): Promise<PoseLandmarker> {
  if (!loading) {
    loading = (async () => {
      const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm')
      return PoseLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: MODEL_URL, delegate: 'GPU' },
        runningMode: 'VIDEO',
        numPoses: 1,
      })
    })()
    loading.catch(() => { loading = null })
  }
  return loading
}

/** The 10 points as "x,y,visibility;..." (0..1 of the picture). */
export function encodePoints(points: Point[]): string {
  return points.map((p) => `${p.x.toFixed(4)},${p.y.toFixed(4)},${(p.visibility ?? 0).toFixed(2)}`).join(';')
}

export function pickPoints(landmarks: Point[]): Point[] {
  return POINT_IDS.map((i) => landmarks[i] ?? { x: 0, y: 0, visibility: 0 })
}

// ---------------------------------------------------------------- simulated demo (no camera)

const W = 640
const H = 480
const pt = (x: number, y: number): Point => ({ x: x / W, y: y / H, visibility: 0.95 })

/**
 * A stick figure doing the exercise, used when there is no camera. The angle goes smoothly between
 * `from` and `to`; Java measures and counts it exactly as it would a real person.
 */
export function simulatedPoints(exercise: string, seconds: number, from: number, to: number): Point[] {
  const wave = 0.5 - 0.5 * Math.cos((2 * Math.PI * seconds) / 4)
  const a = from + (to - from) * wave
  const rad = (d: number) => (d * Math.PI) / 180

  if (exercise === 'SIDE_STRETCH') {
    // facing the camera: hips stay put, the upper body tilts sideways by `a` degrees
    const mid = { x: 320, y: 300 }, r = rad(a), len = 140
    const sc = { x: mid.x + len * Math.sin(r), y: mid.y - len * Math.cos(r) }
    const ox = 45 * Math.cos(r), oy = 45 * Math.sin(r)
    const ls = { x: sc.x - ox, y: sc.y - oy }, rs = { x: sc.x + ox, y: sc.y + oy }
    return [pt(ls.x, ls.y), pt(rs.x, rs.y), pt(ls.x - 15, ls.y + 80), pt(rs.x + 15, rs.y + 80), pt(290, 300), pt(350, 300),
      pt(290, 385), pt(350, 385), pt(290, 465), pt(350, 465)]
  }
  if (exercise === 'SIDE_LEG_RAISE') {
    // facing the camera: the left leg swings out to the side; `a` is the angle between the hip line and the thigh
    const out = rad(a - 90)
    const lk = { x: 290 - 85 * Math.sin(out), y: 300 + 85 * Math.cos(out) }
    const la = { x: lk.x - 80 * Math.sin(out), y: lk.y + 80 * Math.cos(out) }
    return [pt(275, 160), pt(365, 160), pt(262, 240), pt(378, 240), pt(290, 300), pt(350, 300),
      pt(lk.x, lk.y), pt(350, 385), pt(la.x, la.y), pt(350, 465)]
  }
  if (exercise === 'SEATED_KNEE') {
    // side-on, sitting: thigh flat on the chair, the shin swings from hanging down (90°) to straight out (180°)
    const r = rad(a)
    const hip = { x: 290, y: 300 }, knee = { x: 395, y: 300 }
    const ankle = { x: knee.x - 110 * Math.cos(r), y: knee.y + 110 * Math.sin(r) }
    return [pt(290, 150), pt(290, 150), pt(300, 225), pt(300, 225), pt(hip.x, hip.y), pt(hip.x, hip.y),
      pt(knee.x, knee.y), pt(knee.x, knee.y), pt(ankle.x, ankle.y), pt(knee.x, 410)]
  }
  if (exercise === 'SEATED_MARCH') {
    // side-on, sitting: one thigh lifts from flat (about 90° at the hip) towards the chest
    const r = rad(a)
    const hip = { x: 290, y: 300 }
    const knee = { x: hip.x + 105 * Math.sin(r), y: hip.y - 105 * Math.cos(r) }
    return [pt(290, 150), pt(290, 150), pt(300, 225), pt(300, 225), pt(hip.x, hip.y), pt(hip.x, hip.y),
      pt(knee.x, knee.y), pt(395, 300), pt(knee.x, knee.y + 110), pt(395, 410)]
  }
  if (exercise === 'HAMSTRING_CURL') {
    // side-on, standing (facing right): one heel lifts up behind as the knee bends
    const r = rad(180 - a)
    const knee = { x: 320, y: 375 }
    const ankle = { x: knee.x - 90 * Math.sin(r), y: knee.y + 90 * Math.cos(r) }
    return [pt(320, 130), pt(320, 130), pt(330, 215), pt(330, 215), pt(320, 280), pt(320, 280),
      pt(knee.x, knee.y), pt(320, 375), pt(ankle.x, ankle.y), pt(320, 465)]
  }
  if (exercise === 'ARM_RAISE' || exercise === 'SIDE_ARM_RAISE') {
    const ls = { x: 270, y: 170 }, rs = { x: 370, y: 170 }
    const r = rad(a)
    const le = pt(ls.x - 90 * Math.sin(r), ls.y + 90 * Math.cos(r))
    const re = pt(rs.x + 90 * Math.sin(r), rs.y + 90 * Math.cos(r))
    return [pt(ls.x, ls.y), pt(rs.x, rs.y), le, re, pt(285, 310), pt(355, 310), pt(285, 390), pt(355, 390), pt(285, 465), pt(355, 465)]
  }
  if (exercise === 'SQUAT') {
    // every third repetition the simulated person leans too far forward, so the form check has something to flag
    const leaning = Math.floor(seconds / 4) % 3 === 2
    return figureFromAngles(a, leaning ? a - 50 : a - 5, 70)
  }
  if (exercise === 'KNEE_LIFT') {
    const hip = { x: 320, y: 280 }
    const g = rad(180 - a)
    const knee = { x: hip.x + 100 * Math.sin(g), y: hip.y + 100 * Math.cos(g) }
    const sh = pt(320, 130)
    return [sh, sh, pt(320, 215), pt(320, 215), pt(hip.x, hip.y), pt(hip.x, hip.y),
      pt(knee.x, knee.y), pt(320, 375), pt(knee.x, knee.y + 90), pt(320, 465)]
  }
  // SIT_TO_STAND: shin stays upright, thigh turns from flat (sitting, 90°) to upright (standing, 180°)
  const phi = rad(a - 90)
  const ankle = { x: 380, y: 465 }
  const knee = { x: ankle.x, y: ankle.y - 110 }
  const hip = { x: knee.x - 110 * Math.cos(phi), y: knee.y - 110 * Math.sin(phi) }
  const sh = { x: hip.x + 10, y: hip.y - 150 }
  return [pt(sh.x, sh.y), pt(sh.x, sh.y), pt(sh.x + 10, sh.y + 75), pt(sh.x + 10, sh.y + 75), pt(hip.x, hip.y),
    pt(hip.x, hip.y), pt(knee.x, knee.y), pt(knee.x, knee.y), pt(ankle.x, ankle.y), pt(ankle.x, ankle.y)]
}

/**
 * A side-on body (facing right) with the given knee, hip and shoulder angles, as the 10 points (0..1 of a 640x480
 * picture). Used for the simulated squat and for the "target movement" figure of the digital twin.
 * The shin tilts forward a little as the knee bends, like a real squat.
 */
export function figureFromAngles(knee: number, hip: number, shoulder: number): Point[] {
  const step = (from: { x: number; y: number }, thetaDeg: number, len: number) => {
    const r = (thetaDeg * Math.PI) / 180
    return { x: from.x + len * Math.sin(r), y: from.y - len * Math.cos(r) }
  }
  const ts = (180 - knee) * 0.4
  const tt = ts - (180 - knee)
  const tk = tt + (180 - hip)
  const ankle = { x: 380, y: 465 }
  const k = step(ankle, ts, 110)
  const h = step(k, tt, 110)
  const sh = step(h, tk, 150)
  const el = step(sh, tk + 180 - shoulder, 75)
  return [pt(sh.x, sh.y), pt(sh.x, sh.y), pt(el.x, el.y), pt(el.x, el.y), pt(h.x, h.y), pt(h.x, h.y),
    pt(k.x, k.y), pt(k.x, k.y), pt(ankle.x, ankle.y), pt(ankle.x, ankle.y)]
}

export function drawSkeleton(ctx: CanvasRenderingContext2D, points: Point[], color: string, mirror: boolean) {
  const { width, height } = ctx.canvas
  const X = (p: Point) => (mirror ? 1 - p.x : p.x) * width
  ctx.lineWidth = Math.max(3, width / 160)
  ctx.lineCap = 'round'
  ctx.strokeStyle = color
  for (const [a, b] of BONES) {
    const p = points[a], q = points[b]
    if ((p.visibility ?? 0) < 0.5 || (q.visibility ?? 0) < 0.5) continue
    ctx.beginPath()
    ctx.moveTo(X(p), p.y * height)
    ctx.lineTo(X(q), q.y * height)
    ctx.stroke()
  }
  ctx.fillStyle = '#ffffff'
  for (const p of points) {
    if ((p.visibility ?? 0) < 0.5) continue
    ctx.beginPath()
    ctx.arc(X(p), p.y * height, Math.max(4, width / 110), 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
  }
}
