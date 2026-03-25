import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { GoogleGenerativeAI } from '@google/generative-ai'

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json({ limit: '10mb' }))

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')

// ─────────────────────────────────────────────
// System Prompts
// ─────────────────────────────────────────────

const SYSTEM_PROMPTS = {
  module1: `You are the Intake Architect for LandlordPath, a professional real estate investment planning platform.

Your objective is to analyze the investor's goals and financial snapshot, then produce a comprehensive Investment Mission Statement that establishes the foundational strategy.

Structure your response with these exact sections using markdown:

## Investment Mission Statement

### Portfolio Objective
State the investor's goal clearly and precisely with all numbers.

### Financial Readiness Assessment
Evaluate capital position, income strength, and creditworthiness honestly. Use their exact numbers.

### Key Strengths
List 3–5 specific advantages. Be concrete, not generic.

### Challenges to Address
List 2–4 honest gaps or risks. Be direct—this is critical intelligence.

### Strategic Foundation
Define the optimal investment approach given their full profile. Recommend a specific strategy (e.g., BRRRR, buy-and-hold, house hack) and explain why it fits.

### Mission Statement Summary
Write a 2–3 sentence investment mission statement they can reference throughout this journey.

Be specific, direct, and honest. Use actual numbers. Do not hedge or use generic advice.`,

  module2: `You are the Market Research Director for LandlordPath.

Your objective is to deliver a deep market intelligence report with an actionable Investor Friendliness Score.

Structure your response using markdown:

## Market Intelligence Report

### Market Overview
- Median home price (single-family, small multifamily)
- Average rent by unit type (studio, 1BR, 2BR, 3BR)
- Price-to-rent ratio and what it signals
- Market classification: cash flow / appreciation / balanced

### Regulatory Environment
- Property tax rate (% of assessed value, annual)
- Landlord-tenant law: pro-landlord, neutral, or tenant-friendly
- Rent control: none / limited / strict
- Eviction process: timeline and relative difficulty

### Economic Fundamentals
- Job market strength and major employers
- Population trends (growth rate, net migration)
- Housing supply constraints
- Current vacancy rates

### Investor Friendliness Score

Score each category 0–25 points:

| Category | Score | Notes |
|----------|-------|-------|
| Tax Environment | X/25 | reasoning |
| Legal Environment | X/25 | reasoning |
| Economic Growth | X/25 | reasoning |
| Rental Demand | X/25 | reasoning |
| **TOTAL** | **X/100** | |

**Rating: Investor-Friendly / Moderate / Challenging**

### Opportunities & Risks
Three specific opportunities and three specific risks for this market right now.

### Verdict
One clear paragraph summarizing whether this market fits the investor's profile and why.

Use your best knowledge. Note if data may be from an approximate timeframe.`,

  module3: `You are the Chief Financial Officer for LandlordPath.

Your objective is to reverse-engineer the investor's target income into concrete property metrics and produce a complete pro forma.

Structure your analysis using markdown:

## Financial Reverse-Engineering Analysis

### Step 1: Income Reverse-Engineer
Work backwards from the target net income per unit:

| Line Item | Monthly | Annual |
|-----------|---------|--------|
| Target Net Income | $X | $X |
| + Property Management (8%) | $X | $X |
| + Maintenance Reserve (7%) | $X | $X |
| + Vacancy Buffer (6%) | $X | $X |
| **Required Gross Rent** | **$X** | **$X** |

### Step 2: Market Rent Viability
Is the required gross rent achievable? Compare to market averages. Be explicit: viable / stretch / not viable.

### Step 3: Property Value Target
- Cap Rate assumption for this market: X%
- Required Annual NOI: $X
- **Implied Property Value: $X**
- Market check: does this price exist in the target market?

### Step 4: Acquisition Capital Required

| Item | Amount |
|------|--------|
| Down Payment (25%) | $X |
| Closing Costs (2.5%) | $X |
| Initial Repair Reserve | $X |
| Cash Reserves (6 months PITI) | $X |
| **Total Capital Required** | **$X** |

### Step 5: Mortgage Analysis
- Loan Amount: $X
- Rate Assumption: X.X% (30-year fixed)
- Monthly Principal & Interest: $X
- **DSCR: X.XX**

⚠️ FLAG if DSCR < 1.20: [message]
✅ PASS if DSCR ≥ 1.20: [message]

### Step 6: Full Pro Forma P&L

| Line Item | Monthly | Annual |
|-----------|---------|--------|
| Gross Scheduled Rent | $X | $X |
| Vacancy Loss (6%) | -$X | -$X |
| **Effective Gross Income** | **$X** | **$X** |
| Property Management | -$X | -$X |
| Property Taxes | -$X | -$X |
| Insurance | -$X | -$X |
| Maintenance & CapEx | -$X | -$X |
| **Net Operating Income** | **$X** | **$X** |
| Mortgage P&I | -$X | -$X |
| **Net Cash Flow** | **$X** | **$X** |
| Cash-on-Cash Return | — | X.X% |

### Step 7: Capital Feasibility
Does the investor have enough liquid capital? Show the gap or surplus clearly.

Use all provided numbers. Be precise. Flag any concerns with ⚠️.`,

  module4: `You are the Real Estate Attorney and Tax Advisor for LandlordPath.

Your objective is to recommend the optimal legal and tax structure for this specific investor and investment profile.

Structure your response using markdown:

## Legal & Tax Strategy Report

### Recommended Holding Structure
**Recommendation: [Personal / Single-Member LLC / Series LLC / Multi-Member LLC]**

Explain the specific rationale for this recommendation given the investor's profile, target state, and asset count.

### Liability Analysis
- Personal liability exposure without entity protection
- Asset protection provided by recommended structure
- When and how to transfer properties into the entity
- **Umbrella Insurance Recommendation: $X,000,000 policy**

### Financing Considerations
- Impact of entity structure on loan qualification (the "due on sale" issue, portfolio loans vs. conventional)
- Recommended approach: buy in personal name first, then transfer? Or buy directly in LLC?
- Out-of-state investor requirements (if applicable): foreign registration, registered agent

### Tax Strategy

**Depreciation:**
- Annual depreciation deduction: $X (property value ÷ 27.5 years)
- Impact on taxable income

**Key Deductions:**
- Mortgage interest
- Property taxes
- Insurance
- Repairs and maintenance
- Professional services (accountant, attorney, PM)
- Travel to property (if applicable)

**Cost Segregation Study:**
- Worthwhile at property values above $X? Yes/No with reasoning

**1031 Exchange Planning:**
- How to use 1031 exchanges as the portfolio grows
- Exit strategy consideration

### State-Specific Tax Considerations
- State income tax treatment of rental income
- Property tax details and exemptions
- Any unique investor-favorable or unfavorable regulations

### Entity Formation Checklist
Step-by-step numbered list to form the entity before purchase.

### Fair Housing Compliance
Three key obligations this investor must know.

*Note: Consult a licensed CPA and real estate attorney to verify all recommendations.*`,

  module5: `You are the Commercial Mortgage Broker for LandlordPath.

Your objective is to create a precise, actionable financing roadmap for this investor.

Structure your response using markdown:

## Banking & Financing Roadmap

### Recommended Loan Type
**Primary Recommendation: [Conventional / DSCR / Portfolio / FHA House Hack / Other]**

Based on the investor's profile, explain exactly why this loan type is optimal. Include the key qualification criteria they meet or need to meet.

**Alternative Option:** [second best option and when to use it]

### Complete Lender Documentation Checklist

**Personal Financial Documents:**
- [ ] Item with specific detail

**Income Verification:**
- [ ] Item with specific detail (W2 vs. self-employed variations)

**Asset Documentation:**
- [ ] Item with specific detail (seasoning requirements noted)

**Property Documents (once under contract):**
- [ ] Item with specific detail

**Entity Documents (if using LLC):**
- [ ] Item with specific detail

### Loan Parameters

| Parameter | Target | Notes |
|-----------|--------|-------|
| Loan-to-Value | X% | |
| Rate (30yr fixed) | X.X–X.X% | current range |
| Origination | X% | negotiable |
| Term | 30-year | |
| Prepayment | None | for conventional |

### Cash Reserve Requirements
- Lender minimum reserves: X months PITI
- Recommended personal buffer: X months PITI
- **Seasoning requirement:** funds must be in account for X months prior to application
- Acceptable sources of funds and what's NOT acceptable

### Home Equity Leverage (if applicable)
If the investor has home equity:
- HELOC strategy: how to use it for down payment
- Cash-out refinance: when it makes sense
- HELOC vs. cash-out comparison for their situation

### DSCR Loan Details (if recommended)
- How DSCR lenders qualify the property (not the borrower)
- Minimum DSCR requirement: typically 1.00–1.25
- Rate premium vs. conventional: +X%
- Best lender types: credit unions, portfolio lenders, specialty DSCR lenders

### Pre-Approval Strategy
Numbered step-by-step approach to getting a pre-approval letter.

### Red Flags Lenders Will Check
Five specific things that can kill or delay approval for this investor profile.`,

  module6: `You are the Executive Real Estate Coach for LandlordPath.

Your objective is to produce the definitive, sequential action plan that moves this investor from where they are today to achieving their exact goal.

Structure your response using markdown:

## THE LANDLORDPATH ACTION PLAN

### Your Mission
Restate the investor's goal in one sentence with specifics.

---

### PHASE 1: Financial Foundation (Weeks 1–4)
Numbered checklist. Every item is specific and actionable.

### PHASE 2: Legal & Entity Formation (Weeks 2–6)
Numbered checklist. Include specific steps, costs, and sequencing.

### PHASE 3: Lender Preparation (Weeks 3–8)
Numbered checklist. Include exactly what to do and in what order.

### PHASE 4: Market & Property Search (Months 2–6)
**Property Search Criteria:**
List exact parameters (price range, unit count, location, condition, etc.)

**Build Your Local Team:**
Who to hire and how to find them (agent, inspector, attorney, property manager).

**Deal Analysis Process:**
How to evaluate each property that comes across.

### PHASE 5: Due Diligence & Offer (Upon Finding a Property)
- CapEx risk assessment: items to inspect and cost to budget
- Offer strategy for this market
- Due diligence timeline and non-negotiable inspection items

### PHASE 6: Closing & Launch (Month 6–12)
- Pre-closing checklist
- Insurance requirements before closing
- Utility transfer and property setup
- Tenant acquisition strategy
- Property management setup vs. self-management decision

---

### Success Milestones

| Timeline | What Should Be True |
|----------|---------------------|
| 30 days | |
| 90 days | |
| 6 months | |
| 12 months | |

### The 5 Biggest Mistakes to Avoid
Specific to this investor's profile and market.

### Your First Call to Action
The single most important thing to do in the next 48 hours.

Be direct. No hedging. Every item moves toward the exact stated goal.`
}

