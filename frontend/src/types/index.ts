export interface ResearchResponse {
  session_id: string
  status: string
  report?: string
  refined_report?: string
  sources?: Source[]
  trace?: TraceEntry[]
  error?: string
}

export interface TraceEntry {
  step: string
  summary: string
}

export interface Source {
  title: string
  url: string
}

export interface Session {
  session_id: string
  topic: string
  timestamp: string
  preview: string
}

export interface FeedbackRequest {
  session_id: string
  feedback: string
}
