import type { Passage, Report, RunEvent } from '../types'

const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '')

export interface Health { ready: boolean; reports_left_today: number }

export async function getHealth(): Promise<Health> {
  const res = await fetch(`${BASE_URL}/health`)
  if (!res.ok) throw new Error(`Server answered ${res.status}`)
  return res.json()
}

/** Sends a request and calls `onEvent` for each JSON line as the server writes it. */
async function stream(path: string, body: unknown, onEvent: (e: RunEvent) => void, signal: AbortSignal) {
  let res: Response
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    })
  } catch (error) {
    if (signal.aborted) throw error
    throw new Error("The server didn't answer. It may be starting up, so try again in a minute.")
  }
  if (res.status === 422) throw new Error('The server could not accept that text. Try something shorter.')
  if (!res.ok || !res.body) throw new Error(`The server had a problem (error ${res.status}). Please try again.`)

  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
  let rest = ''
  let finished = false
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    const lines = (rest + value).split('\n')
    rest = lines.pop() ?? ''
    for (const line of lines) {
      if (!line) continue
      const event = JSON.parse(line) as RunEvent
      if (event.type === 'error') throw new Error(event.message)
      if (event.type === 'result') finished = true
      onEvent(event)
    }
  }
  if (!finished) throw new Error('The connection dropped before the report was finished. Please try again.')
}

export const research = (topic: string, onEvent: (e: RunEvent) => void, signal: AbortSignal) =>
  stream('/api/research', { topic }, onEvent, signal)

export const revise = (
  body: { topic: string; feedback: string; report: Report; passages: Passage[] },
  onEvent: (e: RunEvent) => void,
  signal: AbortSignal,
) => stream('/api/feedback', body, onEvent, signal)
