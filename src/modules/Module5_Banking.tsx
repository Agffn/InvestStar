import { useState } from 'react'
import { CreditCard, ArrowRight, Sparkles, Building2 } from 'lucide-react'
import { AppData } from '../types'
import { analyzeModule } from '../api'
import AnalysisDisplay from '../components/AnalysisDisplay'

interface Props {
  appData: AppData
  onComplete: (formData: null, analysis: string) => void
}

export default function Module5_Banking({ appData, onComplete }: Props) {
  const [analysis, setAnalysis] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [isDone, setIsDone] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { module1Form: m1, module2Form: m2, module3Analysis, module4Analysis } = appData

  const handleAnalyze = async () => {
    setAnalysis(''); setIsStreaming(true); setIsDone(false); setError(null)
    try {
      await analyzeModule('module5',
        { context: { module1Form: m1, module2Form: m2, module3Analysis, module4Analysis } },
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
          <CreditCard size={14} /> Module 5 · Commercial Mortgage Broker
        </div>
        <h1 className="text-3xl font-bold text-app-text mb-2">Banking & Financing Roadmap</h1>
        <p className="text-app-t2">
          Exact loan type recommendation, complete lender documentation checklist, loan parameters,
          cash reserve requirements, and pre-approval strategy for your profile.
        </p>
      </div>

      <div className="bg-app-card border border-app-border rounded-2xl p-5 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Building2 size={16} className="text-emerald-500" />
          <span className="text-sm font-medium text-app-text">Borrower Profile Summary</span>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Credit Score', value: m1?.creditScore ?? '—' },
            { label: 'Monthly Income', value: `$${parseInt(m1?.monthlyIncome ?? '0').toLocaleString()}` },
            { label: 'Employment', value: m1?.employmentType === 'employee' ? 'W-2' : 'Self-Employed' },
            { label: 'Liquid Capital', value: `$${parseInt(m1?.liquidCapital ?? '0').toLocaleString()}` },
            { label: 'Target Market', value: `${m2?.city}, ${m2?.state}` },
            { label: 'Units Sought', value: `${m1?.targetUnits} units` },
          ].map(({ label, value }) => (
            <div key={label} className="bg-app-surface rounded-lg p-3">
              <div className="text-xs text-app-t3 mb-1">{label}</div>
              <div className="text-sm text-app-text font-medium">{value}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-app-card border border-app-border rounded-2xl p-5 mb-6">
        <div className="text-sm font-medium text-app-text mb-3">This Roadmap Covers:</div>
        <div className="grid grid-cols-2 gap-2 text-sm text-app-t2">
          {['Best loan type for your profile','Complete documentation checklist',
            'Current rate & LTV targets','Cash reserve requirements',
            'Seasoning rules for down payment','Home equity leverage strategy',
            'DSCR loan deep-dive (if applicable)','Pre-approval step-by-step process',
            'Red flags lenders will check'].map(item => (
            <div key={item} className="flex items-start gap-2">
              <div className="w-1 h-1 rounded-full bg-emerald-500 mt-2 flex-shrink-0" />{item}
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
          {isStreaming ? 'Building Financing Roadmap...' : 'Generate Financing Roadmap'}
        </button>
      )}

      {(analysis || isStreaming || error) && (
        <div className="mt-6 bg-app-card border border-app-border rounded-2xl p-6">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-500 uppercase tracking-wider mb-4">
            <Sparkles size={12} /> Banking & Financing Roadmap
          </div>
          <AnalysisDisplay text={analysis} isStreaming={isStreaming} error={error} />
        </div>
      )}

      {isDone && analysis && (
        <button onClick={() => onComplete(null, analysis)}
          className="mt-4 w-full flex items-center justify-center gap-2 py-3.5 rounded-xl
            bg-app-card hover:bg-app-surface border border-app-border hover:border-emerald-500/30
            text-app-text font-semibold text-sm transition-all duration-200">
          Continue to Your Action Plan <ArrowRight size={16} />
        </button>
      )}
    </div>
  )
}
