import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Library } from '../useLibrary'
import { countBacked } from '../utils/library'

export default function ReportsPage({ library }: { library: Library }) {
  const [asking, setAsking] = useState<string | null>(null)
  useEffect(() => { document.title = 'Your reports · ResearchPilot' }, [])

  return (
    <div className="max-w-3xl pt-6 sm:pt-10">
      <h1 className="text-4xl font-extrabold tracking-tight">Your reports</h1>
      <p className="mt-2 text-ink-soft">Kept in this browser only. Nobody else can see them.</p>
      {library.reports.length === 0 ? (
        <div className="mt-8 bg-white p-6">
          <p className="text-lg">You haven't made a report yet.</p>
          <Link to="/" className="btn mt-4">Research something</Link>
        </div>
      ) : (
        <ul className="mt-8 grid gap-3">
          {library.reports.map((r) => {
            const { backed, total } = countBacked(r.versions[r.versions.length - 1].report)
            return (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 bg-white p-5">
                <div className="min-w-0 flex-1 basis-64">
                  <Link to={`/reports/${r.id}`} className="text-xl font-bold underline decoration-transparent decoration-2 underline-offset-4 hover:decoration-current">{r.topic}</Link>
                  <p className="mt-1 text-sm text-ink-soft">
                    {new Date(r.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })} · {backed} of {total} sentences backed
                  </p>
                </div>
                {asking === r.id ? (
                  <div className="flex gap-5">
                    <button autoFocus className="btn-quiet text-wrong" onClick={() => library.remove(r.id)}>Delete for good</button>
                    <button className="btn-quiet" onClick={() => setAsking(null)}>Keep</button>
                  </div>
                ) : (
                  <button className="btn-quiet decoration-1 font-normal" aria-label={`Delete ${r.topic}`} onClick={() => setAsking(r.id)}>Delete</button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
