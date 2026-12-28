import { useEffect, useRef, useState } from 'react'
import Example from '../components/Example'
import Progress from '../components/Progress'
import type { Library } from '../useLibrary'
import { getHealth, type Health } from '../utils/api'

const IDEAS = ['Do heat pumps work in cold weather?', 'How do vaccines train the immune system?', 'Why did Voyager 1 leave the solar system?']

type Server = 'waking' | 'down' | Health

function useServer(): Server {
  const [server, setServer] = useState<Server>('waking')
  useEffect(() => {
    let stopped = false
    const ask = async (tries: number) => {
      try {
        const health = await getHealth()
        if (!stopped) setServer(health)
      } catch {
        if (stopped) return
        if (tries === 0) setServer('down')
        else setTimeout(() => ask(tries - 1), 10_000)
      }
    }
    ask(8)
    return () => { stopped = true }
  }, [])
  return server
}

function note(server: Server, slow: boolean): string {
  if (server === 'down' || (typeof server === 'object' && !server.ready)) return "The research server is down right now. You can still try the example."
  if (server === 'waking') return slow ? 'Waking the free server up. This can take a minute.' : ''
  if (server.reports_left_today === 0) return 'Today\'s free reports are used up. Please come back tomorrow.'
  return 'Free, up to 3 reports a day. Each takes about a minute.'
}

export default function HomePage({ library }: { library: Library }) {
  const { run, start, stop } = library
  const [topic, setTopic] = useState('')
  const [slow, setSlow] = useState(false)
  const server = useServer()
  const heading = useRef<HTMLHeadingElement>(null)
  const running = Boolean(run)

  useEffect(() => { document.title = 'ResearchPilot: research you can check' }, [])
  useEffect(() => { const t = setTimeout(() => setSlow(true), 2500); return () => clearTimeout(t) }, [])
  useEffect(() => { if (running) { heading.current?.focus(); window.scrollTo(0, 0) } }, [running])

  if (run) {
    return (
      <div className="max-w-2xl pt-6 sm:pt-12">
        <h1 ref={heading} tabIndex={-1} className="text-3xl font-extrabold leading-tight outline-none sm:text-4xl">{run.topic}</h1>
        {run.error ? (
          <div role="alert" className="mt-8 bg-white p-6">
            <p className="text-xl font-bold">No report this time.</p>
            <p className="mt-1">{run.error}</p>
            <div className="mt-5 flex flex-wrap gap-6">
              <button className="btn" onClick={() => start(run.topic)}>Try again</button>
              <button className="btn-quiet" onClick={() => { setTopic(run.topic); stop() }}>Change the topic</button>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-8" aria-live="polite"><Progress events={run.events} steps={['search', 'read', 'pick', 'write', 'check']} /></div>
            <button className="btn-quiet mt-8" onClick={stop}>Stop</button>
          </>
        )}
      </div>
    )
  }

  const blocked = typeof server === 'object' && (!server.ready || server.reports_left_today === 0)
  return (
    <div className="grid gap-12 pt-6 sm:pt-12 lg:grid-cols-[1.15fr_1fr] lg:items-start lg:gap-16">
      <div>
        <h1 className="text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">Research you can check, line by line</h1>
        <p className="mt-5 max-w-lg text-xl leading-snug">Ask a question. An AI reads five web pages, writes a short report and shows you the passage behind every sentence.</p>
        <form className="mt-8" onSubmit={(e) => { e.preventDefault(); const t = topic.trim(); if (t.length >= 3) start(t) }}>
          <label htmlFor="topic" className="font-bold">What do you want to know?</label>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <input id="topic" className="field min-h-14 flex-1" value={topic} onChange={(e) => setTopic(e.target.value)} minLength={3} maxLength={200} required autoComplete="off" aria-describedby="server" />
            <button className="btn min-h-14 px-7 text-lg" disabled={blocked}>Research it</button>
          </div>
          <p id="server" role="status" className="mt-3 min-h-6">{note(server, slow)}</p>
        </form>
        <ul className="mt-3 grid justify-items-start" aria-label="Ideas to try">
          {IDEAS.map((idea) => (
            <li key={idea}><button className="btn-quiet text-left font-normal decoration-1" onClick={() => { setTopic(idea); document.getElementById('topic')?.focus() }}>{idea}</button></li>
          ))}
        </ul>
      </div>
      <Example />
    </div>
  )
}
