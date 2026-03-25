import { useState } from 'react'
import { MapPin, ArrowRight, Sparkles } from 'lucide-react'
import { AppData, Module2Form } from '../types'
import { analyzeModule } from '../api'
import AnalysisDisplay from '../components/AnalysisDisplay'

interface Props {
  appData: AppData
  onComplete: (formData: Module2Form, analysis: string) => void
}

const US_STATES = [
  'Alabama','Alaska','Arizona','Arkansas','California','Colorado','Connecticut',
  'Delaware','Florida','Georgia','Hawaii','Idaho','Illinois','Indiana','Iowa',
  'Kansas','Kentucky','Louisiana','Maine','Maryland','Massachusetts','Michigan',
  'Minnesota','Mississippi','Missouri','Montana','Nebraska','Nevada','New Hampshire',
  'New Jersey','New Mexico','New York','North Carolina','North Dakota','Ohio',
  'Oklahoma','Oregon','Pennsylvania','Rhode Island','South Carolina','South Dakota',
  'Tennessee','Texas','Utah','Vermont','Virginia','Washington','West Virginia',
  'Wisconsin','Wyoming',
]

const inputCls = `w-full bg-app-input border border-app-border rounded-lg px-4 py-2.5
  text-app-text focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30
  transition-colors text-sm`

export default function Module2_Location({ appData, onComplete }: Props) {
  const [form, setForm] = useState<Module2Form>({ city: '', state: '' })
  const [analysis, setAnalysis] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [isDone, setIsDone] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const canAnalyze = form.city.trim() !== '' && form.state !== ''

  const handleAnalyze = async () => {
    setAnalysis(''); setIsStreaming(true); setIsDone(false); setError(null)
    try {
      await analyzeModule('module2',
        { formData: form, context: { module1Form: appData.module1Form } },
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
          <MapPin size={14} /> Module 2 · Market Research Director
        </div>
        <h1 className="text-3xl font-bold text-app-text mb-2">Location Intelligence</h1>
        <p className="text-app-t2">
          Deep market analysis of your target city — rental rates, property taxes, landlord laws,
          economic fundamentals, and an Investor Friendliness Score.
        </p>
      </div>

      {appData.module1Form && (
        <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4 mb-6">
          <div className="text-xs font-medium text-emerald-500 uppercase tracking-wider mb-2">
            Your Investment Profile
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-app-t2">
            <span><span className="text-app-t3">Target:</span> {appData.module1Form.targetUnits} units</span>
            <span><span className="text-app-t3">Income goal:</span> ${appData.module1Form.netMonthlyIncome}/unit</span>
            <span><span className="text-app-t3">Capital:</span> ${parseInt(appData.module1Form.liquidCapital).toLocaleString()}</span>
            <span><span className="text-app-t3">Timeline:</span> {appData.module1Form.timeline}</span>
          </div>
        </div>
      )}

      <div className="bg-app-card border border-app-border rounded-2xl p-6 mb-6">
        <h2 className="text-sm font-semibold text-app-t2 uppercase tracking-wider mb-5">Target Market</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-app-text mb-1.5">City</label>
            <input type="text" className={inputCls} placeholder="e.g. Austin"
              value={form.city} onChange={e => setForm(p => ({ ...p, city: e.target.value }))} />
          </div>
          <div>
            <label className="block text-sm font-medium text-app-text mb-1.5">State</label>
            <select className={inputCls} value={form.state}
              onChange={e => setForm(p => ({ ...p, state: e.target.value }))}>
              <option value="">Select state...</option>
              {US_STATES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
      </div>

      {!isDone && (
        <button onClick={handleAnalyze} disabled={!canAnalyze || isStreaming}
          className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-sm transition-all duration-200
            ${canAnalyze && !isStreaming
              ? 'bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-500/20'
              : 'bg-app-surface text-app-t3 cursor-not-allowed'}`}>
          <Sparkles size={16} />
          {isStreaming
            ? `Analyzing ${form.city}${form.city && form.state ? ', ' : ''}${form.state}...`
            : 'Generate Market Intelligence Report'}
        </button>
      )}

      {(analysis || isStreaming || error) && (
        <div className="mt-6 bg-app-card border border-app-border rounded-2xl p-6">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-500 uppercase tracking-wider mb-4">
            <Sparkles size={12} /> Market Intelligence Report — {form.city}, {form.state}
          </div>
          <AnalysisDisplay text={analysis} isStreaming={isStreaming} error={error} />
        </div>
      )}

      {isDone && analysis && (
        <button onClick={() => onComplete(form, analysis)}
          className="mt-4 w-full flex items-center justify-center gap-2 py-3.5 rounded-xl
            bg-app-card hover:bg-app-surface border border-app-border hover:border-emerald-500/30
            text-app-text font-semibold text-sm transition-all duration-200">
          Continue to Financial Analysis <ArrowRight size={16} />
        </button>
      )}
    </div>
  )
}
