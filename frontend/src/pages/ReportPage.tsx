import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Evidence from '../components/Evidence'
import Progress from '../components/Progress'
import type { RunEvent, SavedReport } from '../types'
import type { Library } from '../useLibrary'
import { revise } from '../utils/api'
import { countBacked, download, sentencesOf, STATUS, toMarkdown } from '../utils/library'

export default function ReportPage({ library }: { library: Library }) {
  const { id } = useParams()
  const saved = library.reports.find((r) => r.id === id)
  if (!saved) {
    return (
      <div className="pt-10">
        <h1 className="text-3xl font-extrabold">That report isn't in this browser.</h1>
        <p className="mt-2">Reports stay on the device that made them.</p>
        <Link to="/" className="btn mt-6">Research something</Link>
      </div>
    )
  }
  return <Reader key={saved.id} saved={saved} onChange={library.update} />
}

function Reader({ saved, onChange }: { saved: SavedReport; onChange: (r: SavedReport) => void }) {
  const [version, setVersion] = useState(saved.versions.length - 1)
  const [picked, setPicked] = useState<number | null>(null)
  const [offset, setOffset] = useState(0)
  const grid = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLElement>(null)

  const { report } = saved.versions[version]
  const sentences = sentencesOf(report)
  const sentence = picked === null ? null : sentences[picked]
  const doubts = sentences.flatMap((s, i) => (s.status === 'supported' ? [] : [i]))
  const { backed, total } = countBacked(report)
  const sourceOf = new Map(saved.passages.map((p) => [p.id, p.source]))

  useEffect(() => { document.title = `${saved.topic} · ResearchPilot` }, [saved.topic])

  // On a wide screen the evidence slides to sit level with the sentence it belongs to.
  useLayoutEffect(() => {
    const place = () => {
      const row = grid.current
      const card = panel.current
      const line = picked === null ? null : document.getElementById(`s${picked}`)
      if (!row || !card || !line || !window.matchMedia('(min-width: 1024px)').matches) return setOffset(0)
      const wanted = line.getClientRects()[0].top - row.getBoundingClientRect().top - 24
      setOffset(Math.max(0, Math.min(wanted, row.offsetHeight - card.offsetHeight)))
    }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [picked, version])

  const pick = (i: number) => {
    setPicked(i)
    document.getElementById(`s${i}`)?.scrollIntoView({
      block: window.innerWidth < 1024 ? 'start' : 'center',
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
  }
  const nextDoubt = () => {
    const next = doubts.find((i) => i > (picked ?? -1)) ?? doubts[0]
    pick(next)
    document.getElementById(`s${next}`)?.focus({ preventScroll: true })
  }
  const show = (n: number) => { setVersion(n); setPicked(null) }

  let count = -1
  return (
    <article className={`pt-6 sm:pt-10 ${sentence ? 'max-lg:pb-[55dvh]' : ''}`}>
      <header className="max-w-3xl">
        <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">{report.title}</h1>
        <p className="mt-4 text-lg">
          <strong>{backed} of {total}</strong> sentences are backed by their source. Click any sentence to see where it came from.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1">
          {doubts.length > 0 && <button className="btn" onClick={nextDoubt}>Show {doubts.length === 1 ? 'the one' : `the ${doubts.length}`} that {doubts.length === 1 ? "isn't" : "aren't"}</button>}
          <button className="btn-quiet" onClick={() => download(saved.topic, toMarkdown(saved, report))}>Download</button>
          {saved.versions.length > 1 && (
            <label className="inline-flex min-h-11 items-center gap-2">
              Version
              <select className="h-11 rounded border border-ink bg-white px-2" value={version} onChange={(e) => show(Number(e.target.value))}>
                {saved.versions.map((_, i) => <option key={i} value={i}>{i + 1} of {saved.versions.length}</option>)}
              </select>
            </label>
          )}
        </div>
      </header>

      <div ref={grid} className="mt-8 grid lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start lg:gap-8">
        <div className="bg-white px-5 py-8 sm:px-10 sm:py-10">
          {report.sections.map((section, s) => (
            <section key={s} className={s ? 'mt-9' : ''}>
              <h2 className="text-2xl font-bold">{section.heading}</h2>
              <p className={`mt-3 max-w-[62ch] ${s ? 'text-lg leading-8' : 'text-xl leading-9'}`}>
                {section.sentences.map((x) => {
                  const i = ++count
                  const cites = [...new Set(x.passages.map((p) => sourceOf.get(p)))].join(', ')
                  return (
                    <span key={i}>
                      <span
                        id={`s${i}`}
                        role="button"
                        tabIndex={0}
                        aria-pressed={picked === i}
                        data-status={x.status}
                        className="sentence scroll-my-6"
                        onClick={() => pick(i)}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i) } }}
                      >
                        {x.text}
                        {x.status !== 'supported' && <span className="sr-only"> ({STATUS[x.status]})</span>}
                      </span>
                      {cites && <sup className="ml-0.5 text-xs font-bold text-ink-soft" aria-label={`source ${cites}`}>{cites}</sup>}{' '}
                    </span>
                  )
                })}
              </p>
            </section>
          ))}
        </div>

        <aside
          ref={panel}
          aria-label="Where it came from"
          aria-live="polite"
          style={{ transform: offset ? `translateY(${offset}px)` : undefined }}
          className={`slide bg-white p-6 max-lg:mt-6 ${sentence ? 'max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-10 max-lg:max-h-[50dvh] max-lg:overflow-y-auto max-lg:border-t-4 max-lg:border-marker' : ''}`}
        >
          {sentence ? (
            <>
              <button className="btn-quiet float-right -mt-2 ml-4 font-normal decoration-1" onClick={() => { document.getElementById(`s${picked}`)?.focus({ preventScroll: true }); setPicked(null) }}>Close</button>
              <Evidence key={`${version}-${picked}`} saved={saved} sentence={sentence} />
            </>
          ) : (
            <>
              <h2 className="text-xl font-bold">Read from {saved.sources.length} {saved.sources.length === 1 ? 'page' : 'pages'}</h2>
              <ol className="mt-3 grid gap-3">
                {saved.sources.map((s) => (
                  <li key={s.id} className="flex gap-3 font-source text-lg leading-snug">
                    <span className="font-sans text-sm font-bold leading-6">{s.id}</span>
                    <a className="min-w-0 underline decoration-line underline-offset-4 hover:decoration-ink" href={s.url} target="_blank" rel="noreferrer">{s.title}</a>
                  </li>
                ))}
              </ol>
            </>
          )}
        </aside>
      </div>

      <Revise key={version} saved={saved} version={version} onDone={(next) => { onChange(next); show(next.versions.length - 1); window.scrollTo(0, 0) }} />
    </article>
  )
}

