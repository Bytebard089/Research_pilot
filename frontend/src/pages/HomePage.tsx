import { useNavigate } from 'react-router-dom'
import { Search, Brain, FileText, RefreshCw, Database, Globe } from 'lucide-react'

const features = [
  { icon: Globe, title: 'Web Search', desc: 'Autonomously searches the web using Tavily for the most relevant sources' },
  { icon: FileText, title: 'PDF Parsing', desc: 'Fetches and parses full content including PDFs and research papers' },
  { icon: Brain, title: 'Insight Extraction', desc: 'LLM extracts key findings, statistics, and conclusions from each source' },
  { icon: FileText, title: 'Report Generation', desc: 'Generates structured, cited Markdown reports ready to download' },
  { icon: RefreshCw, title: 'Human Feedback Loop', desc: 'Refine any report with natural language feedback — iteratively improve' },
  { icon: Database, title: 'Memory', desc: 'ChromaDB stores past research for context in future sessions' },
]

export default function HomePage() {
  const navigate = useNavigate()

  return (
    <div className="max-w-6xl mx-auto px-6 py-16">
      {/* Hero */}
      <div className="text-center mb-20">
        <div className="inline-flex items-center gap-2 bg-sky-500/10 border border-sky-500/20 rounded-full px-4 py-2 text-sky-400 text-sm font-medium mb-6">
          <Brain size={14} />
          Powered by LangGraph + Groq + Tavily
        </div>
        <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
          Autonomous AI<br />
          <span className="text-sky-400">Research Assistant</span>
        </h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10">
          Enter any research topic. ResearchPilot autonomously searches the web,
          fetches sources, extracts insights, and generates a comprehensive cited report —
          with human-in-the-loop refinement.
        </p>
        <button
          onClick={() => navigate('/research')}
          className="bg-sky-500 hover:bg-sky-400 text-white font-semibold px-8 py-4 rounded-xl text-lg transition-all flex items-center gap-3 mx-auto"
        >
          <Search size={20} />
          Start Researching
        </button>
      </div>

      {/* Pipeline visualization */}
      <div className="mb-20">
        <h2 className="text-center text-gray-400 text-sm font-medium uppercase tracking-widest mb-8">Agentic Pipeline</h2>
        <div className="flex items-center justify-center gap-2 flex-wrap">
          {['Topic Input', 'Web Searcher', 'Paper Fetcher', 'Insight Extractor', 'Report Generator', 'Human Feedback', 'Refiner'].map((step, i, arr) => (
            <div key={step} className="flex items-center gap-2">
              <div className="bg-gray-900 border border-sky-500/30 rounded-lg px-4 py-2 text-sky-300 text-sm font-medium">
                {step}
              </div>
              {i < arr.length - 1 && <span className="text-sky-600 text-lg">→</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="glass rounded-xl p-6">
            <div className="w-10 h-10 bg-sky-500/10 rounded-lg flex items-center justify-center mb-4">
              <Icon className="text-sky-400" size={20} />
            </div>
            <h3 className="font-semibold text-white mb-2">{title}</h3>
            <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
