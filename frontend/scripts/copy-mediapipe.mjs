// Copies the MediaPipe pose WASM runtime from node_modules into public/, so the browser loads it from
// this app (no CDN). The pose model file itself is downloaded by the browser from Google on first use.
import { cpSync, existsSync } from 'node:fs'

const from = 'node_modules/@mediapipe/tasks-vision/wasm'
if (existsSync(from)) {
  cpSync(from, 'public/mediapipe/wasm', { recursive: true })
}
