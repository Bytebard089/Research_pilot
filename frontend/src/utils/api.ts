import axios from 'axios'
import { ResearchResponse, Session, FeedbackRequest } from '../types'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({ baseURL: BASE_URL })

export const startResearch = async (topic: string): Promise<ResearchResponse> => {
  const res = await api.post('/api/research', { topic })
  return res.data
}

export const submitFeedback = async (req: FeedbackRequest): Promise<ResearchResponse> => {
  const res = await api.post('/api/feedback', req)
  return res.data
}

export const getHistory = async (): Promise<Session[]> => {
  const res = await api.get('/api/sessions/history')
  return res.data.sessions || []
}

export const downloadReport = (session_id: string, refined: boolean = false) => {
  window.open(`${BASE_URL}/api/download/${session_id}?refined=${refined}`, '_blank')
}
