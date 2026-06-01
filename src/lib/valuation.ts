export type ValuationAssumptions = {
  revenue: number;
  revenueGrowth: number;
  grossMargin: number;
  operatingMargin: number;
  taxRate: number;
  reinvestmentRate: number;
  workingCapitalRate: number;
  discountRate: number;
  terminalGrowth: number;
  exitMultiple: number;
  shareCount: number;
  netDebt: number;
};

export type ValuationCase = {
  label: "Bear" | "Base" | "Bull";
  equityValue: number;
  valuePerShare: number;
  terminalValue: number;
  yearFiveRevenue: number;
  yearFiveFreeCashFlow: number;
  assumptions: ValuationAssumptions;
};

export type ValuationResult = {
  cases: ValuationCase[];
  sensitivity: Array<{
    discountRate: number;
    operatingMargin: number;
    valuePerShare: number;
  }>;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function caseAssumptions(base: ValuationAssumptions, label: ValuationCase["label"]): ValuationAssumptions {
  if (label === "Base") return base;

  const direction = label === "Bull" ? 1 : -1;
  return {
    ...base,
    revenueGrowth: clamp(base.revenueGrowth + direction * 0.03, -0.5, 0.6),
    operatingMargin: clamp(base.operatingMargin + direction * 0.03, -0.5, 0.8),
    discountRate: clamp(base.discountRate - direction * 0.01, 0.03, 0.4),
    terminalGrowth: clamp(base.terminalGrowth + direction * 0.005, -0.05, 0.08),
    exitMultiple: clamp(base.exitMultiple + direction * 2, 1, 50)
  };
}

function runCase(label: ValuationCase["label"], assumptions: ValuationAssumptions): ValuationCase {
  let revenue = assumptions.revenue;
  let presentValueOfCashFlows = 0;
  let yearFiveFreeCashFlow = 0;

  for (let year = 1; year <= 5; year += 1) {
    revenue *= 1 + assumptions.revenueGrowth;
    const operatingIncome = revenue * assumptions.operatingMargin;
    const nopat = operatingIncome * (1 - assumptions.taxRate);
    const reinvestment = revenue * assumptions.reinvestmentRate;
    const workingCapital = revenue * assumptions.workingCapitalRate;
    const freeCashFlow = nopat - reinvestment - workingCapital;
    presentValueOfCashFlows += freeCashFlow / Math.pow(1 + assumptions.discountRate, year);
    yearFiveFreeCashFlow = freeCashFlow;
  }

  const terminalGrowthValue =
    assumptions.discountRate > assumptions.terminalGrowth
      ? (yearFiveFreeCashFlow * (1 + assumptions.terminalGrowth)) /
        (assumptions.discountRate - assumptions.terminalGrowth)
      : 0;
  const exitMultipleValue = revenue * assumptions.exitMultiple;
  const terminalValue = Math.max(terminalGrowthValue, exitMultipleValue);
  const discountedTerminalValue = terminalValue / Math.pow(1 + assumptions.discountRate, 5);
  const enterpriseValue = presentValueOfCashFlows + discountedTerminalValue;
  const equityValue = enterpriseValue - assumptions.netDebt;
  const valuePerShare = assumptions.shareCount > 0 ? equityValue / assumptions.shareCount : 0;

  return {
    label,
    equityValue,
    valuePerShare,
    terminalValue,
    yearFiveRevenue: revenue,
    yearFiveFreeCashFlow,
    assumptions
  };
}

export function calculateValuation(base: ValuationAssumptions): ValuationResult {
  const cases: ValuationCase[] = (["Bear", "Base", "Bull"] as const).map((label) =>
    runCase(label, caseAssumptions(base, label))
  );

  const sensitivity = [base.discountRate - 0.02, base.discountRate, base.discountRate + 0.02].flatMap(
    (discountRate) =>
      [base.operatingMargin - 0.03, base.operatingMargin, base.operatingMargin + 0.03].map(
        (operatingMargin) => ({
          discountRate: clamp(discountRate, 0.03, 0.4),
          operatingMargin: clamp(operatingMargin, -0.5, 0.8),
          valuePerShare: runCase("Base", {
            ...base,
            discountRate: clamp(discountRate, 0.03, 0.4),
            operatingMargin: clamp(operatingMargin, -0.5, 0.8)
          }).valuePerShare
        })
      )
  );

  return { cases, sensitivity };
}

export function percentToNumber(value: FormDataEntryValue | null, fallback: number) {
  if (typeof value !== "string" || value.trim() === "") return fallback;
  return Number(value) / 100;
}
