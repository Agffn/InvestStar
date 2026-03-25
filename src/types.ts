export interface Module1Form {
  targetUnits: string
  netMonthlyIncome: string
  timeline: string
  liquidCapital: string
  existingAssets: string
  liabilities: string
  monthlyIncome: string
  creditScore: string
  employmentType: 'employee' | 'self-employed'
}

export interface Module2Form {
  city: string
  state: string
}

export interface AppData {
  module1Form?: Module1Form
  module2Form?: Module2Form
  module1Analysis?: string
  module2Analysis?: string
  module3Analysis?: string
  module4Analysis?: string
  module5Analysis?: string
  module6Analysis?: string
}

export interface ModuleInfo {
  id: number
  name: string
  role: string
  shortName: string
}

export const MODULES: ModuleInfo[] = [
  { id: 1, name: 'Goal & Financial Intake', shortName: 'Intake', role: 'Intake Architect' },
  { id: 2, name: 'Location Intelligence', shortName: 'Location', role: 'Market Research Director' },
  { id: 3, name: 'Financial Analysis', shortName: 'Financials', role: 'Chief Financial Officer' },
  { id: 4, name: 'Legal & Tax Strategy', shortName: 'Legal & Tax', role: 'Real Estate Attorney' },
  { id: 5, name: 'Banking & Financing', shortName: 'Financing', role: 'Mortgage Broker' },
  { id: 6, name: 'Your Action Plan', shortName: 'Action Plan', role: 'Real Estate Coach' },
]