function Revise({ saved, version, onDone }: { saved: SavedReport; version: number; onDone: (r: SavedReport) => void }) {
  const [text, setText] = useState('')
  const [events, setEvents] = useState<RunEvent[] | null>(null)
  const [error, setError] = useState('')
  const abort = useRef<AbortController>()
  useEffect(() => () => abort.current?.abort(), [])

  const send = async () => {
    const control = (abort.current = new AbortController())
    setError('')
    setEvents([])
    try {
      await revise({ topic: saved.topic, feedback: text.trim(), report: saved.versions[version].report, passages: saved.passages }, (event) => {
        if (control.signal.aborted) return
        if (event.type === 'result') onDone({ ...saved, versions: [...saved.versions, { report: event.report, request: text.trim() }] })
        else setEvents((all) => [...(all ?? []), event])
      }, control.signal)
    } catch (e) {
      if (!control.signal.aborted) { setError((e as Error).message); setEvents(null) }
    }
  }

  return (
    <section aria-labelledby="revise" className="mt-10 max-w-2xl">
      <h2 id="revise" className="text-2xl font-bold">Want it different?</h2>
      {events ? (
        <div className="mt-4" aria-live="polite">
          <Progress events={events} steps={['write', 'check']} />
          <button className="btn-quiet mt-5" onClick={() => { abort.current?.abort(); setEvents(null) }}>Stop</button>
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); if (text.trim().length >= 3) send() }}>
          <label htmlFor="feedback" className="mt-1 block">Say what to change. It rewrites from the same {saved.sources.length} pages and checks every sentence again.</label>
          <textarea id="feedback" className="field mt-3 min-h-28 py-3" value={text} onChange={(e) => setText(e.target.value)} minLength={3} maxLength={500} required />
          {error && <p role="alert" className="mt-2 text-wrong">{error}</p>}
          <button className="btn mt-3">Rewrite it</button>
        </form>
      )}
    </section>
  )
}
