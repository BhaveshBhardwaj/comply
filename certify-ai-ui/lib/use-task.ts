import { useCallback, useState } from 'react'

export type Run = <T>(
  label: string,
  request: () => Promise<T>,
  onDone?: (result: T) => void | Promise<void>,
) => Promise<void>

/** Runs one request at a time and tracks its progress label and error. */
export function useTask() {
  const [task, setTask] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const run: Run = useCallback(async (label, request, onDone) => {
    setTask(label)
    setError(null)
    try {
      await onDone?.(await request())
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Something went wrong')
    } finally {
      setTask(null)
    }
  }, [])

  return { run, task, error }
}
