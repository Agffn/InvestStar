import { Check, Lock, ChevronRight, Sun, Moon } from 'lucide-react'
import { ModuleInfo } from '../types'

interface Props {
  modules: ModuleInfo[]
  currentModule: number
  completedModules: Set<number>
  theme: 'dark' | 'light'
  onToggleTheme: () => void
  onModuleClick: (id: number) => void
}

export default function ModuleNav({
  modules, currentModule, completedModules, theme, onToggleTheme, onModuleClick
}: Props) {
  return (
    <aside className="w-64 flex-shrink-0 bg-app-sidebar border-r border-app-border flex flex-col">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-app-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-sm">LP</span>
          </div>
          <div>
            <div className="text-app-text font-bold text-sm leading-tight">LandlordPath</div>
            <div className="text-app-t3 text-xs">Investment Planner</div>
          </div>
        </div>
      </div>

      {/* Progress */}
      <div className="px-6 py-4 border-b border-app-border">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-app-t3 uppercase tracking-wider">Progress</span>
          <span className="text-xs text-emerald-500 font-medium">
            {completedModules.size}/6
          </span>
        </div>
        <div className="h-1.5 bg-app-surface rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all duration-500"
            style={{ width: `${(completedModules.size / 6) * 100}%` }}
          />
        </div>
      </div>

      {/* Module List */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {modules.map((mod) => {
          const isCompleted = completedModules.has(mod.id)
          const isCurrent = mod.id === currentModule
          const isLocked = !isCompleted && mod.id > currentModule

          return (
            <button
              key={mod.id}
              onClick={() => !isLocked && onModuleClick(mod.id)}
              disabled={isLocked}
              className={`
                w-full flex items-center gap-3 px-3 py-3 rounded-lg text-left transition-all duration-150
                ${isCurrent
                  ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-500'
                  : isCompleted
                    ? 'hover:bg-app-surface text-app-text cursor-pointer border border-transparent'
                    : 'text-app-t3 cursor-not-allowed border border-transparent'
                }
              `}
            >
              <div className={`
                w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold
                ${isCurrent ? 'bg-emerald-500 text-white' : ''}
                ${isCompleted ? 'bg-emerald-500/20 text-emerald-500' : ''}
                ${isLocked ? 'bg-app-surface text-app-t3' : ''}
              `}>
                {isCompleted ? <Check size={12} /> : isLocked ? <Lock size={10} /> : mod.id}
              </div>

              <div className="min-w-0 flex-1">
                <div className={`text-sm font-medium truncate ${isCurrent ? 'text-emerald-500' : ''}`}>
                  {mod.shortName}
                </div>
                <div className={`text-xs truncate mt-0.5 ${isCurrent ? 'text-emerald-500/70' : 'text-app-t3'}`}>
                  {mod.role}
                </div>
              </div>

              {isCurrent && <ChevronRight size={14} className="text-emerald-500 flex-shrink-0" />}
            </button>
          )
        })}
      </nav>

      {/* Bottom: theme toggle + info */}
      <div className="px-4 py-4 border-t border-app-border space-y-3">
        <button
          onClick={onToggleTheme}
          className="w-full flex items-center justify-between px-3 py-2 rounded-lg
            bg-app-surface hover:bg-app-border border border-app-border
            text-app-t2 text-sm transition-colors"
        >
          <span>{theme === 'dark' ? 'Dark mode' : 'Light mode'}</span>
          {theme === 'dark'
            ? <Moon size={15} className="text-app-t2" />
            : <Sun size={15} className="text-emerald-500" />
          }
        </button>
        <p className="text-xs text-app-t3 px-1">Powered by Gemini 3 Flash Preview</p>
      </div>
    </aside>
  )
}
