import { createContext, useContext } from 'react'
import type { GardenState, Lang, MiloLook } from '../../lib/api'
import type { GARDEN_TEXT } from '../../i18n/garden'

/** Where MindGarden lives in the app. */
export const GARDEN_BASE = '/mind-motion/garden'

export interface MiloSays { line: string; look: MiloLook; ai?: boolean }

export interface GardenContextValue {
  garden: GardenState
  lang: Lang
  gt: (typeof GARDEN_TEXT)['en']
  /** Runs a Java garden action; shows Milo's reply, rewards and celebrations from the returned event. */
  run: (action: () => Promise<GardenState>) => Promise<GardenState | null>
  milo: MiloSays
  setMilo: (m: MiloSays) => void
  celebrate: number
  night: boolean
  error: string | null
  setError: (e: string | null) => void
}

export const GardenContext = createContext<GardenContextValue | null>(null)

export function useGarden() {
  const ctx = useContext(GardenContext)
  if (!ctx) throw new Error('useGarden must be used inside MindGarden')
  return ctx
}
