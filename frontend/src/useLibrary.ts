import { useCallback, useEffect, useRef, useState } from 'react'
import type { RunEvent, SavedReport } from './types'
import { research } from './utils/api'
import { loadReports, storeReports } from './utils/library'

export interface Run { topic: string; events: RunEvent[]; error?: string }

/** Saved reports and the run in progress. Lives above the pages so moving around doesn't stop a run. */
export function useLibrary(onDone: (id: string) => void) {
  const [reports, setReports] = useState(loadReports)
  const [saved, setSaved] = useState(true)
  const [run, setRun] = useState<Run | null>(null)
  const abort = useRef<AbortController>()

  const first = useRef(true)
  useEffect(() => {
    if (first.current) first.current = false
    else setSaved(storeReports(reports))
  }, [reports])

  const start = async (topic: string) => {
    abort.current?.abort()
    const control = (abort.current = new AbortController())
    setRun({ topic, events: [] })
    try {
      await research(topic, (event) => {
        if (control.signal.aborted) return
        if (event.type !== 'result') {
          setRun((r) => r && { ...r, events: [...r.events, event] })
          return
        }
        const id = crypto.randomUUID()
        setReports((all) => [
          { id, topic, createdAt: new Date().toISOString(), sources: event.sources ?? [], passages: event.passages ?? [], versions: [{ report: event.report }] },
          ...all,
        ])
        setRun(null)
        onDone(id)
      }, control.signal)
    } catch (error) {
      if (!control.signal.aborted) setRun((r) => r && { ...r, error: (error as Error).message })
    }
  }

  const stop = () => { abort.current?.abort(); setRun(null) }
  const update = useCallback((next: SavedReport) => setReports((all) => all.map((r) => (r.id === next.id ? next : r))), [])
  const remove = (id: string) => setReports((all) => all.filter((r) => r.id !== id))

  return { reports, saved, run, start, stop, update, remove }
}

export type Library = ReturnType<typeof useLibrary>
