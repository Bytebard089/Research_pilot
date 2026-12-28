import { useLayoutEffect, useRef, useState } from 'react'

interface Line { left: number; top: number; width: number; height: number }

/** Text with a marker pen drawn over it, one line after another. */
export default function Highlight({ children }: { children: string }) {
  const box = useRef<HTMLSpanElement>(null)
  const [lines, setLines] = useState<Line[]>([])

  useLayoutEffect(() => {
    const span = box.current
    const page = span?.closest<HTMLElement>('[data-page]')
    if (!span || !page) return
    const measure = () => {
      const from = page.getBoundingClientRect()
      const next = [...span.getClientRects()].map((r) => ({
        left: r.left - from.left - 2, top: r.top - from.top, width: r.width + 4, height: r.height,
      }))
      setLines((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next))
    }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(page)
    return () => watch.disconnect()
  }, [children])

  return (
    <mark className="bg-transparent text-inherit">
      {lines.map((l, i) => (
        <span key={i} aria-hidden className="stroke" style={{ ...l, ['--n' as string]: i }} />
      ))}
      <span ref={box}>{children}</span>
    </mark>
  )
}
