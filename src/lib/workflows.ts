export type WorkflowDefinition = {
  slug: string;
  name: string;
  promptName: string;
  memoType: string;
  description: string;
  sections: string[];
};

export const workflowDefinitions: WorkflowDefinition[] = [
  {
    slug: "equity-snapshot",
    name: "Equity Snapshot",
    promptName: "Equity Snapshot",
    memoType: "One-page memo",
    description: "Fast first-pass company research workflow.",
    sections: [
      "Business description",
      "Revenue segments",
      "Geography",
      "Customers / end markets",
      "Business model",
      "Recent financial performance",
      "Balance sheet quality",
      "Capital allocation",
      "Management and ownership",
      "Competitors",
      "Bull case",
      "Bear case",
      "Key questions",
      "What would change my mind?"
    ]
  },
  {
    slug: "deep-dive",
    name: "Deep Dive",
    promptName: "Deep Dive",
    memoType: "Deep-dive memo",
    description: "Long-form research memo workflow.",
    sections: [
      "Executive summary",
      "Company overview",
      "Business quality",
      "Industry structure",
      "Competitive advantage",
      "Unit economics",
      "Revenue drivers",
      "Margin structure",
      "Balance sheet and liquidity",
      "Capital allocation",
      "Management assessment",
      "Historical financials",
      "Forward assumptions",
      "Valuation framework",
      "Variant perception",
      "Catalysts",
      "Risks",
      "Red flags",
      "Open diligence questions",
      "Final research view"
    ]
  },
  {
    slug: "earnings-analysis",
    name: "Earnings Analysis",
    promptName: "Earnings Call Analyst",
    memoType: "Earnings update",
    description: "Quarterly results, guidance, and transcript review.",
    sections: [
      "Headline result",
      "Revenue, margin, EPS, cash flow, and guidance changes",
      "Beat/miss versus expectations if provided",
      "Management tone",
      "New disclosures",
      "Segment trends",
      "Demand commentary",
      "Pricing, volume, mix, churn, backlog, bookings, or ARR where relevant",
      "Capex and working capital",
      "Guidance bridge",
      "Analyst questions",
      "Avoided questions",
      "Bullish evidence",
      "Bearish evidence",
      "Follow-up diligence checklist"
    ]
  },
  {
    slug: "red-team",
    name: "Red Team",
    promptName: "Red Team",
    memoType: "Red-team memo",
    description: "Thesis attack and downside pre-mortem.",
    sections: [
      "Fair restatement of thesis",
      "Strongest bear case",
      "Hidden assumptions",
      "Accounting risks",
      "Management credibility risks",
      "Competitive threats",
      "Cyclicality / leverage / dilution / regulatory risks",
      "Permanent impairment risks",
      "Falsifying evidence",
      "50% downside pre-mortem"
    ]
  },
  {
    slug: "portfolio-monitor",
    name: "Portfolio Monitor",
    promptName: "Portfolio Monitor",
    memoType: "One-page memo",
    description: "Classify new information by thesis impact.",
    sections: [
      "No thesis impact",
      "Minor thesis impact",
      "Major thesis impact",
      "Requires immediate review",
      "What changed",
      "What did not change",
      "Review date change"
    ]
  }
];

export function getWorkflowDefinition(slug: string) {
  return workflowDefinitions.find((workflow) => workflow.slug === slug) ?? null;
}

export function markdownSkeleton(workflow: WorkflowDefinition) {
  return [`# ${workflow.name}`, "", ...workflow.sections.flatMap((section) => [`## ${section}`, ""])].join("\n");
}
