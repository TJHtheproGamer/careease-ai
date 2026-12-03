import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { MotionConfig } from 'framer-motion'
import { api, type Lang, type Preferences } from '../lib/api'
import { speak as speakRaw } from '../lib/speech'
import { STRINGS, type StringKey } from '../i18n/strings'

const STORAGE_KEY = 'careease.preferences'

const DEFAULTS: Preferences = {
  elderlyMode: false,
  highContrast: false,
  voiceMode: false,
  reduceMotion: false,
  language: 'en',
  darkMode: false,
  aiAllowed: true,
}

interface PreferencesContextValue {
  prefs: Preferences
  update: (patch: Partial<Preferences>) => void
  t: (key: StringKey) => string
  /** Speaks text in the user's language (always available; Voice Mode adds automatic read-outs). */
  speak: (text: string, lang?: Lang) => void
  synced: boolean
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null)

function loadLocal(): Preferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : DEFAULTS
  } catch {
    return DEFAULTS
  }
}

/**
 * Accessibility + language preferences. Applied instantly from localStorage (no flash),
 * then reconciled with the server so the choice follows the user's profile.
 */
export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Preferences>(loadLocal)
  const [synced, setSynced] = useState(false)

  useEffect(() => {
    api.preferences()
      .then((server) => {
        setPrefs((prev) => ({ ...prev, ...server }))
        setSynced(true)
      })
      .catch(() => setSynced(false))
  }, [])

  // Reflect preferences on <html> so CSS can scale and recolour the whole app.
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('elderly', prefs.elderlyMode)
    root.classList.toggle('contrast', prefs.highContrast || prefs.elderlyMode)
    root.classList.toggle('reduce-motion', prefs.reduceMotion)
    // High contrast (and Elderly Mode, which turns it on) always wins over dark mode
    root.classList.toggle('dark', prefs.darkMode && !prefs.highContrast && !prefs.elderlyMode)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', prefs.darkMode ? '#0f1622' : '#0e7c6b')
    root.lang = prefs.language
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
  }, [prefs])

  const update = useCallback((patch: Partial<Preferences>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch }
      api.savePreferences(next).then(() => setSynced(true)).catch(() => setSynced(false))
      return next
    })
  }, [])

  const value = useMemo<PreferencesContextValue>(() => ({
    prefs,
    update,
    synced,
    t: (key) => STRINGS[prefs.language][key] ?? STRINGS.en[key],
    speak: (text, lang) => speakRaw(text, lang ?? prefs.language),
  }), [prefs, update, synced])

  return (
    <PreferencesContext.Provider value={value}>
      <MotionConfig reducedMotion={prefs.reduceMotion ? 'always' : 'user'}>{children}</MotionConfig>
    </PreferencesContext.Provider>
  )
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext)
  if (!ctx) throw new Error('usePreferences must be used inside PreferencesProvider')
  return ctx
}
