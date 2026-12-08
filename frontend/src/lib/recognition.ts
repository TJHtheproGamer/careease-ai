// Speech-to-text with the browser's Web Speech API (Chrome, Edge, Safari). No server, no key.
import type { Lang } from './api'

const TAGS: Record<Lang, string> = { en: 'en-US', ms: 'ms-MY', zh: 'zh-CN', ta: 'ta-IN' }

interface RecognitionResultEvent {
  resultIndex: number
  results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>
}

interface Recognition {
  lang: string
  interimResults: boolean
  continuous: boolean
  onresult: ((e: RecognitionResultEvent) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
}

type RecognitionCtor = new () => Recognition

const Ctor: RecognitionCtor | undefined =
  typeof window === 'undefined'
    ? undefined
    : ((window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor }).SpeechRecognition ??
      (window as unknown as { webkitSpeechRecognition?: RecognitionCtor }).webkitSpeechRecognition)

export const recognitionSupported = !!Ctor

/** How patient the microphone is: older voices pause, speak slowly, or take a moment to start. */
const START_WAIT_MS = 10000 // nothing said yet: keep waiting this long
const PAUSE_MS = 2200 // words still being heard: a pause this long means "I have finished"
const DONE_MS = 900 // the browser has closed the sentence: answer quickly unless more words come
const MAX_MS = 45000 // never listen longer than this

/**
 * Starts listening; calls onText with live text and onDone with the final sentence. Returns a stop function.
 * Unlike the browser default (which stops at the first short pause), it keeps listening through pauses and
 * slow speech, and quietly restarts if the browser gives up before anything was said.
 */
export function listen(lang: Lang, onText: (t: string) => void, onDone: (t: string) => void, onError: (msg: string) => void) {
  if (!Ctor) {
    onError('unsupported')
    return () => {}
  }
  const started = Date.now()
  let finalText = ''
  let interim = ''
  let finished = false
  let timer: ReturnType<typeof setTimeout> | undefined
  let rec: Recognition

  const finish = () => {
    if (finished) return
    finished = true
    if (timer) clearTimeout(timer)
    try { rec.stop() } catch { /* already stopped */ }
    onDone((finalText + ' ' + interim).replace(/\s+/g, ' ').trim())
  }
  const wait = (ms: number) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(finish, Math.max(0, Math.min(ms, MAX_MS - (Date.now() - started))))
  }

  const begin = () => {
    rec = new Ctor()
    rec.lang = TAGS[lang]
    rec.interimResults = true
    rec.continuous = true
    rec.onresult = (e) => {
      interim = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i]
        if (r.isFinal) finalText += (finalText ? ' ' : '') + r[0].transcript.trim()
        else interim += r[0].transcript
      }
      onText((finalText + ' ' + interim).trim())
      // a finished sentence with nothing still being heard: reply fast; otherwise give slow speech room
      wait(interim.trim() ? PAUSE_MS : DONE_MS)
    }
    rec.onerror = (e) => {
      if (e.error === 'no-speech' || e.error === 'aborted') return // handled by onend / the timers
      finished = true
      if (timer) clearTimeout(timer)
      onError(e.error === 'not-allowed' ? 'Microphone permission was refused.' : e.error)
    }
    rec.onend = () => {
      if (finished) return
      const heardSomething = (finalText + interim).trim().length > 0
      // the browser stopped by itself: keep going while there is time and the person has not finished
      if (Date.now() - started < MAX_MS && (!heardSomething || timer)) {
        try { begin() } catch { finish() }
      } else {
        finish()
      }
    }
    rec.start()
  }

  begin()
  wait(START_WAIT_MS)
  return finish
}
