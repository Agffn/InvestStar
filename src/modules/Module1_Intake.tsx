import { useState } from 'react'
import { Target, ArrowRight, Sparkles } from 'lucide-react'
import { AppData, Module1Form } from '../types'
import { analyzeModule } from '../api'
import AnalysisDisplay from '../components/AnalysisDisplay'

interface Props {
  appData: AppData
  onComplete: (formData: Module1Form, analysis: string) => void
}

const INITIAL_FORM: Module1Form = {
  targetUnits: '', netMonthlyIncome: '', timeline: '',
  liquidCapital: '', existingAssets: '', liabilities: '',
  monthlyIncome: '', creditScore: '', employmentType: 'employee',
}

const CREDIT_RANGES = ['Below 620','620–659','660–699','700–719','720–739','740–759','760+']
const TIMELINES = ['6 months','12 months','18 months','2 years','3 years','5 years']

const inputCls = `w-full bg-app-input border border-app-border rounded-lg px-4 py-2.5
  text-app-text focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30
  transition-colors text-sm`

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-app-text mb-1.5">{label}</label>
      {hint && <p className="text-xs text-app-t3 mb-2">{hint}</p>}
      {children}
    </div>
  )
}

export default function Module1_Intake({ onComplete }: Props) {
  const [form, setForm] = useState<Module1Form>(INITIAL_FORM)
  const [analysis, setAnalysis] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [isDone, setIsDone] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const set = (k: keyof Module1Form, v: string) => setForm(p => ({ ...p, [k]: v }))

  const required: (keyof Module1Form)[] = ['targetUnits','netMonthlyIncome','timeline','liquidCapital','monthlyIncome','creditScore']
  const canAnalyze = required.every(f => form[f].trim() !== '')

  const handleAnalyze = async () => {
    setAnalysis(''); setIsStreaming(true); setIsDone(false); setError(null)
    try {
      await analyzeModule('module1', { formData: form }, chunk => setAnalysis(p => p + chunk))
      setIsDone(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed')
    } finally { setIsStreaming(false) }
  }

  return (
    <div className="max-w-3xl mx-auto px-8 py-10">
      <div className="mb-8">
        <div className="flex items-center gap-2 text-emerald-500 text-xs font-medium uppercase tracking-widest mb-3">
          <Target size={14} />
          Module 1 · Intake Architect
        </div>
        <h1 className="text-3xl font-bold text-app-text mb-2">Goal & Financial Intake</h1>
        <p className="text-app-t2">
          Define your investment mission and establish your financial baseline. Every recommendation
          ahead is built on this foundation.
        </p>
      </div>

      {/* Investment Goals */}
      <div className="bg-app-card border border-app-border rounded-2xl p-6 mb-4">
        <h2 className="text-sm font-semibold text-app-t2 uppercase tracking-wider mb-5">Investment Goals</h2>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <Field label="Target Rental Units" hint="How many units do you want to own?">
            <input type="number" min="1" className={inputCls} placeholder="e.g. 5"
              value={form.targetUnits} onChange={e => set('targetUnits', e.target.value)} />
          </Field>
          <Field label="Net Monthly Income per Unit ($)" hint="After all expenses & mortgage">
            <input type="number" min="1" className={inputCls} placeholder="e.g. 400"
              value={form.netMonthlyIncome} onChange={e => set('netMonthlyIncome', e.target.value)} />
          </Field>
        </div>
        <Field label="Target Timeline">
          <select className={inputCls} value={form.timeline} onChange={e => set('timeline', e.target.value)}>
            <option value="">Select timeline...</option>
            {TIMELINES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </Field>
      </div>

      {/* Financial Snapshot */}
      <div className="bg-app-card border border-app-border rounded-2xl p-6 mb-6">
        <h2 className="text-sm font-semibold text-app-t2 uppercase tracking-wider mb-5">Financial Snapshot</h2>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Liquid Capital Available ($)" hint="Cash available for investment">
            <input type="number" min="0" className={inputCls} placeholder="e.g. 150000"
              value={form.liquidCapital} onChange={e => set('liquidCapital', e.target.value)} />
          </Field>
          <Field label="Monthly Gross Income ($)" hint="All income sources combined">
            <input type="number" min="0" className={inputCls} placeholder="e.g. 8000"
              value={form.monthlyIncome} onChange={e => set('monthlyIncome', e.target.value)} />
          </Field>
          <Field label="Existing Assets" hint="Real estate, stocks, retirement, etc.">
            <input type="text" className={inputCls} placeholder="e.g. Primary home ($300k equity), 401k $80k"
              value={form.existingAssets} onChange={e => set('existingAssets', e.target.value)} />
          </Field>
          <Field label="Liabilities" hint="Mortgage, car loans, student debt, etc.">
            <input type="text" className={inputCls} placeholder="e.g. Primary mortgage $1,800/mo"
              value={form.liabilities} onChange={e => set('liabilities', e.target.value)} />
          </Field>
          <Field label="Credit Score Range">
            <select className={inputCls} value={form.creditScore} onChange={e => set('creditScore', e.target.value)}>
              <option value="">Select range...</option>
              {CREDIT_RANGES.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </Field>
          <Field label="Employment Type">
            <select className={inputCls} value={form.employmentType}
              onChange={e => set('employmentType', e.target.value as Module1Form['employmentType'])}>
              <option value="employee">W-2 Employee</option>
              <option value="self-employed">Self-Employed / Business Owner</option>
            </select>
          </Field>
        </div>
      </div>

      {!isDone && (
        <button onClick={handleAnalyze} disabled={!canAnalyze || isStreaming}
          className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-sm transition-all duration-200
            ${canAnalyze && !isStreaming
              ? 'bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-500/20'
              : 'bg-app-surface text-app-t3 cursor-not-allowed'}`}>
          <Sparkles size={16} />
          {isStreaming ? 'Analyzing Your Profile...' : 'Generate Investment Mission Statement'}
        </button>
      )}

      {(analysis || isStreaming || error) && (
        <div className="mt-6 bg-app-card border border-app-border rounded-2xl p-6">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-500 uppercase tracking-wider mb-4">
            <Sparkles size={12} /> Investment Mission Statement
          </div>
          <AnalysisDisplay text={analysis} isStreaming={isStreaming} error={error} />
        </div>
      )}

      {isDone && analysis && (
        <button onClick={() => onComplete(form, analysis)}
          className="mt-4 w-full flex items-center justify-center gap-2 py-3.5 rounded-xl
            bg-app-card hover:bg-app-surface border border-app-border hover:border-emerald-500/30
            text-app-text font-semibold text-sm transition-all duration-200">
          Continue to Location Intelligence <ArrowRight size={16} />
        </button>
      )}
    </div>
  )
}
