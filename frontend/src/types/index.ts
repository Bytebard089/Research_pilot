export type Status = 'supported' | 'partly' | 'unsupported' | 'uncited' | 'unchecked'

export interface Source { id: number; title: string; url: string }

export interface Passage { id: number; source: number; title: string; text: string; before: string; after: string }

export interface Sentence { text: string; passages: number[]; status: Status; reason: string }

export interface Report { title: string; sections: { heading: string; sentences: Sentence[] }[] }

export interface SavedReport {
  id: string
  topic: string
  createdAt: string
  sources: Source[]
  passages: Passage[]
  /** Newest last. A revision adds one, so the earlier text is never lost. */
  versions: { report: Report; request?: string }[]
}

export type Step = 'search' | 'read' | 'pick' | 'write' | 'check'

export type RunEvent =
  | { type: 'step'; step: Step }
  | { type: 'queries'; queries: string[] }
  | { type: 'found'; count: number }
  | { type: 'source'; source: Source; whole: boolean }
  | { type: 'skipped'; title: string }
  | { type: 'passages'; count: number; read: number }
  | { type: 'wait'; seconds: number }
  | { type: 'result'; report: Report; sources?: Source[]; passages?: Passage[] }
  | { type: 'error'; message: string }
