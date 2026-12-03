import { useCallback, useEffect, useState } from 'react'
import { useSystemStatus } from './SystemStatus'

const PREFIX = 'careease.draft.'

/**
 * Text that is saved on this device as it is typed, so nothing is lost if the person leaves the page, the
 * phone locks or the tab closes midway. Drafts belong to the signed-in account and are wiped on sign-out,
 * so the next person on a shared device never sees them.
 */
export function useDraft(name: string): [string, (v: string) => void, () => void] {
  const owner = useSystemStatus()?.username ?? 'guest'
  const key = `${PREFIX}${owner}.${name}`
  const [value, setValue] = useState(() => read(key))

  // the account became known after the first render (status loads a moment later): pick up its draft
  useEffect(() => {
    const saved = read(key)
    if (saved) setValue((v) => v || saved)
  }, [key])

  const set = useCallback((v: string) => {
    setValue(v)
    try {
      if (v.trim()) localStorage.setItem(key, v)
      else localStorage.removeItem(key)
    } catch { /* storage full or private browsing: still works, just not saved */ }
  }, [key])

  /** Forget the saved copy (after it was sent successfully); what is on screen stays. */
  const clear = useCallback(() => {
    try { localStorage.removeItem(key) } catch { /* ignore */ }
  }, [key])

  return [value, set, clear]
}

/** Removes every saved draft on this device (called when someone signs out). */
export function clearAllDrafts() {
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i)
      if (k?.startsWith(PREFIX)) localStorage.removeItem(k)
    }
  } catch { /* ignore */ }
}

function read(key: string) {
  try { return localStorage.getItem(key) ?? '' } catch { return '' }
}
