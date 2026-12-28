import { useEffect, useState } from 'react'
import type { RunEvent, Step } from '../types'

const STEPS: Record<Step, string> = {
  search: 'Searching the web',
  read: 'Reading the pages',
  pick: 'Picking out the evidence',
  write: 'Writing the report',
  check: 'Checking every sentence',
}

function Pause({ seconds }: { seconds: number }) {
  const [left, setLeft] = useState(seconds)
  useEffect(() => {
    const timer = setInterval(() => setLeft((n) => Math.max(0, n - 1)), 1000)
    return () => clearInterval(timer)
  }, [])
  return <p className="mt-1 text-ink-soft">The free AI plan has a limit per minute. Carrying on in {left} seconds.</p>
}

function Detail({ step, events }: { step: Step; events: RunEvent[] }) {
  if (step === 'search') {
    const asked = events.find((e) => e.type === 'queries')
    const found = events.find((e) => e.type === 'found')
    return (
      <>
        {asked?.type === 'queries' && <p className="mt-1 text-ink-soft">{asked.queries.join(' · ')}</p>}
        {found?.type === 'found' && <p className="mt-1">Found {found.count} pages.</p>}
      </>
    )
  }
  if (step === 'read') {
    return (
      <ul className="mt-2 grid gap-1.5">
        {events.map((e, i) =>
          e.type === 'source' ? (
            <li key={i} className="arrive flex items-baseline gap-3 bg-white px-3 py-2 font-source text-lg leading-snug">
              <span className="font-sans text-sm font-bold">{e.source.id}</span>
              <span className="min-w-0">{e.source.title}{!e.whole && <span className="font-sans text-sm text-ink-soft"> (only the search preview could be read)</span>}</span>
            </li>
          ) : e.type === 'skipped' ? (
            <li key={i} className="px-3 text-sm text-ink-soft">Couldn't read "{e.title}"</li>
          ) : null,
        )}
      </ul>
    )
  }
  const kept = step === 'pick' && events.find((e) => e.type === 'passages')
  return kept && kept.type === 'passages' ? <p className="mt-1">Kept {kept.count} of {kept.read} passages.</p> : null
}

/** What the server is doing, drawn only from the events it sends. */
export default function Progress({ events, steps }: { events: RunEvent[]; steps: Step[] }) {
  const reached = events.flatMap((e) => (e.type === 'step' ? [e.step] : []))
  const now = reached[reached.length - 1]
  const last = events[events.length - 1]
  return (
    <ol className="grid gap-5">
      {steps.map((step) => {
        const state = step === now ? 'now' : reached.includes(step) ? 'done' : 'next'
        return (
          <li key={step} aria-current={state === 'now' ? 'step' : undefined}>
            <p className={`text-xl ${state === 'next' ? 'text-ink-soft' : 'font-bold'}`}>
              {STEPS[step]}{state === 'done' && <span className="text-base font-normal text-ink-soft"> · done</span>}
            </p>
            {state === 'now' && <div aria-hidden className="mt-1 h-1.5 w-40 overflow-hidden bg-ink/10"><div className="reading h-full w-1/3 bg-ink" /></div>}
            {state !== 'next' && <Detail step={step} events={events} />}
            {state === 'now' && last?.type === 'wait' && <Pause key={events.length} seconds={last.seconds} />}
          </li>
        )
      })}
    </ol>
  )
}
