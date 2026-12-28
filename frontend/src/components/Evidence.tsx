import type { SavedReport, Sentence } from '../types'
import { STATUS } from '../utils/library'
import Highlight from './Highlight'

const TONE = { supported: 'text-ink', partly: 'text-doubt', unsupported: 'text-wrong', uncited: 'text-ink', unchecked: 'text-ink' }

/** The page a sentence came from, with the passage marked. */
export default function Evidence({ saved, sentence }: { saved: SavedReport; sentence: Sentence }) {
  const passages = saved.passages.filter((p) => sentence.passages.includes(p.id))
  return (
    <>
      <p className={`text-xl font-bold ${TONE[sentence.status]}`}>{STATUS[sentence.status]}</p>
      <p className="mt-1">{sentence.reason}</p>
      {passages.map((p) => {
        const source = saved.sources.find((s) => s.id === p.source)
        return (
          <figure key={p.id} className="mt-5 border-t border-line pt-4">
            <figcaption className="text-sm">
              <span className="font-bold">{source?.id}. {source?.title}</span>{' '}
              {source && <a className="whitespace-nowrap underline underline-offset-2" href={source.url} target="_blank" rel="noreferrer">Open the page</a>}
            </figcaption>
            <blockquote data-page className="relative isolate mt-3 font-source text-lg leading-relaxed">
              {p.before && <span className="text-ink-soft">…{p.before.slice(-160)} </span>}
              <Highlight>{p.text}</Highlight>
              {p.after && <span className="text-ink-soft"> {p.after.slice(0, 160)}…</span>}
            </blockquote>
          </figure>
        )
      })}
      {passages.length > 0 && (
        <p className="mt-5 text-sm text-ink-soft">The passage is copied word for word. The verdict comes from an AI and can be wrong, so read the passage yourself.</p>
      )}
    </>
  )
}
