import { useCallback, useEffect, useState } from 'react'

/** Loads data once (and on reload()), tracking loading and error state. */
export function useAsync<T>(load: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(load, deps)

  const reload = useCallback(() => {
    setLoading(true)
    setError(null)
    return run()
      .then((d) => setData(d))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [run])

  useEffect(() => {
    reload()
  }, [reload])

  return { data, setData, error, loading, reload }
}
