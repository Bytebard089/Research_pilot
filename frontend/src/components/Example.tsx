import { useState } from 'react'
import Highlight from './Highlight'

const PASSAGE = [
  'Audio on the disc includes ', 'greetings in 55 languages', ', 35 sounds from life on Earth (such as whale songs, laughter, etc.), ',
  '90 minutes of music', ' including everything from Mozart and Bach to Chuck Berry and Blind Willie Johnson.',
]

const CLAIMS = [
  { text: 'The record has greetings in 55 languages.', mark: 1, verdict: 'Yes, it says exactly this.', tone: 'text-ink' },
  { text: 'It holds three hours of music.', mark: 3, verdict: 'No, it says 90 minutes.', tone: 'text-wrong' },
  { text: 'Carl Sagan chose every song.', mark: -1, verdict: "It doesn't say who chose them.", tone: 'text-doubt' },
]

/** One real passage and three sentences to test against it: the whole product in one click. */
export default function Example() {
  const [picked, setPicked] = useState<number | null>(null)
  const claim = picked === null ? null : CLAIMS[picked]
  return (
    <section aria-labelledby="try" className="bg-white p-6 sm:p-8">
      <p className="text-sm">
        <strong>NASA, on the record Voyager 1 carries.</strong>{' '}
        <a className="underline underline-offset-2" href="https://science.nasa.gov/mission/voyager/voyager-1/" target="_blank" rel="noreferrer">Open the page</a>
      </p>
      <blockquote data-page className="relative isolate mt-2 font-source text-xl leading-relaxed">
        {PASSAGE.map((part, i) => (claim?.mark === i ? <Highlight key="mark">{part}</Highlight> : <span key={i}>{part}</span>))}
      </blockquote>
      <h2 id="try" className="mt-6 text-xl font-bold">Which of these does it back up?</h2>
      <div className="mt-3 grid gap-2">
        {CLAIMS.map((c, i) => (
          <button
            key={c.text}
            aria-pressed={picked === i}
            onClick={() => setPicked(i)}
            className="min-h-11 rounded-md border border-ink/60 px-4 py-2 text-left hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
          >
            {c.text}
          </button>
        ))}
      </div>
      <p aria-live="polite" className={`mt-4 min-h-7 text-lg font-bold ${claim?.tone ?? 'text-ink-soft'}`}>
        {claim?.verdict ?? 'Pick one to check it.'}
      </p>
    </section>
  )
}