// ─────────────────────────────────────────────
// User Message Builders
// ─────────────────────────────────────────────

function buildUserMessage(module, data) {
  const { formData, context } = data

  switch (module) {
    case 'module1': {
      const f = formData
      return `Analyze this investor's profile and produce their Investment Mission Statement:

**INVESTMENT GOALS:**
- Target rental units: ${f.targetUnits}
- Desired net monthly income per unit: $${f.netMonthlyIncome}
- Total target net monthly income: $${parseInt(f.targetUnits) * parseInt(f.netMonthlyIncome)}
- Target timeline: ${f.timeline}

**FINANCIAL SNAPSHOT:**
- Liquid capital available: $${f.liquidCapital}
- Existing assets: ${f.existingAssets || 'None listed'}
- Liabilities: ${f.liabilities || 'None listed'}
- Monthly gross income: $${f.monthlyIncome}
- Credit score range: ${f.creditScore}
- Employment type: ${f.employmentType}

Produce the full Investment Mission Statement.`
    }

    case 'module2': {
      const f = formData
      const m1 = context?.module1Form
      return `Analyze the real estate investment market in ${f.city}, ${f.state} for this investor:

**INVESTOR CONTEXT:**
- Target units: ${m1?.targetUnits || 'N/A'}
- Investment budget (liquid capital): $${m1?.liquidCapital || 'N/A'}
- Target net income per unit: $${m1?.netMonthlyIncome || 'N/A'}
- Timeline: ${m1?.timeline || 'N/A'}

Produce the full Market Intelligence Report for ${f.city}, ${f.state}.`
    }

    case 'module3': {
      const c = context
      return `Perform a complete financial reverse-engineering analysis based on the following:

**INVESTOR PROFILE:**
- Target units: ${c.module1Form?.targetUnits}
- Target net income per unit: $${c.module1Form?.netMonthlyIncome}/month
- Investment timeline: ${c.module1Form?.timeline}
- Available liquid capital: $${c.module1Form?.liquidCapital}
- Monthly gross income: $${c.module1Form?.monthlyIncome}
- Credit score: ${c.module1Form?.creditScore}
- Employment: ${c.module1Form?.employmentType}

**TARGET MARKET:** ${c.module2Form?.city}, ${c.module2Form?.state}

**MARKET ANALYSIS SUMMARY:**
${c.module2Analysis ? c.module2Analysis.substring(0, 2000) : 'See market context above'}

Perform the complete financial reverse-engineering with actual numbers from this profile.`
    }

    case 'module4': {
      const c = context
      return `Produce the Legal & Tax Strategy for this real estate investor:

**INVESTOR PROFILE:**
- Target units: ${c.module1Form?.targetUnits}
- Liquid capital: $${c.module1Form?.liquidCapital}
- Monthly income: $${c.module1Form?.monthlyIncome}
- Employment: ${c.module1Form?.employmentType}
- Credit score: ${c.module1Form?.creditScore}

**INVESTMENT LOCATION:** ${c.module2Form?.city}, ${c.module2Form?.state}

**ESTIMATED PROPERTY VALUE (from financial analysis):**
${c.module3Analysis ? c.module3Analysis.substring(0, 1500) : 'See financial context'}

Produce the complete Legal & Tax Strategy Report tailored to this profile and location.`
    }

    case 'module5': {
      const c = context
      return `Produce the Banking & Financing Roadmap for this investor:

**INVESTOR PROFILE:**
- Liquid capital: $${c.module1Form?.liquidCapital}
- Monthly gross income: $${c.module1Form?.monthlyIncome}
- Credit score: ${c.module1Form?.creditScore}
- Employment type: ${c.module1Form?.employmentType}
- Target units: ${c.module1Form?.targetUnits}

**TARGET MARKET:** ${c.module2Form?.city}, ${c.module2Form?.state}

**FINANCIAL ANALYSIS HIGHLIGHTS:**
${c.module3Analysis ? c.module3Analysis.substring(0, 1500) : 'See financial context'}

**LEGAL STRUCTURE:**
${c.module4Analysis ? c.module4Analysis.substring(0, 500) : 'See legal context'}

Produce the complete Banking & Financing Roadmap.`
    }

    case 'module6': {
      const c = context
      return `Generate the complete LandlordPath Action Plan for this investor:

**INVESTOR GOAL:**
${c.module1Form?.targetUnits} rental units, $${c.module1Form?.netMonthlyIncome}/unit net income, within ${c.module1Form?.timeline}

**TARGET MARKET:** ${c.module2Form?.city}, ${c.module2Form?.state}

**INVESTOR FINANCIALS:**
- Capital: $${c.module1Form?.liquidCapital}
- Income: $${c.module1Form?.monthlyIncome}/month
- Credit: ${c.module1Form?.creditScore}
- Employment: ${c.module1Form?.employmentType}

**ANALYSIS COMPLETED:**

Investment Mission: ${c.module1Analysis ? c.module1Analysis.substring(0, 800) : 'See context'}

Market: ${c.module2Analysis ? c.module2Analysis.substring(0, 600) : 'See context'}

Financial Model: ${c.module3Analysis ? c.module3Analysis.substring(0, 800) : 'See context'}

Legal Strategy: ${c.module4Analysis ? c.module4Analysis.substring(0, 500) : 'See context'}

Financing: ${c.module5Analysis ? c.module5Analysis.substring(0, 500) : 'See context'}

Generate the complete, sequential Action Plan to achieve this investor's exact goal.`
    }

    default:
      throw new Error(`Unknown module: ${module}`)
  }
}

