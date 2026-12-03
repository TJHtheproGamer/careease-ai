// Text-to-speech through the browser's built-in Web Speech API (no server, no key).
import type { Lang } from './api'

const SPEECH_TAGS: Record<Lang, string> = { en: 'en-US', ms: 'ms-MY', zh: 'zh-CN', ta: 'ta-IN' }

export const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window

// Elderly Mode speaks more slowly everywhere (set by Preferences); 1 = normal pace
let pace = 1
export function setSpeechPace(elderly: boolean) {
  pace = elderly ? 0.85 : 1
}

export function speak(text: string, lang: Lang = 'en', rate = 0.92, onEnd?: () => void) {
  if (!speechSupported || !text.trim()) {
    onEnd?.()
    return
  }
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = SPEECH_TAGS[lang]
  u.rate = rate * pace
  const voice = window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith(SPEECH_TAGS[lang].slice(0, 2)))
  if (voice) u.voice = voice
  if (onEnd) {
    u.onend = onEnd
    u.onerror = onEnd
  }
  window.speechSynthesis.speak(u)
}

export function stopSpeaking() {
  if (speechSupported) window.speechSynthesis.cancel()
}
