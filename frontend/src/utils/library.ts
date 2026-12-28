import type { Report, SavedReport, Source, Status } from '../types'

const KEY = 'researchpilot.reports'
const MOST = 30

export function loadReports(): SavedReport[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

/** Returns false when the browser refuses, for example in private mode or when storage is full. */
export function storeReports(reports: SavedReport[]): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(reports.slice(0, MOST)))
    return true
  } catch {
    return false
  }
}

export const sentencesOf = (report: Report) => report.sections.flatMap((s) => s.sentences)

export const countBacked = (report: Report) => {
  const all = sentencesOf(report)
  return { backed: all.filter((s) => s.status === 'supported').length, total: all.length }
}

export const STATUS: Record<Status, string> = {
  supported: 'Backed by the source',
  partly: 'Only partly backed',
  unsupported: 'Not backed by the source',
  uncited: 'No source given',
  unchecked: 'Not checked',
}

export function toMarkdown(saved: SavedReport, report: Report): string {
  const sourceOf = new Map(saved.passages.map((p) => [p.id, p.source]))
  const lines = [`# ${report.title}`, '']
  for (const section of report.sections) {
    lines.push(`## ${section.heading}`, '')
    lines.push(
      section.sentences
        .map((s) => {
          const cites = [...new Set(s.passages.map((p) => sourceOf.get(p)))].map((n) => `[${n}]`).join('')
          const flag = s.status === 'supported' ? '' : ` *(${STATUS[s.status].toLowerCase()})*`
          return `${s.text}${cites && ` ${cites}`}${flag}`
        })
        .join(' '),
      '',
    )
  }
  lines.push('## Sources', '', ...saved.sources.map((s: Source) => `${s.id}. ${s.title}: <${s.url}>`), '')
  return lines.join('\n')
}

export function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `${name.replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 60) || 'report'}.md`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
