import { useState } from 'react'
import { Calculator, ArrowRight, Sparkles, TrendingUp } from 'lucide-react'
import { AppData } from '../types'
import { analyzeModule } from '../api'
import AnalysisDisplay from '../components/AnalysisDisplay'

interface Props {
  appData: AppData
  onComplete: (formData: null, analysis: string) => void
}

export default function Module3_Financial({ appData, onComplete }: Props) {
  const [analysis, setAnalysis] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [isDone, setIsDone] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { module1Form: m1, module2Form: m2, module2Analysis } = appData

  const handleAnalyze = async () => {
    setAnalysis(''); setIsStreaming(true); setIsDone(false); setError(null)
    try {
      await analyzeModule('module3',
        { context: { module1Form: m1, module2Form: m2, module2Analysis } },
        chunk => setAnalysis(p => p + chunk))
      setIsDone(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed')
    } finally { setIsStreaming(false) }
  }

  return (
    <div className="max-w-3xl mx-auto px-8 py-10">
      <div className="mb-8">
        <div className="flex items-center gap-2 text-emerald-500 text-xs font-medium uppercase tracking-widest mb-3">
          <Calculator size={14} /> Module 3 · Chief Financial Officer
        </div>
        <h1 className="text-3xl font-bold text-app-text mb-2">Financial Analysis</h1>
        <p className="text-app-t2">
          Reverse-engineering your target income into concrete property metrics, acquisition costs,
          mortgage parameters, DSCR, and a complete pro forma P&L.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: 'Target Outcome', main: `${m1?.targetUnits} units`, sub: `$${parseInt(m1?.netMonthlyIncome ?? '0') * parseInt(m1?.targetUnits ?? '0')}/mo net`, subCls: 'text-emerald-500' },
          { label: 'Market', main: m2?.city ?? '—', sub: m2?.state ?? '—', subCls: 'text-app-t2' },
          { label: 'Capital Available', main: `$${parseInt(m1?.liquidCapital ?? '0').toLocaleString()}`, sub: `${m1?.creditScore} credit`, subCls: 'text-app-t2' },
        ].map(({ label, main, sub, subCls }) => (
          <div key={label} className="bg-app-card border border-app-border rounded-xl p-4">
            <div className="text-xs text-app-t3 uppercase tracking-wider mb-2">{label}</div>
            <div className="text-app-text font-semibold">{main}</div>
            <div className={`text-sm ${subCls}`}>{sub}</div>
          </div>
        ))}
      </div>

      <div className="bg-app-card border border-app-border rounded-2xl p-5 mb-6">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp size={16} className="text-emerald-500" />
          <span className="text-sm font-medium text-app-text">What This Analysis Will Produce</span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-sm text-app-t2">
          {['Required gross rent calculation','Market rent viability check','Property value target',
            'Total acquisition capital needed','Mortgage analysis & DSCR','Full pro forma P&L statement',
            'Cash-on-cash return','Capital feasibility assessment'].map(item => (
            <div key={item} className="flex items-center gap-2">
              <div className="w-1 h-1 rounded-full bg-emerald-500" />{item}
            </div>
          ))}
        </div>
      </div>

      {!isDone && (
        <button onClick={handleAnalyze} disabled={isStreaming}
          className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-sm transition-all duration-200
            ${!isStreaming
              ? 'bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-500/20'
              : 'bg-app-surface text-app-t3 cursor-not-allowed'}`}>
          <Sparkles size={16} />
          {isStreaming ? 'Running Financial Model...' : 'Generate Financial Analysis'}
        </button>
      )}

      {(analysis || isStreaming || error) && (
        <div className="mt-6 bg-app-card border border-app-border rounded-2xl p-6">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-500 uppercase tracking-wider mb-4">
            <Sparkles size={12} /> Financial Reverse-Engineering Analysis
          </div>
          <AnalysisDisplay text={analysis} isStreaming={isStreaming} error={error} />
        </div>
      )}

      {isDone && analysis && (
        <button onClick={() => onComplete(null, analysis)}
          className="mt-4 w-full flex items-center justify-center gap-2 py-3.5 rounded-xl
            bg-app-card hover:bg-app-surface border border-app-border hover:border-emerald-500/30
            text-app-text font-semibold text-sm transition-all duration-200">
          Continue to Legal & Tax Strategy <ArrowRight size={16} />
        </button>
      )}
    </div>
  )
}
