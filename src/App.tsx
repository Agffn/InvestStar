import { useState, useEffect } from 'react'
import { AppData, MODULES, Module1Form, Module2Form } from './types'
import ModuleNav from './components/ModuleNav'
import Module1_Intake from './modules/Module1_Intake'
import Module2_Location from './modules/Module2_Location'
import Module3_Financial from './modules/Module3_Financial'
import Module4_Legal from './modules/Module4_Legal'
import Module5_Banking from './modules/Module5_Banking'
import Module6_ActionPlan from './modules/Module6_ActionPlan'

type Theme = 'dark' | 'light'

export default function App() {
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem('lp-theme') as Theme) || 'dark'
  )
  const [currentModule, setCurrentModule] = useState(1)
  const [completedModules, setCompletedModules] = useState<Set<number>>(new Set())
  const [appData, setAppData] = useState<AppData>({})

  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.add('light')
    } else {
      document.documentElement.classList.remove('light')
    }
    localStorage.setItem('lp-theme', theme)
  }, [theme])

  function toggleTheme() {
    setTheme(t => (t === 'dark' ? 'light' : 'dark'))
  }

  function completeModule(
    moduleId: number,
    formData: Module1Form | Module2Form | null,
    analysis: string
  ) {
    setAppData(prev => {
      const next = { ...prev }
      if (moduleId === 1 && formData) next.module1Form = formData as Module1Form
      if (moduleId === 2 && formData) next.module2Form = formData as Module2Form
      if (moduleId === 1) next.module1Analysis = analysis
      if (moduleId === 2) next.module2Analysis = analysis
      if (moduleId === 3) next.module3Analysis = analysis
      if (moduleId === 4) next.module4Analysis = analysis
      if (moduleId === 5) next.module5Analysis = analysis
      if (moduleId === 6) next.module6Analysis = analysis
      return next
    })
    setCompletedModules(prev => new Set([...prev, moduleId]))
    if (moduleId < 6) setCurrentModule(moduleId + 1)
  }

  function renderModule() {
    switch (currentModule) {
      case 1: return <Module1_Intake appData={appData} onComplete={(f, a) => completeModule(1, f, a)} />
      case 2: return <Module2_Location appData={appData} onComplete={(f, a) => completeModule(2, f, a)} />
      case 3: return <Module3_Financial appData={appData} onComplete={(_, a) => completeModule(3, null, a)} />
      case 4: return <Module4_Legal appData={appData} onComplete={(_, a) => completeModule(4, null, a)} />
      case 5: return <Module5_Banking appData={appData} onComplete={(_, a) => completeModule(5, null, a)} />
      case 6: return <Module6_ActionPlan appData={appData} onComplete={(_, a) => completeModule(6, null, a)} />
      default: return null
    }
  }

  return (
    <div className="flex h-screen bg-app-bg overflow-hidden">
      <ModuleNav
        modules={MODULES}
        currentModule={currentModule}
        completedModules={completedModules}
        theme={theme}
        onToggleTheme={toggleTheme}
        onModuleClick={id => {
          if (completedModules.has(id) || id === currentModule) setCurrentModule(id)
        }}
      />
      <main className="flex-1 overflow-y-auto">
        {renderModule()}
      </main>
    </div>
  )
}
