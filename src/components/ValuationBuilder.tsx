"use client";

import { useMemo, useState } from "react";
import type { Company } from "@/lib/db/repository";
import { calculateValuation, type ValuationAssumptions } from "@/lib/valuation";

const initialAssumptions: ValuationAssumptions = {
  revenue: 1000,
  revenueGrowth: 0.08,
  grossMargin: 0.62,
  operatingMargin: 0.18,
  taxRate: 0.21,
  reinvestmentRate: 0.04,
  workingCapitalRate: 0.01,
  discountRate: 0.1,
  terminalGrowth: 0.025,
  exitMultiple: 4,
  shareCount: 100,
  netDebt: 0
};

const fields: Array<{
  key: keyof ValuationAssumptions;
  label: string;
  kind: "number" | "percent";
  step: string;
}> = [
  { key: "revenue", label: "Revenue", kind: "number", step: "10" },
  { key: "revenueGrowth", label: "Revenue growth", kind: "percent", step: "0.5" },
  { key: "grossMargin", label: "Gross margin", kind: "percent", step: "0.5" },
  { key: "operatingMargin", label: "Operating margin", kind: "percent", step: "0.5" },
  { key: "taxRate", label: "Tax rate", kind: "percent", step: "0.5" },
  { key: "reinvestmentRate", label: "Reinvestment / capex", kind: "percent", step: "0.5" },
  { key: "workingCapitalRate", label: "Working capital", kind: "percent", step: "0.5" },
  { key: "discountRate", label: "Discount rate", kind: "percent", step: "0.5" },
  { key: "terminalGrowth", label: "Terminal growth", kind: "percent", step: "0.25" },
  { key: "exitMultiple", label: "Exit multiple", kind: "number", step: "0.5" },
  { key: "shareCount", label: "Share count", kind: "number", step: "1" },
  { key: "netDebt", label: "Net debt / cash", kind: "number", step: "10" }
];

function displayValue(value: number, kind: "number" | "percent") {
  return kind === "percent" ? +(value * 100).toFixed(2) : +value.toFixed(2);
}

function saveValue(value: string, kind: "number" | "percent") {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return 0;
  return kind === "percent" ? parsed / 100 : parsed;
}

function fmt(value: number) {
  return value.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

export function ValuationBuilder({ companies }: { companies: Company[] }) {
  const [companyId, setCompanyId] = useState(companies[0]?.id ?? "");
  const [assumptions, setAssumptions] = useState<ValuationAssumptions>(initialAssumptions);
  const selectedCompany = companies.find((company) => company.id === companyId);
  const result = useMemo(() => calculateValuation(assumptions), [assumptions]);

  return (
    <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
      <section className="rounded-md border border-line bg-white shadow-sm">
        <div className="border-b border-line px-4 py-3">
          <h2 className="text-sm font-semibold text-ink">Assumptions</h2>
          <p className="mt-1 text-xs text-slate-500">All values are manual and transparent.</p>
        </div>
        <div className="grid gap-3 p-4">
          <div className="grid gap-1.5">
            <label>Company</label>
            <select value={companyId} onChange={(event) => setCompanyId(event.target.value)}>
              {companies.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.ticker} - {company.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {fields.map((field) => (
              <div key={field.key} className="grid gap-1.5">
                <label>{field.label}{field.kind === "percent" ? " (%)" : ""}</label>
                <input
                  type="number"
                  step={field.step}
                  value={displayValue(assumptions[field.key], field.kind)}
                  onChange={(event) =>
                    setAssumptions((current) => ({
                      ...current,
                      [field.key]: saveValue(event.target.value, field.kind)
                    }))
                  }
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="space-y-5">
        <section className="rounded-md border border-line bg-white shadow-sm">
          <div className="border-b border-line px-4 py-3">
            <h2 className="text-sm font-semibold text-ink">Scenario Values</h2>
            <p className="mt-1 text-xs text-slate-500">
              {selectedCompany ? `${selectedCompany.ticker} / ${selectedCompany.name}` : "No company selected"}
            </p>
          </div>
          <div className="overflow-x-auto p-4">
            <table>
              <thead>
                <tr>
                  <th>Case</th>
                  <th>Equity value</th>
                  <th>Value/share</th>
                  <th>Year 5 revenue</th>
                  <th>Year 5 FCF</th>
                  <th>Terminal value</th>
                </tr>
              </thead>
              <tbody>
                {result.cases.map((scenario) => (
                  <tr key={scenario.label}>
                    <td className="font-semibold">{scenario.label}</td>
                    <td>{fmt(scenario.equityValue)}</td>
                    <td>{fmt(scenario.valuePerShare)}</td>
                    <td>{fmt(scenario.yearFiveRevenue)}</td>
                    <td>{fmt(scenario.yearFiveFreeCashFlow)}</td>
                    <td>{fmt(scenario.terminalValue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-md border border-line bg-white shadow-sm">
          <div className="border-b border-line px-4 py-3">
            <h2 className="text-sm font-semibold text-ink">Sensitivity Table</h2>
            <p className="mt-1 text-xs text-slate-500">Base value/share by discount rate and operating margin.</p>
          </div>
          <div className="overflow-x-auto p-4">
            <table>
              <thead>
                <tr>
                  <th>Discount rate</th>
                  <th>Operating margin</th>
                  <th>Value/share</th>
                </tr>
              </thead>
              <tbody>
                {result.sensitivity.map((row) => (
                  <tr key={`${row.discountRate}-${row.operatingMargin}`}>
                    <td>{fmt(row.discountRate * 100)}%</td>
                    <td>{fmt(row.operatingMargin * 100)}%</td>
                    <td>{fmt(row.valuePerShare)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-md border border-line bg-white p-4 text-sm text-slate-700 shadow-sm">
          <h2 className="text-sm font-semibold text-ink">Implied Expectations and Key Debate</h2>
          <p className="mt-2">
            The base case is most sensitive to revenue growth, operating margin, discount rate, terminal growth, exit
            multiple, and share count. The stock looks cheaper when credible growth and margin durability exceed the
            base assumptions without requiring more reinvestment; it looks expensive when growth fades, margins compress,
            or terminal value depends on an aggressive multiple.
          </p>
        </section>
      </div>
    </div>
  );
}
