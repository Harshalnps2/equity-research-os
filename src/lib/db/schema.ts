import { real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const companies = sqliteTable("companies", {
  id: text("id").primaryKey(),
  ticker: text("ticker").notNull(),
  name: text("name").notNull(),
  exchange: text("exchange").notNull(),
  sector: text("sector").notNull(),
  industry: text("industry").notNull(),
  description: text("description").notNull(),
  status: text("status").notNull(),
  thesisSummary: text("thesis_summary").notNull(),
  bearCaseSummary: text("bear_case_summary").notNull(),
  baseCaseValue: real("base_case_value"),
  bullCaseValue: real("bull_case_value"),
  bearCaseValue: real("bear_case_value"),
  currentPrice: real("current_price"),
  reviewDate: text("review_date").notNull(),
  tags: text("tags").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull()
});

export const documents = sqliteTable("documents", {
  id: text("id").primaryKey(),
  companyId: text("company_id").notNull(),
  type: text("type").notNull(),
  title: text("title").notNull(),
  filePath: text("file_path").notNull(),
  url: text("url").notNull(),
  notes: text("notes").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull()
});

export const prompts = sqliteTable("prompts", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  templateBody: text("template_body").notNull(),
  variables: text("variables").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull()
});

export const memos = sqliteTable("memos", {
  id: text("id").primaryKey(),
  companyId: text("company_id").notNull(),
  workflowType: text("workflow_type").notNull(),
  memoType: text("memo_type").notNull(),
  title: text("title").notNull(),
  markdown: text("markdown").notNull(),
  sourceWarning: real("source_warning").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull()
});

export const memoSources = sqliteTable("memo_sources", {
  id: text("id").primaryKey(),
  memoId: text("memo_id").notNull(),
  documentId: text("document_id"),
  citation: text("citation").notNull(),
  createdAt: text("created_at").notNull()
});

export const decisionLogs = sqliteTable("decision_logs", {
  id: text("id").primaryKey(),
  companyId: text("company_id").notNull(),
  date: text("date").notNull(),
  currentPrice: real("current_price"),
  marketCap: real("market_cap"),
  positionStatus: text("position_status").notNull(),
  thesis: text("thesis").notNull(),
  whyNow: text("why_now").notNull(),
  variantPerception: text("variant_perception").notNull(),
  baseCaseValue: real("base_case_value"),
  bearCaseValue: real("bear_case_value"),
  bullCaseValue: real("bull_case_value"),
  keyAssumptions: text("key_assumptions").notNull(),
  mainRisks: text("main_risks").notNull(),
  disconfirmingEvidence: text("disconfirming_evidence").notNull(),
  catalysts: text("catalysts").notNull(),
  positionSizingLogic: text("position_sizing_logic").notNull(),
  reviewDate: text("review_date").notNull(),
  changeMind: text("change_mind").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull()
});

export const monitorItems = sqliteTable("monitor_items", {
  id: text("id").primaryKey(),
  companyId: text("company_id"),
  ticker: text("ticker").notNull(),
  itemType: text("item_type").notNull(),
  note: text("note").notNull(),
  thesisImpact: text("thesis_impact").notNull(),
  eventDate: text("event_date").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull()
});

export const researchQuestions = sqliteTable("research_questions", {
  id: text("id").primaryKey(),
  companyId: text("company_id").notNull(),
  question: text("question").notNull(),
  status: text("status").notNull(),
  dueDate: text("due_date").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull()
});

export const evidenceItems = sqliteTable("evidence_items", {
  id: text("id").primaryKey(),
  companyId: text("company_id").notNull(),
  claim: text("claim").notNull(),
  evidenceType: text("evidence_type").notNull(),
  stance: text("stance").notNull(),
  confidence: text("confidence").notNull(),
  sourceDocumentId: text("source_document_id"),
  citation: text("citation").notNull(),
  sourceUrl: text("source_url").notNull(),
  lastVerifiedDate: text("last_verified_date").notNull(),
  disprovesThesisIf: text("disproves_thesis_if").notNull(),
  notes: text("notes").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull()
});

export const mfSchemes = sqliteTable("mf_schemes", {
  schemeCode: text("scheme_code").primaryKey(),
  schemeName: text("scheme_name").notNull(),
  isinGrowth: text("isin_growth").notNull(),
  isinDivReinvest: text("isin_div_reinvest").notNull(),
  category: text("category").notNull(),
  amc: text("amc").notNull(),
  nav: real("nav"),
  navDate: text("nav_date").notNull(),
  updatedAt: text("updated_at").notNull()
});

export const mfWatchlist = sqliteTable("mf_watchlist", {
  id: text("id").primaryKey(),
  schemeCode: text("scheme_code").notNull(),
  notes: text("notes").notNull(),
  createdAt: text("created_at").notNull()
});

export const thesisRecords = sqliteTable("thesis_records", {
  id: text("id").primaryKey(),
  companyId: text("company_id").notNull(),
  versionDate: text("version_date").notNull(),
  status: text("status").notNull(),
  conviction: text("conviction").notNull(),
  thesis: text("thesis").notNull(),
  keyAssumptions: text("key_assumptions").notNull(),
  disconfirmingEvidence: text("disconfirming_evidence").notNull(),
  changeMind: text("change_mind").notNull(),
  evidenceSummary: text("evidence_summary").notNull(),
  reviewDate: text("review_date").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull()
});
