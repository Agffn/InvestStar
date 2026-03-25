import { useState } from 'react'
import { Scale, ArrowRight, Sparkles, ShieldCheck } from 'lucide-react'
import { AppData } from '../types'
import { analyzeModule } from '../api'
import AnalysisDisplay from '../components/AnalysisDisplay'

interface Props {
  appData: AppData
  onComplete: (formData: null, analysis: string) => void
}

export default function Module4_Legal({ appData, onComplete }: Props) {
  const [analysis, setAnalysis] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [isDone, setIsDone] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { module1Form: m1, module2Form: m2, module3Analysis } = appData

  const handleAnalyze = async () => {
    setAnalysis(''); setIsStreaming(true); setIsDone(false); setError(null)
    try {
      await analyzeModule('module4',
        { context: { module1Form: m1, module2Form: m2, module3Analysis } },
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
          <Scale size={14} /> Module 4 · Real Estate Attorney & Tax Advisor
        </div>
        <h1 className="text-3xl font-bold text-app-text mb-2">Legal & Tax Strategy</h1>
        <p className="text-app-t2">
          Optimal holding structure, liability protection, tax deductions, depreciation strategy,
          and 1031 exchange planning tailored to your profile and target state.
        </p>
      </div>

      <div className="bg-app-card border border-app-border rounded-2xl p-5 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <ShieldCheck size={16} className="text-emerald-500" />
          <span className="text-sm font-medium text-app-text">Analysis Context</span>
        </div>
        <div className="grid grid-cols-2 gap-y-2 text-sm">
          {[
            ['Investor type', m1?.employmentType === 'employee' ? 'W-2 Employee' : 'Self-Employed'],
            ['Target market', `${m2?.city}, ${m2?.state}`],
            ['Portfolio size', `${m1?.targetUnits} rental units`],
            ['Capital base', `$${parseInt(m1?.liquidCapital ?? '0').toLocaleString()}`],
          ].map(([k, v]) => (
            <><div key={`k-${k}`} className="text-app-t3">{k}:</div>
            <div key={`v-${k}`} className="text-app-t2">{v}</div></>
          ))}
        </div>
      </div>

      <div className="bg-app-card border border-app-border rounded-2xl p-5 mb-6">
        <div className="text-sm font-medium text-app-text mb-3">This Report Covers:</div>
        <div className="grid grid-cols-2 gap-2 text-sm text-app-t2">
          {['Holding structure (LLC vs. personal)','Liability & asset protection',
            'Financing impact of entity structure','Annual depreciation deduction ($)',
            'All available tax deductions','Cost segregation opportunity',
            '1031 exchange planning','State-specific tax considerations',
            'Entity formation checklist','Fair housing compliance'].map(item => (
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
          {isStreaming ? 'Building Legal Strategy...' : 'Generate Legal & Tax Strategy'}
        </button>
      )}

      {(analysis || isStreaming || error) && (
        <div className="mt-6 bg-app-card border border-app-border rounded-2xl p-6">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-500 uppercase tracking-wider mb-4">
            <Sparkles size={12} /> Legal & Tax Strategy Report
          </div>
          <AnalysisDisplay text={analysis} isStreaming={isStreaming} error={error} />
        </div>
      )}

      {isDone && analysis && (
        <button onClick={() => onComplete(null, analysis)}
          className="mt-4 w-full flex items-center justify-center gap-2 py-3.5 rounded-xl
            bg-app-card hover:bg-app-surface border border-app-border hover:border-emerald-500/30
            text-app-text font-semibold text-sm transition-all duration-200">
          Continue to Banking & Financing <ArrowRight size={16} />
        </button>
      )}
    </div>
  )
}
