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

/** Starts listening; calls onText with live text and onDone with the final sentence. Returns a stop function. */
export function listen(lang: Lang, onText: (t: string) => void, onDone: (t: string) => void, onError: (msg: string) => void) {
  if (!Ctor) {
    onError('unsupported')
    return () => {}
  }
  const rec = new Ctor()
  rec.lang = TAGS[lang]
  rec.interimResults = true
  rec.continuous = false
  let finalText = ''
  rec.onresult = (e) => {
    let interim = ''
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i]
      if (r.isFinal) finalText += r[0].transcript
      else interim += r[0].transcript
    }
    onText(finalText + interim)
  }
  rec.onerror = (e) => onError(e.error === 'not-allowed' ? 'Microphone permission was refused.' : e.error)
  rec.onend = () => onDone(finalText.trim())
  rec.start()
  return () => rec.stop()
}
