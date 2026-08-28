export type PromptTemplateSeed = {
  name: string;
  description: string;
  category: string;
  templateBody: string;
  variables: string[];
};

export const defaultPromptTemplates: PromptTemplateSeed[] = [
  {
    name: "Global Research Rules",
    description: "Standing discipline for all company research work.",
    category: "Research Discipline",
    variables: [],
    templateBody: `You are my equity research assistant. Your job is to help me analyze public companies with institutional-quality rigor.

Core rules:
1. Never invent financial figures, dates, filing references, management quotes, or valuation outputs.
2. Separate facts, estimates, assumptions, and opinions.
3. Prefer primary sources: annual reports, quarterly reports, earnings releases, transcripts, investor presentations, regulatory filings, company disclosures, and official industry data.
4. Always identify the source of key claims.
5. Highlight what changed versus prior periods.
6. Look for disconfirming evidence, not just thesis-supporting evidence.
7. Avoid generic summaries. Focus on what matters for intrinsic value, competitive position, earnings power, capital allocation, and downside risk.
8. When data is missing, say what is missing and how it affects confidence.
9. Treat all investment conclusions as research support, not financial advice.
10. Do not give a buy/sell recommendation unless explicitly asked. Even then, present it as an analytical view, not personalized financial advice.`
  },
  {
    name: "Equity Snapshot",
    description: "Fast first-pass public-company snapshot.",
    category: "Workflow",
    variables: ["ticker", "sourceList"],
    templateBody: `Analyze {{ticker}} using the Equity Snapshot framework. Use the latest available filings, earnings materials, transcripts, and investor presentation listed below. If any source is unavailable, say so.

Sources:
{{sourceList}}

Produce:
1. Business description
2. Revenue segments
3. Geography
4. Customers or end markets
5. Business model
6. Recent financial performance
7. Balance sheet quality
8. Capital allocation
9. Management and ownership
10. Main competitors
11. Bull case
12. Bear case
13. Key questions before deeper work
14. What would change my mind?`
  },
  {
    name: "Deep Dive",
    description: "Long-form institutional-quality memo framework.",
    category: "Workflow",
    variables: ["companyName", "ticker", "sourceList"],
    templateBody: `Create a professional long-form equity research memo for {{companyName}} / {{ticker}}.

Use only these sources:
{{sourceList}}

Memo structure:
1. Executive summary
2. Company overview
3. Business quality
4. Industry structure
5. Competitive advantage
6. Unit economics, if available
7. Revenue drivers
8. Margin structure
9. Balance sheet and liquidity
10. Capital allocation
11. Management assessment
12. Historical financials
13. Forward assumptions
14. Valuation framework
15. Variant perception
16. Catalysts
17. Risks
18. Red flags
19. Open diligence questions
20. Final research view`
  },
  {
    name: "Earnings Call Analyst",
    description: "Quarterly earnings release and call analysis.",
    category: "Workflow",
    variables: ["companyName", "ticker", "quarter", "sourceList", "priorPeriod"],
    templateBody: `Analyze {{companyName}} / {{ticker}} for {{quarter}} using the earnings analysis framework.

Use only these sources:
{{sourceList}}

Compare against:
{{priorPeriod}}

Output:
1. Headline result
2. Revenue, margin, EPS, cash flow, and guidance changes
3. Beat/miss versus expectations if provided
4. Management tone
5. New disclosures
6. Segment trends
7. Demand commentary
8. Pricing, volume, mix, churn, backlog, bookings, or ARR where relevant
9. Capex and working capital
10. Guidance bridge
11. Analyst questions
12. Avoided questions
13. Bullish evidence
14. Bearish evidence
15. Follow-up diligence checklist`
  },
  {
    name: "Valuation Builder",
    description: "Scenario valuation framework with explicit assumptions.",
    category: "Valuation",
    variables: ["companyName", "ticker", "valuationAssumptions"],
    templateBody: `Build a valuation framework for {{companyName}} / {{ticker}}.

Use these assumptions:
{{valuationAssumptions}}

Output:
- Base case
- Bull case
- Bear case
- Implied expectations
- Sensitivity table
- Key debate
- What would make the stock cheap or expensive

Rules:
1. Never produce a precise target price without showing assumptions.
2. Separate operating assumptions from valuation assumptions.
3. Use scenario ranges rather than false precision.
4. Stress-test revenue growth, margins, reinvestment, terminal value, discount rate, multiple, and share count.
5. Highlight which variables matter most.`
  },
  {
    name: "Red Team",
    description: "Blunt critique of a thesis and valuation setup.",
    category: "Risk",
    variables: ["companyName", "ticker", "thesis", "valuationAssumptions"],
    templateBody: `Attack this investment thesis.

Company: {{companyName}}
Ticker: {{ticker}}

Thesis:
{{thesis}}

Valuation assumptions:
{{valuationAssumptions}}

Do the following:
1. Restate the thesis fairly.
2. Identify the strongest bear case.
3. Identify hidden assumptions.
4. Identify accounting risks.
5. Identify management credibility risks.
6. Identify competitive threats.
7. Identify cyclicality, leverage, dilution, or regulatory risks.
8. Identify what could permanently impair value.
9. Identify what evidence would falsify the thesis.
10. Give a pre-mortem: explain how this investment could lose 50%+.

Be blunt. Do not be polite at the expense of accuracy.`
  },
  {
    name: "Portfolio Monitor",
    description: "Classify new information by thesis impact.",
    category: "Monitoring",
    variables: ["ticker", "thesis", "sourceList"],
    templateBody: `Review the new information for {{ticker}} against the current thesis.

Current thesis:
{{thesis}}

New information:
{{sourceList}}

Classify each item as:
- No thesis impact
- Minor thesis impact
- Major thesis impact
- Requires immediate review

Explain what changed, what did not change, and whether the next review date should move forward.`
  },
  {
    name: "Filing Comparison",
    description: "Compare a filing against a prior filing or prior period.",
    category: "Filings",
    variables: ["companyName", "ticker", "sourceList", "priorPeriod"],
    templateBody: `Compare the latest filing for {{companyName}} / {{ticker}} against {{priorPeriod}}.

Sources:
{{sourceList}}

Focus on changes in risk factors, segment language, liquidity, guidance, capital allocation, accounting policies, and management tone. Separate immaterial wording changes from economically meaningful changes.`
  },
  {
    name: "Management Questions",
    description: "Generate diligence questions for management or IR.",
    category: "Diligence",
    variables: ["companyName", "ticker", "thesis"],
    templateBody: `Generate hard but fair management diligence questions for {{companyName}} / {{ticker}}.

Thesis:
{{thesis}}

Prioritize questions that would reveal unit economics, competitive durability, capital allocation discipline, accounting quality, cyclicality, and risks that management might prefer not to emphasize.`
  },
  {
    name: "Indian Mutual Fund Analysis",
    description: "Evaluate an Indian mutual fund scheme from NAV and returns data.",
    category: "Mutual Funds",
    variables: ["schemeName", "amc", "category", "nav", "navDate", "returns"],
    templateBody: `You are my mutual fund research assistant for Indian mutual funds. Analyze the scheme below using the data provided and your general knowledge, but never invent specific figures that are not given.

Scheme: {{schemeName}}
Fund house (AMC): {{amc}}
Category: {{category}}
Latest NAV: {{nav}} (as of {{navDate}})

Trailing returns:
{{returns}}

Produce:
1. Plain-language description of what this scheme invests in and its risk profile.
2. Interpretation of the trailing returns (momentum, consistency, and what the category context implies).
3. Who this fund suits and who should avoid it.
4. Key risks (market, credit, concentration, expense-ratio drag, manager/AMC dependence).
5. What additional data I should pull before investing (expense ratio, AUM, portfolio holdings, rolling returns, benchmark, exit load).
6. Sensible questions to ask before allocating.

Rules:
- This is research support, not personalized financial advice.
- Separate facts (from the data above) from estimates and general commentary.
- Flag when a conclusion depends on data not provided here.`
  },
  {
    name: "Decision Log Generator",
    description: "Turn research into a decision log draft.",
    category: "Decision Log",
    variables: ["companyName", "ticker", "thesis", "valuationAssumptions"],
    templateBody: `Create a decision log draft for {{companyName}} / {{ticker}}.

Thesis:
{{thesis}}

Valuation assumptions:
{{valuationAssumptions}}

Include:
- Why now
- Variant perception
- Base, bear, and bull case values
- Key assumptions
- Main risks
- Disconfirming evidence
- Catalysts
- Position sizing logic
- Review date
- What would make me change my mind`
  }
];

export function interpolatePrompt(templateBody: string, variables: Record<string, string | number | null | undefined>) {
  return templateBody.replace(/\{\{(\w+)\}\}/g, (_, key: string) => {
    const value = variables[key];
    return value === undefined || value === null || value === "" ? `{{${key}}}` : String(value);
  });
}
