import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createDatabaseClient } from "../src/lib/db/client";
import {
  createCompany,
  createDecisionLog,
  createMemo,
  listCompanies,
  listDecisionLogs,
  listMemos
} from "../src/lib/db/repository";
import { exportDecisionLogMarkdown, exportMemoMarkdown } from "../src/lib/exports";
import { interpolatePrompt } from "../src/lib/prompts";
import { calculateValuation } from "../src/lib/valuation";

function testDb() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "equity-os-test-"));
  const handle = createDatabaseClient(path.join(dir, "test.sqlite"));
  return {
    ...handle,
    cleanup() {
      handle.sqlite.close();
      fs.rmSync(dir, { recursive: true, force: true });
    }
  };
}

test("creating a company persists core research fields", () => {
  const handle = testDb();
  try {
    const company = createCompany(
      {
        ticker: "test",
        name: "Test Co",
        status: "Researching",
        thesisSummary: "Durable recurring revenue.",
        bearCaseSummary: "Margins may not expand.",
        currentPrice: "25",
        baseCaseValue: "40"
      },
      handle.db
    );

    const companies = listCompanies({ query: "TEST" }, handle.db);
    assert.equal(companies.length, 1);
    assert.equal(companies[0].id, company.id);
    assert.equal(companies[0].ticker, "TEST");
    assert.equal(companies[0].currentPrice, 25);
  } finally {
    handle.cleanup();
  }
});

test("creating a memo stores markdown and source warning", () => {
  const handle = testDb();
  try {
    const company = createCompany({ ticker: "MEMO", name: "Memo Co" }, handle.db);
    const memo = createMemo(
      {
        companyId: company.id,
        workflowType: "Equity Snapshot",
        memoType: "One-page memo",
        title: "MEMO snapshot",
        markdown: "# Snapshot\n\n## Thesis"
      },
      handle.db
    );

    const memos = listMemos({ companyId: company.id }, handle.db);
    assert.equal(memos.length, 1);
    assert.equal(memos[0].id, memo.id);
    assert.equal(memos[0].sourceWarning, 1);
  } finally {
    handle.cleanup();
  }
});

test("creating a decision log stores valuation range", () => {
  const handle = testDb();
  try {
    const company = createCompany({ ticker: "DL", name: "Decision Log Co" }, handle.db);
    const decision = createDecisionLog(
      {
        companyId: company.id,
        date: "2026-06-01",
        currentPrice: "10",
        marketCap: "1000",
        positionStatus: "Watchlist",
        thesis: "Potential margin expansion.",
        whyNow: "Valuation reset.",
        variantPerception: "Market underweights mix shift.",
        baseCaseValue: "18",
        bearCaseValue: "8",
        bullCaseValue: "28",
        keyAssumptions: "Growth and margins.",
        mainRisks: "Competition.",
        disconfirmingEvidence: "Retention weakness.",
        catalysts: "Guidance raise.",
        positionSizingLogic: "Small until verified.",
        reviewDate: "2026-07-01",
        changeMind: "Evidence of churn."
      },
      handle.db
    );

    const decisions = listDecisionLogs({ companyId: company.id }, handle.db);
    assert.equal(decisions[0].id, decision.id);
    assert.equal(decisions[0].bullCaseValue, 28);
  } finally {
    handle.cleanup();
  }
});

test("valuation scenario calculations produce bear base bull cases", () => {
  const result = calculateValuation({
    revenue: 1000,
    revenueGrowth: 0.1,
    grossMargin: 0.6,
    operatingMargin: 0.2,
    taxRate: 0.21,
    reinvestmentRate: 0.04,
    workingCapitalRate: 0.01,
    discountRate: 0.1,
    terminalGrowth: 0.025,
    exitMultiple: 4,
    shareCount: 100,
    netDebt: 100
  });

  assert.deepEqual(
    result.cases.map((scenario) => scenario.label),
    ["Bear", "Base", "Bull"]
  );
  assert.ok(result.cases[2].valuePerShare > result.cases[0].valuePerShare);
  assert.equal(result.sensitivity.length, 9);
});

test("markdown exports include source warnings and decision fields", () => {
  const handle = testDb();
  try {
    const company = createCompany({ ticker: "EXP", name: "Export Co" }, handle.db);
    const memo = createMemo(
      {
        companyId: company.id,
        workflowType: "Red Team",
        memoType: "Red-team memo",
        title: "Export memo",
        markdown: "# Memo"
      },
      handle.db
    );
    const decision = createDecisionLog(
      {
        companyId: company.id,
        date: "2026-06-01",
        positionStatus: "Researching",
        thesis: "Thesis",
        whyNow: "Why now",
        variantPerception: "Variant",
        keyAssumptions: "Assumptions",
        mainRisks: "Risks",
        disconfirmingEvidence: "Evidence",
        catalysts: "Catalysts",
        positionSizingLogic: "Sizing",
        reviewDate: "2026-07-01",
        changeMind: "Change"
      },
      handle.db
    );

    const memoMarkdown = exportMemoMarkdown(company, memo, []);
    const decisionMarkdown = exportDecisionLogMarkdown(company, decision);
    assert.match(memoMarkdown, /No sources attached/);
    assert.match(decisionMarkdown, /Variant Perception/);
  } finally {
    handle.cleanup();
  }
});

test("prompt interpolation replaces known variables and preserves missing ones", () => {
  const rendered = interpolatePrompt("Analyze {{ticker}} for {{quarter}} using {{sourceList}}.", {
    ticker: "DEMO",
    sourceList: "2025 10-K"
  });

  assert.equal(rendered, "Analyze DEMO for {{quarter}} using 2025 10-K.");
});
