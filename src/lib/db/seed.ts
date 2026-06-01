import { eq } from "drizzle-orm";
import { defaultPromptTemplates } from "../prompts";
import { getDb, type AppDb } from "./client";
import {
  companies,
  decisionLogs,
  documents,
  evidenceItems,
  memos,
  monitorItems,
  prompts,
  researchQuestions,
  thesisRecords
} from "./schema";

const now = () => new Date().toISOString();

export function seedDatabase(db: AppDb = getDb()) {
  const timestamp = now();

  for (const prompt of defaultPromptTemplates) {
    const existing = db.select().from(prompts).where(eq(prompts.name, prompt.name)).get();
    if (!existing) {
      db.insert(prompts)
        .values({
          id: crypto.randomUUID(),
          name: prompt.name,
          description: prompt.description,
          category: prompt.category,
          templateBody: prompt.templateBody,
          variables: JSON.stringify(prompt.variables),
          createdAt: timestamp,
          updatedAt: timestamp
        })
        .run();
    }
  }

  const demo = db.select().from(companies).where(eq(companies.ticker, "DEMO")).get();
  const companyId = demo?.id ?? crypto.randomUUID();

  if (!demo) {
    db.insert(companies)
      .values({
        id: companyId,
        ticker: "DEMO",
        name: "Demo Compounder Inc.",
        exchange: "Nasdaq",
        sector: "Software",
        industry: "Application software",
        description:
          "Fictional company used to demonstrate the research workflow. It sells subscription software to mid-market finance teams.",
        status: "Researching",
        thesisSummary:
          "Demo has recurring revenue, high retention, and room to expand margins if sales efficiency normalizes.",
        bearCaseSummary:
          "Growth may be cyclically inflated, competition is rising, and margin expansion depends on unproven go-to-market discipline.",
        baseCaseValue: 42,
        bullCaseValue: 62,
        bearCaseValue: 24,
        currentPrice: 35,
        reviewDate: "2026-07-15",
        tags: "demo, saas, margin-expansion",
        createdAt: timestamp,
        updatedAt: timestamp
      })
      .run();
  }

  let documentId = db.select().from(documents).where(eq(documents.companyId, companyId)).get()?.id;
  if (!documentId) {
    documentId = crypto.randomUUID();
    db.insert(documents)
      .values({
        id: documentId,
        companyId,
        type: "Investor presentation",
        title: "Demo FY2025 investor presentation",
        filePath: "",
        url: "https://example.com/demo-investor-presentation",
        notes: "Fictional source placeholder. Replace with real primary-source documents.",
        createdAt: timestamp,
        updatedAt: timestamp
      })
      .run();
  }

  if (!db.select().from(decisionLogs).where(eq(decisionLogs.companyId, companyId)).get()) {
    db.insert(decisionLogs)
      .values({
        id: crypto.randomUUID(),
        companyId,
        date: "2026-06-01",
        currentPrice: 35,
        marketCap: 3500,
        positionStatus: "Researching",
        thesis:
          "Demo could compound if durable net retention and operating leverage coexist after the current investment cycle.",
        whyNow: "The stock has de-rated while revenue quality appears stable in the fictional sample data.",
        variantPerception:
          "Market may be over-indexing on near-term margin pressure and underweighting future free cash flow conversion.",
        baseCaseValue: 42,
        bearCaseValue: 24,
        bullCaseValue: 62,
        keyAssumptions: "Mid-teens revenue growth, operating margin expansion, stable share count.",
        mainRisks: "Competitive pricing pressure, elongated sales cycles, stock-based compensation dilution.",
        disconfirmingEvidence: "Net retention below 100%, slowing enterprise wins, or recurring cash burn.",
        catalysts: "Margin guide raise, cleaner billings growth, or credible capital allocation plan.",
        positionSizingLogic: "No position in demo data. Would require source-backed diligence before sizing.",
        reviewDate: "2026-07-15",
        changeMind: "Evidence of weakening product differentiation or sustained negative free cash flow.",
        createdAt: timestamp,
        updatedAt: timestamp
      })
      .run();
  }

  if (!db.select().from(memos).where(eq(memos.companyId, companyId)).get()) {
    db.insert(memos)
      .values({
        id: crypto.randomUUID(),
        companyId,
        workflowType: "Red Team",
        memoType: "Red-team memo",
        title: "DEMO red-team starter memo",
        markdown: `# DEMO Red-Team Starter Memo

## Fair restatement of thesis
The thesis is that Demo can sustain recurring revenue growth while expanding margins after a period of investment.

## Strongest bear case
The quality of growth may be overstated. If customer acquisition costs are rising and retention is peaking, the apparent operating leverage may not arrive.

## Hidden assumptions
- Net retention remains durable.
- Competitive pricing does not compress gross margin.
- Share-based compensation and dilution remain manageable.

## Falsifying evidence
Sustained free cash flow deterioration, weaker renewal behavior, or management lowering long-term margin targets would challenge the thesis.

## 50% downside pre-mortem
The stock could fall materially if growth slows at the same time margin targets are reset lower, forcing the market to value Demo as a lower-quality software business.`,
        sourceWarning: 0,
        createdAt: timestamp,
        updatedAt: timestamp
      })
      .run();
  }

  if (!db.select().from(researchQuestions).where(eq(researchQuestions.companyId, companyId)).get()) {
    db.insert(researchQuestions)
      .values({
        id: crypto.randomUUID(),
        companyId,
        question: "Is Demo's retention quality improving because of product depth or because pricing is under pressure?",
        status: "Open",
        dueDate: "2026-06-30",
        createdAt: timestamp,
        updatedAt: timestamp
      })
      .run();
  }

  if (!db.select().from(monitorItems).where(eq(monitorItems.companyId, companyId)).get()) {
    db.insert(monitorItems)
      .values({
        id: crypto.randomUUID(),
        companyId,
        ticker: "DEMO",
        itemType: "Manual note",
        note: "Sample monitor item: fictional competitor announced a lower-priced bundle.",
        thesisImpact: "Minor thesis impact",
        eventDate: "2026-06-01",
        createdAt: timestamp,
        updatedAt: timestamp
      })
      .run();
  }

  if (!db.select().from(evidenceItems).where(eq(evidenceItems.companyId, companyId)).get()) {
    db.insert(evidenceItems)
      .values({
        id: crypto.randomUUID(),
        companyId,
        claim: "Demo's growth quality depends on retention staying durable while sales efficiency improves.",
        evidenceType: "Assumption",
        stance: "Supports",
        confidence: "Medium",
        sourceDocumentId: documentId,
        citation: "Demo FY2025 investor presentation, fictional sample",
        sourceUrl: "https://example.com/demo-investor-presentation",
        lastVerifiedDate: "2026-06-01",
        disprovesThesisIf: "Net retention falls below 100% or sales efficiency worsens for two consecutive periods.",
        notes: "Starter evidence item for the ledger. Replace with real filing or transcript evidence.",
        createdAt: timestamp,
        updatedAt: timestamp
      })
      .run();
  }

  if (!db.select().from(thesisRecords).where(eq(thesisRecords.companyId, companyId)).get()) {
    db.insert(thesisRecords)
      .values({
        id: crypto.randomUUID(),
        companyId,
        versionDate: "2026-06-01",
        status: "Needs work",
        conviction: "Watch only",
        thesis:
          "Demo may compound if recurring revenue quality remains durable and operating leverage appears after the current investment cycle.",
        keyAssumptions:
          "Retention remains healthy, gross margin is stable, sales efficiency improves, and dilution stays controlled.",
        disconfirmingEvidence:
          "Net retention below 100%, slowing enterprise wins, worsening free cash flow, or lower long-term margin targets.",
        changeMind: "Evidence of weakening product differentiation or sustained negative free cash flow.",
        evidenceSummary:
          "Only sample evidence is attached. Real filings, earnings calls, and historical financials are required before raising conviction.",
        reviewDate: "2026-07-15",
        createdAt: timestamp,
        updatedAt: timestamp
      })
      .run();
  }
}
