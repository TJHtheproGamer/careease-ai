import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { api, type SystemStatus } from './api'
import type { StringKey } from '../i18n/strings'

const Ctx = createContext<SystemStatus | null>(null)
const RefreshCtx = createContext<() => Promise<void>>(async () => {})
const FailedCtx = createContext(false)

/**
 * Fetches /api/system/status so any screen can say honestly whether AI is live, and whether this is the
 * person's own data (real mode) or the fictional demo profile.
 */
export function SystemStatusProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SystemStatus | null>(null)
  const [failed, setFailed] = useState(false)
  const refresh = useCallback(() => api.status()
    .then((s) => { setStatus(s); setFailed(false) })
    .catch(() => setFailed(true)), [])
  useEffect(() => {
    refresh()
    // while the backend is unreachable, look again every 10 seconds so the app recovers by itself
    const id = window.setInterval(() => { if (document.visibilityState === 'visible') refresh() }, 10000)
    window.addEventListener('online', refresh)
    window.addEventListener('careease:signed-out', refresh)
    return () => {
      window.clearInterval(id)
      window.removeEventListener('online', refresh)
      window.removeEventListener('careease:signed-out', refresh)
    }
  }, [refresh])
  return (
    <RefreshCtx.Provider value={refresh}>
      <FailedCtx.Provider value={failed}>
        <Ctx.Provider value={status}>{children}</Ctx.Provider>
      </FailedCtx.Provider>
    </RefreshCtx.Provider>
  )
}

export const useSystemStatus = () => useContext(Ctx)
export const useRefreshStatus = () => useContext(RefreshCtx)
/** true when the last status check could not reach the Java backend */
export const useStatusFailed = () => useContext(FailedCtx)

/** Label for output made without AI: "AI off" for a real user, "Demo mode" for the demo profile. */
export function useNoAiKey(): StringKey {
  return useContext(Ctx)?.mode === 'real' ? 'aiOff' : 'demoMode'
}