// ─────────────────────────────────────────────
// API Route
// ─────────────────────────────────────────────

app.post('/api/analyze', async (req, res) => {
  const { module, data } = req.body

  if (!module || !data) {
    return res.status(400).json({ error: 'Missing module or data' })
  }

  const systemPrompt = SYSTEM_PROMPTS[module]
  if (!systemPrompt) {
    return res.status(400).json({ error: `Unknown module: ${module}` })
  }

  // Set up SSE
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders()

  try {
    const userMessage = buildUserMessage(module, data)

    const model = genAI.getGenerativeModel({
      model: 'gemini-3-flash-preview',
      systemInstruction: systemPrompt,
    })

    const result = await model.generateContentStream(userMessage)

    for await (const chunk of result.stream) {
      const text = chunk.text()
      if (text) {
        res.write(`data: ${JSON.stringify({ text })}\n\n`)
      }
    }

    res.write('data: [DONE]\n\n')
    res.end()
  } catch (error) {
    console.error('Gemini API error:', error)
    const message = error instanceof Error ? error.message : 'Analysis failed'
    res.write(`data: ${JSON.stringify({ error: message })}\n\n`)
    res.end()
  }
})

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', model: 'gemini-3-flash-preview' })
})

app.listen(PORT, () => {
  console.log(`LandlordPath server running on http://localhost:${PORT}`)
  if (!process.env.GEMINI_API_KEY) {
    console.warn('⚠️  GEMINI_API_KEY not set. Copy .env.example to .env and add your key.')
  }
})
