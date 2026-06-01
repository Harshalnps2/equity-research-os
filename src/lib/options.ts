export const companyStatuses = ["Watchlist", "Researching", "Owned", "Avoid", "Sold"] as const;

export const documentTypes = [
  "10-K",
  "10-Q",
  "8-K",
  "Proxy",
  "Earnings release",
  "Earnings transcript",
  "Investor presentation",
  "Historical financials",
  "News article",
  "Competitor material",
  "Other"
] as const;

export const memoTypes = [
  "One-page memo",
  "Deep-dive memo",
  "Earnings update",
  "Red-team memo",
  "Valuation note"
] as const;

export const workflowTypes = [
  "Equity Snapshot",
  "Deep Dive",
  "Earnings Analysis",
  "Valuation Builder",
  "Red Team",
  "Portfolio Monitor"
] as const;

export const thesisImpactOptions = [
  "No thesis impact",
  "Minor thesis impact",
  "Major thesis impact",
  "Requires immediate review"
] as const;
