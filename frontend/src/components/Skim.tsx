const widths = [620, 660, 590, 640, 300, 0, 650, 610, 670, 630, 480, 0]

/** Faint lines of text that scroll slowly behind the page. */
export default function Skim({ color }: { color: string }) {
  const bars = widths
    .map((w, i) => (w ? `<rect x="24" y="${i * 40 + 14}" width="${w}" height="12" fill="${color}"/>` : ''))
    .join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="480">${bars}</svg>`
  return <div aria-hidden className="skim" style={{ ['--skim' as string]: `url("data:image/svg+xml,${encodeURIComponent(svg)}")` }} />
}
