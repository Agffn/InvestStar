import { useState } from 'react'
import { CheckSquare, Sparkles, Trophy, RotateCcw, Download } from 'lucide-react'
import { AppData } from '../types'
import { analyzeModule } from '../api'
import AnalysisDisplay from '../components/AnalysisDisplay'

interface Props {
  appData: AppData
  onComplete: (formData: null, analysis: string) => void
}

export default function Module6_ActionPlan({ appData, onComplete }: Props) {
  const [analysis, setAnalysis] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [isDone, setIsDone] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { module1Form: m1, module2Form: m2 } = appData

  const handleAnalyze = async () => {
    setAnalysis(''); setIsStreaming(true); setIsDone(false); setError(null)
    try {
      await analyzeModule('module6', { context: appData }, chunk => setAnalysis(p => p + chunk))
      setIsDone(true)
      onComplete(null, analysis)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed')
    } finally { setIsStreaming(false) }
  }

  return (
    <div className="max-w-3xl mx-auto px-8 py-10">
      <div className="mb-8">
        <div className="flex items-center gap-2 text-emerald-500 text-xs font-medium uppercase tracking-widest mb-3">
          <CheckSquare size={14} /> Module 6 · Executive Real Estate Coach
        </div>
        <h1 className="text-3xl font-bold text-app-text mb-2">Your Action Plan</h1>
        <p className="text-app-t2">
          A sequential, phase-by-phase plan synthesizing every insight from all previous modules
          into a clear path from where you are today to your investment goal.
        </p>
      </div>

      <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-5 mb-6">
        <div className="flex items-center gap-2 mb-3">
          <Trophy size={16} className="text-emerald-500" />
          <span className="text-sm font-semibold text-emerald-500">Your Investment Mission</span>
        </div>
        <p className="text-app-text text-sm leading-relaxed">
          Acquire <strong>{m1?.targetUnits} rental units</strong> generating{' '}
          <strong>${parseInt(m1?.netMonthlyIncome ?? '0') * parseInt(m1?.targetUnits ?? '0')}/month</strong> net income
          in <strong>{m2?.city}, {m2?.state}</strong> within <strong>{m1?.timeline}</strong>.
        </p>
      </div>

      <div className="bg-app-card border border-app-border rounded-2xl p-5 mb-6">
        <div className="text-sm font-medium text-app-text mb-4">6-Phase Action Plan:</div>
        <div className="space-y-2">
          {[
            ['Phase 1','Financial Foundation','Weeks 1–4'],
            ['Phase 2','Legal & Entity Formation','Weeks 2–6'],
            ['Phase 3','Lender Preparation','Weeks 3–8'],
            ['Phase 4','Market & Property Search','Months 2–6'],
            ['Phase 5','Due Diligence & Offer','Upon finding a deal'],
            ['Phase 6','Closing & Launch','Month 6–12'],
          ].map(([phase, title, timing]) => (
            <div key={phase} className="flex items-center gap-3 text-sm">
              <div className="w-16 text-xs text-emerald-500 font-medium">{phase}</div>
              <div className="text-app-t2 flex-1">{title}</div>
              <div className="text-xs text-app-t3">{timing}</div>
            </div>
          ))}
        </div>
      </div>

      {!isDone && (
        <button onClick={handleAnalyze} disabled={isStreaming}
          className={`w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-sm transition-all duration-200
            ${!isStreaming
              ? 'bg-emerald-500 hover:bg-emerald-400 text-white shadow-xl shadow-emerald-500/25'
              : 'bg-app-surface text-app-t3 cursor-not-allowed'}`}>
          <Sparkles size={16} />
          {isStreaming ? 'Building Your Complete Action Plan...' : 'Generate My LandlordPath Action Plan'}
        </button>
      )}

      {(analysis || isStreaming || error) && (
        <div className="mt-6 bg-app-card border border-app-border rounded-2xl p-6">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-500 uppercase tracking-wider mb-4">
            <Sparkles size={12} /> Your LandlordPath Action Plan
          </div>
          <AnalysisDisplay text={analysis} isStreaming={isStreaming} error={error} />
        </div>
      )}

      {isDone && analysis && (
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button onClick={() => window.print()}
            className="flex items-center justify-center gap-2 py-3.5 rounded-xl
              bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30
              text-emerald-500 font-semibold text-sm transition-all duration-200">
            <Download size={16} /> Print / Save Report
          </button>
          <button onClick={() => window.location.reload()}
            className="flex items-center justify-center gap-2 py-3.5 rounded-xl
              bg-app-card hover:bg-app-surface border border-app-border
              text-app-t2 font-semibold text-sm transition-all duration-200">
            <RotateCcw size={16} /> Start New Plan
          </button>
        </div>
      )}
    </div>
  )
}
