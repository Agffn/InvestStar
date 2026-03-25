import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { AlertCircle, Loader2 } from 'lucide-react'

interface Props {
  text: string
  isStreaming: boolean
  error: string | null
}

export default function AnalysisDisplay({ text, isStreaming, error }: Props) {
  if (error) {
    return (
      <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
        <AlertCircle size={18} className="text-red-400 flex-shrink-0 mt-0.5" />
        <div>
          <div className="text-red-400 font-medium text-sm">Analysis Failed</div>
          <div className="text-red-400/80 text-sm mt-1">{error}</div>
          <div className="text-app-t3 text-xs mt-2">
            Check that your GEMINI_API_KEY is set in .env and the server is running.
          </div>
        </div>
      </div>
    )
  }

  if (!text && isStreaming) {
    return (
      <div className="flex items-center gap-3 py-8 text-app-t2">
        <Loader2 size={18} className="animate-spin text-emerald-500" />
        <span className="text-sm">Gemini is analyzing your data...</span>
      </div>
    )
  }

  if (!text) return null

  return (
    <div className="animate-fadeIn">
      <div className="analysis-content">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
        {isStreaming && (
          <span className="inline-block w-0.5 h-5 bg-emerald-500 animate-blink ml-0.5 align-text-bottom" />
        )}
      </div>
    </div>
  )
}
