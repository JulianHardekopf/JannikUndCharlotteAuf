import { useCallback, useEffect, useState } from 'react'

/** Kleiner Helfer zum Laden von Daten: liefert data, error, loading und reload. */
export function useAsync<T>(load: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [version, setVersion] = useState(0)

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(load, deps)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    run()
      .then((result) => { if (!cancelled) setData(result) })
      .catch((e: Error) => { if (!cancelled) setError(e.message) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [run, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  return { data, setData, error, loading, reload }
}
