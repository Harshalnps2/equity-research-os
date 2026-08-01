import { randomUUID } from "node:crypto";
import { and, asc, desc, eq, like, or, sql } from "drizzle-orm";
import { getDb, type AppDb } from "./client";
import {
  companies,
  decisionLogs,
  documents,
  evidenceItems,
  memoSources,
  memos,
  mfSchemes,
  mfWatchlist,
  monitorItems,
  prompts,
  researchQuestions,
  thesisRecords
} from "./schema";
import type { ParsedScheme } from "../markets/amfi";

export type Company = typeof companies.$inferSelect;
export type CompanyInsert = typeof companies.$inferInsert;
export type ResearchDocument = typeof documents.$inferSelect;
export type PromptTemplate = typeof prompts.$inferSelect;
export type Memo = typeof memos.$inferSelect;
export type MemoSource = typeof memoSources.$inferSelect;
export type DecisionLog = typeof decisionLogs.$inferSelect;
export type MonitorItem = typeof monitorItems.$inferSelect;
export type ResearchQuestion = typeof researchQuestions.$inferSelect;
export type EvidenceItem = typeof evidenceItems.$inferSelect;
export type ThesisRecord = typeof thesisRecords.$inferSelect;
export type MfScheme = typeof mfSchemes.$inferSelect;
export type MfWatchlistEntry = typeof mfWatchlist.$inferSelect;

export type MfWatchlistReference = MfWatchlistEntry & {
  scheme: MfScheme | null;
};

type CompanyUpdateInput = Partial<Omit<Company, "createdAt" | "updatedAt">> & {
  baseCaseValue?: number | string | null;
  bullCaseValue?: number | string | null;
  bearCaseValue?: number | string | null;
  currentPrice?: number | string | null;
};

export type MemoSourceReference = MemoSource & {
  document: ResearchDocument | null;
};

export type EvidenceReference = EvidenceItem & {
  company: Company | null;
  document: ResearchDocument | null;
};

export type ThesisReference = ThesisRecord & {
  company: Company | null;
};

function timestamp() {
  return new Date().toISOString();
}

function normalizeTicker(ticker: string) {
  return ticker.trim().toUpperCase();
}

function includesText(value: string | null | undefined, query: string) {
  return (value ?? "").toLowerCase().includes(query.toLowerCase());
}

function numeric(value: number | string | null | undefined) {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function listCompanies(filters?: { query?: string; status?: string }, db: AppDb = getDb()) {
  const query = filters?.query?.trim() ?? "";
  const status = filters?.status?.trim() ?? "";
  return db
    .select()
    .from(companies)
    .orderBy(asc(companies.ticker))
    .all()
    .filter((company) => {
      const matchesSearch =
        query === "" ||
        includesText(company.ticker, query) ||
        includesText(company.name, query) ||
        includesText(company.sector, query) ||
        includesText(company.industry, query) ||
        includesText(company.tags, query);
      const matchesStatus = status === "" || company.status === status;
      return matchesSearch && matchesStatus;
    });
}

export function getCompany(id: string, db: AppDb = getDb()) {
  return db.select().from(companies).where(eq(companies.id, id)).get() ?? null;
}

export function getCompanyByTicker(ticker: string, db: AppDb = getDb()) {
  return db.select().from(companies).where(eq(companies.ticker, normalizeTicker(ticker))).get() ?? null;
}

export function createCompany(
  input: {
    ticker: string;
    name: string;
    exchange?: string;
    sector?: string;
    industry?: string;
    description?: string;
    status?: string;
    thesisSummary?: string;
    bearCaseSummary?: string;
    baseCaseValue?: number | string | null;
    bullCaseValue?: number | string | null;
    bearCaseValue?: number | string | null;
    currentPrice?: number | string | null;
    reviewDate?: string;
    tags?: string;
  },
  db: AppDb = getDb()
) {
  const now = timestamp();
  const id = randomUUID();
  const row: Company = {
    id,
    ticker: normalizeTicker(input.ticker),
    name: input.name.trim(),
    exchange: input.exchange?.trim() || "NYSE/Nasdaq",
    sector: input.sector?.trim() || "Unclassified",
    industry: input.industry?.trim() || "Unclassified",
    description: input.description?.trim() || "",
    status: input.status?.trim() || "Watchlist",
    thesisSummary: input.thesisSummary?.trim() || "",
    bearCaseSummary: input.bearCaseSummary?.trim() || "",
    baseCaseValue: numeric(input.baseCaseValue),
    bullCaseValue: numeric(input.bullCaseValue),
    bearCaseValue: numeric(input.bearCaseValue),
    currentPrice: numeric(input.currentPrice),
    reviewDate: input.reviewDate?.trim() || "",
    tags: input.tags?.trim() || "",
    createdAt: now,
    updatedAt: now
  };

  db.insert(companies).values(row).run();
  return row;
}

export function updateCompany(id: string, input: CompanyUpdateInput, db: AppDb = getDb()) {
  const update: Partial<CompanyInsert> = {
    ...input,
    ticker: input.ticker ? normalizeTicker(input.ticker) : undefined,
    baseCaseValue: numeric(input.baseCaseValue),
    bullCaseValue: numeric(input.bullCaseValue),
    bearCaseValue: numeric(input.bearCaseValue),
    currentPrice: numeric(input.currentPrice),
    updatedAt: timestamp()
  };

  for (const key of Object.keys(update) as Array<keyof CompanyInsert>) {
    if (update[key] === undefined) delete update[key];
  }

  db.update(companies).set(update).where(eq(companies.id, id)).run();
}

export function listDocuments(filters?: { query?: string; type?: string; companyId?: string }, db: AppDb = getDb()) {
  const query = filters?.query?.trim() ?? "";
  const type = filters?.type?.trim() ?? "";
  const companyId = filters?.companyId?.trim() ?? "";
  return db
    .select()
    .from(documents)
    .orderBy(desc(documents.createdAt))
    .all()
    .filter((document) => {
      const matchesSearch =
        query === "" ||
        includesText(document.title, query) ||
        includesText(document.notes, query) ||
        includesText(document.url, query) ||
        includesText(document.filePath, query);
      return (
        matchesSearch &&
        (type === "" || document.type === type) &&
        (companyId === "" || document.companyId === companyId)
      );
    });
}

export function createDocument(
  input: {
    companyId: string;
    type: string;
    title: string;
    filePath?: string;
    url?: string;
    notes?: string;
  },
  db: AppDb = getDb()
) {
  const now = timestamp();
  const row: ResearchDocument = {
    id: randomUUID(),
    companyId: input.companyId,
    type: input.type,
    title: input.title.trim(),
    filePath: input.filePath?.trim() || "",
    url: input.url?.trim() || "",
    notes: input.notes?.trim() || "",
    createdAt: now,
    updatedAt: now
  };
  db.insert(documents).values(row).run();
  return row;
}

export function listPrompts(filters?: { query?: string; category?: string }, db: AppDb = getDb()) {
  const query = filters?.query?.trim() ?? "";
  const category = filters?.category?.trim() ?? "";
  return db
    .select()
    .from(prompts)
    .orderBy(asc(prompts.category), asc(prompts.name))
    .all()
    .filter((prompt) => {
      const matchesSearch =
        query === "" ||
        includesText(prompt.name, query) ||
        includesText(prompt.description, query) ||
        includesText(prompt.templateBody, query);
      return matchesSearch && (category === "" || prompt.category === category);
    });
}

export function getPromptByName(name: string, db: AppDb = getDb()) {
  return db.select().from(prompts).where(eq(prompts.name, name)).get() ?? null;
}

export function createPrompt(
  input: {
    name: string;
    description?: string;
    category?: string;
    templateBody: string;
    variables?: string[] | string;
  },
  db: AppDb = getDb()
) {
  const now = timestamp();
  const row: PromptTemplate = {
    id: randomUUID(),
    name: input.name.trim(),
    description: input.description?.trim() || "",
    category: input.category?.trim() || "Custom",
    templateBody: input.templateBody.trim(),
    variables: Array.isArray(input.variables)
      ? JSON.stringify(input.variables)
      : input.variables?.trim() || "[]",
    createdAt: now,
    updatedAt: now
  };
  db.insert(prompts).values(row).run();
  return row;
}

export function updatePrompt(id: string, input: Partial<typeof prompts.$inferInsert>, db: AppDb = getDb()) {
  const update = {
    ...input,
    updatedAt: timestamp()
  };
  db.update(prompts).set(update).where(eq(prompts.id, id)).run();
}

export function listMemos(filters?: { query?: string; workflowType?: string; companyId?: string }, db: AppDb = getDb()) {
  const query = filters?.query?.trim() ?? "";
  const workflowType = filters?.workflowType?.trim() ?? "";
  const companyId = filters?.companyId?.trim() ?? "";
  return db
    .select()
    .from(memos)
    .orderBy(desc(memos.updatedAt))
    .all()
    .filter((memo) => {
      const matchesSearch =
        query === "" ||
        includesText(memo.title, query) ||
        includesText(memo.markdown, query) ||
        includesText(memo.workflowType, query);
      return (
        matchesSearch &&
        (workflowType === "" || memo.workflowType === workflowType) &&
        (companyId === "" || memo.companyId === companyId)
      );
    });
}

export function getMemo(id: string, db: AppDb = getDb()) {
  return db.select().from(memos).where(eq(memos.id, id)).get() ?? null;
}

export function getMemoSourceReferences(memoId: string, db: AppDb = getDb()): MemoSourceReference[] {
  const sources = db.select().from(memoSources).where(eq(memoSources.memoId, memoId)).all();
  const docs = db.select().from(documents).all();
  return sources.map((source) => ({
    ...source,
    document: source.documentId ? docs.find((document) => document.id === source.documentId) ?? null : null
  }));
}

export function createMemo(
  input: {
    companyId: string;
    workflowType: string;
    memoType: string;
    title: string;
    markdown: string;
    sourceDocumentIds?: string[];
    citation?: string;
  },
  db: AppDb = getDb()
) {
  const now = timestamp();
  const sourceDocumentIds = input.sourceDocumentIds?.filter(Boolean) ?? [];
  const hasSources = sourceDocumentIds.length > 0 || Boolean(input.citation?.trim());
  const row: Memo = {
    id: randomUUID(),
    companyId: input.companyId,
    workflowType: input.workflowType,
    memoType: input.memoType,
    title: input.title.trim(),
    markdown: input.markdown.trim(),
    sourceWarning: hasSources ? 0 : 1,
    createdAt: now,
    updatedAt: now
  };
  db.insert(memos).values(row).run();

  if (sourceDocumentIds.length > 0) {
    for (const documentId of sourceDocumentIds) {
      db.insert(memoSources)
        .values({
          id: randomUUID(),
          memoId: row.id,
          documentId,
          citation: input.citation?.trim() || "",
          createdAt: now
        })
        .run();
    }
  } else if (input.citation?.trim()) {
    db.insert(memoSources)
      .values({
        id: randomUUID(),
        memoId: row.id,
        documentId: null,
        citation: input.citation.trim(),
        createdAt: now
      })
      .run();
  }

  return row;
}

export function updateMemo(id: string, input: Partial<typeof memos.$inferInsert>, db: AppDb = getDb()) {
  const update = {
    ...input,
    updatedAt: timestamp()
  };
  db.update(memos).set(update).where(eq(memos.id, id)).run();
}

export function listDecisionLogs(filters?: { query?: string; companyId?: string }, db: AppDb = getDb()) {
  const query = filters?.query?.trim() ?? "";
  const companyId = filters?.companyId?.trim() ?? "";
  return db
    .select()
    .from(decisionLogs)
    .orderBy(desc(decisionLogs.date), desc(decisionLogs.updatedAt))
    .all()
    .filter((decision) => {
      const matchesSearch =
        query === "" ||
        includesText(decision.thesis, query) ||
        includesText(decision.variantPerception, query) ||
        includesText(decision.mainRisks, query);
      return matchesSearch && (companyId === "" || decision.companyId === companyId);
    });
}

export function getDecisionLog(id: string, db: AppDb = getDb()) {
  return db.select().from(decisionLogs).where(eq(decisionLogs.id, id)).get() ?? null;
}

export function createDecisionLog(
  input: {
    companyId: string;
    date: string;
    currentPrice?: number | string | null;
    marketCap?: number | string | null;
    positionStatus: string;
    thesis: string;
    whyNow: string;
    variantPerception: string;
    baseCaseValue?: number | string | null;
    bearCaseValue?: number | string | null;
    bullCaseValue?: number | string | null;
    keyAssumptions: string;
    mainRisks: string;
    disconfirmingEvidence: string;
    catalysts: string;
    positionSizingLogic: string;
    reviewDate: string;
    changeMind: string;
  },
  db: AppDb = getDb()
) {
  const now = timestamp();
  const row: DecisionLog = {
    id: randomUUID(),
    companyId: input.companyId,
    date: input.date,
    currentPrice: numeric(input.currentPrice),
    marketCap: numeric(input.marketCap),
    positionStatus: input.positionStatus,
    thesis: input.thesis.trim(),
    whyNow: input.whyNow.trim(),
    variantPerception: input.variantPerception.trim(),
    baseCaseValue: numeric(input.baseCaseValue),
    bearCaseValue: numeric(input.bearCaseValue),
    bullCaseValue: numeric(input.bullCaseValue),
    keyAssumptions: input.keyAssumptions.trim(),
    mainRisks: input.mainRisks.trim(),
    disconfirmingEvidence: input.disconfirmingEvidence.trim(),
    catalysts: input.catalysts.trim(),
    positionSizingLogic: input.positionSizingLogic.trim(),
    reviewDate: input.reviewDate,
    changeMind: input.changeMind.trim(),
    createdAt: now,
    updatedAt: now
  };
  db.insert(decisionLogs).values(row).run();
  return row;
}

export function listMonitorItems(filters?: { query?: string; thesisImpact?: string }, db: AppDb = getDb()) {
  const query = filters?.query?.trim() ?? "";
  const thesisImpact = filters?.thesisImpact?.trim() ?? "";
  return db
    .select()
    .from(monitorItems)
    .orderBy(desc(monitorItems.eventDate), desc(monitorItems.updatedAt))
    .all()
    .filter((item) => {
      const matchesSearch =
        query === "" ||
        includesText(item.ticker, query) ||
        includesText(item.note, query) ||
        includesText(item.itemType, query);
      return matchesSearch && (thesisImpact === "" || item.thesisImpact === thesisImpact);
    });
}

export function createMonitorItem(
  input: {
    companyId?: string | null;
    ticker: string;
    itemType: string;
    note: string;
    thesisImpact: string;
    eventDate: string;
  },
  db: AppDb = getDb()
) {
  const now = timestamp();
  const row: MonitorItem = {
    id: randomUUID(),
    companyId: input.companyId || null,
    ticker: normalizeTicker(input.ticker),
    itemType: input.itemType.trim() || "Manual note",
    note: input.note.trim(),
    thesisImpact: input.thesisImpact,
    eventDate: input.eventDate,
    createdAt: now,
    updatedAt: now
  };
  db.insert(monitorItems).values(row).run();
  return row;
}

export function listResearchQuestions(filters?: { status?: string; companyId?: string }, db: AppDb = getDb()) {
  const status = filters?.status?.trim() ?? "";
  const companyId = filters?.companyId?.trim() ?? "";
  return db
    .select()
    .from(researchQuestions)
    .orderBy(asc(researchQuestions.dueDate), desc(researchQuestions.createdAt))
    .all()
    .filter((question) => {
      return (
        (status === "" || question.status === status) &&
        (companyId === "" || question.companyId === companyId)
      );
    });
}

export function createResearchQuestion(
  input: {
    companyId: string;
    question: string;
    status?: string;
    dueDate?: string;
  },
  db: AppDb = getDb()
) {
  const now = timestamp();
  const row: ResearchQuestion = {
    id: randomUUID(),
    companyId: input.companyId,
    question: input.question.trim(),
    status: input.status?.trim() || "Open",
    dueDate: input.dueDate?.trim() || "",
    createdAt: now,
    updatedAt: now
  };
  db.insert(researchQuestions).values(row).run();
  return row;
}

export function listEvidenceItems(
  filters?: { query?: string; companyId?: string; stance?: string; confidence?: string },
  db: AppDb = getDb()
) {
  const query = filters?.query?.trim() ?? "";
  const companyId = filters?.companyId?.trim() ?? "";
  const stance = filters?.stance?.trim() ?? "";
  const confidence = filters?.confidence?.trim() ?? "";
  return db
    .select()
    .from(evidenceItems)
    .orderBy(desc(evidenceItems.lastVerifiedDate), desc(evidenceItems.updatedAt))
    .all()
    .filter((item) => {
      const matchesSearch =
        query === "" ||
        includesText(item.claim, query) ||
        includesText(item.citation, query) ||
        includesText(item.sourceUrl, query) ||
        includesText(item.disprovesThesisIf, query) ||
        includesText(item.notes, query);
      return (
        matchesSearch &&
        (companyId === "" || item.companyId === companyId) &&
        (stance === "" || item.stance === stance) &&
        (confidence === "" || item.confidence === confidence)
      );
    });
}

export function listEvidenceReferences(
  filters?: { query?: string; companyId?: string; stance?: string; confidence?: string },
  db: AppDb = getDb()
): EvidenceReference[] {
  const rows = listEvidenceItems(filters, db);
  const allCompanies = listCompanies({}, db);
  const allDocuments = listDocuments({}, db);
  return rows.map((item) => ({
    ...item,
    company: allCompanies.find((company) => company.id === item.companyId) ?? null,
    document: item.sourceDocumentId
      ? allDocuments.find((document) => document.id === item.sourceDocumentId) ?? null
      : null
  }));
}

export function createEvidenceItem(
  input: {
    companyId: string;
    claim: string;
    evidenceType: string;
    stance: string;
    confidence: string;
    sourceDocumentId?: string | null;
    citation?: string;
    sourceUrl?: string;
    lastVerifiedDate?: string;
    disprovesThesisIf: string;
    notes?: string;
  },
  db: AppDb = getDb()
) {
  const now = timestamp();
  const row: EvidenceItem = {
    id: randomUUID(),
    companyId: input.companyId,
    claim: input.claim.trim(),
    evidenceType: input.evidenceType,
    stance: input.stance,
    confidence: input.confidence,
    sourceDocumentId: input.sourceDocumentId || null,
    citation: input.citation?.trim() || "",
    sourceUrl: input.sourceUrl?.trim() || "",
    lastVerifiedDate: input.lastVerifiedDate?.trim() || "",
    disprovesThesisIf: input.disprovesThesisIf.trim(),
    notes: input.notes?.trim() || "",
    createdAt: now,
    updatedAt: now
  };
  db.insert(evidenceItems).values(row).run();
  return row;
}

export function listThesisRecords(
  filters?: { query?: string; companyId?: string; status?: string; conviction?: string },
  db: AppDb = getDb()
) {
  const query = filters?.query?.trim() ?? "";
  const companyId = filters?.companyId?.trim() ?? "";
  const status = filters?.status?.trim() ?? "";
  const conviction = filters?.conviction?.trim() ?? "";
  return db
    .select()
    .from(thesisRecords)
    .orderBy(desc(thesisRecords.versionDate), desc(thesisRecords.updatedAt))
    .all()
    .filter((record) => {
      const matchesSearch =
        query === "" ||
        includesText(record.thesis, query) ||
        includesText(record.keyAssumptions, query) ||
        includesText(record.disconfirmingEvidence, query) ||
        includesText(record.changeMind, query) ||
        includesText(record.evidenceSummary, query);
      return (
        matchesSearch &&
        (companyId === "" || record.companyId === companyId) &&
        (status === "" || record.status === status) &&
        (conviction === "" || record.conviction === conviction)
      );
    });
}

export function listThesisReferences(
  filters?: { query?: string; companyId?: string; status?: string; conviction?: string },
  db: AppDb = getDb()
): ThesisReference[] {
  const rows = listThesisRecords(filters, db);
  const allCompanies = listCompanies({}, db);
  return rows.map((record) => ({
    ...record,
    company: allCompanies.find((company) => company.id === record.companyId) ?? null
  }));
}

export function getLatestThesisRecord(companyId: string, db: AppDb = getDb()) {
  return listThesisRecords({ companyId }, db)[0] ?? null;
}

export function createThesisRecord(
  input: {
    companyId: string;
    versionDate: string;
    status: string;
    conviction: string;
    thesis: string;
    keyAssumptions: string;
    disconfirmingEvidence: string;
    changeMind: string;
    evidenceSummary: string;
    reviewDate?: string;
  },
  db: AppDb = getDb()
) {
  const now = timestamp();
  const row: ThesisRecord = {
    id: randomUUID(),
    companyId: input.companyId,
    versionDate: input.versionDate,
    status: input.status,
    conviction: input.conviction,
    thesis: input.thesis.trim(),
    keyAssumptions: input.keyAssumptions.trim(),
    disconfirmingEvidence: input.disconfirmingEvidence.trim(),
    changeMind: input.changeMind.trim(),
    evidenceSummary: input.evidenceSummary.trim(),
    reviewDate: input.reviewDate?.trim() || "",
    createdAt: now,
    updatedAt: now
  };
  db.insert(thesisRecords).values(row).run();
  return row;
}

export function upsertMfSchemes(schemes: ParsedScheme[], db: AppDb = getDb()) {
  const now = timestamp();
  db.transaction((tx) => {
    for (const scheme of schemes) {
      const values = {
        schemeCode: scheme.schemeCode,
        schemeName: scheme.schemeName,
        isinGrowth: scheme.isinGrowth,
        isinDivReinvest: scheme.isinDivReinvest,
        category: scheme.category,
        amc: scheme.amc,
        nav: scheme.nav,
        navDate: scheme.navDate,
        updatedAt: now
      };
      tx.insert(mfSchemes)
        .values(values)
        .onConflictDoUpdate({
          target: mfSchemes.schemeCode,
          set: {
            schemeName: values.schemeName,
            isinGrowth: values.isinGrowth,
            isinDivReinvest: values.isinDivReinvest,
            category: values.category,
            amc: values.amc,
            nav: values.nav,
            navDate: values.navDate,
            updatedAt: values.updatedAt
          }
        })
        .run();
    }
  });
  return schemes.length;
}

export function listMfSchemes(
  filters?: { query?: string; category?: string; amc?: string; limit?: number },
  db: AppDb = getDb()
) {
  const query = filters?.query?.trim() ?? "";
  const category = filters?.category?.trim() ?? "";
  const amc = filters?.amc?.trim() ?? "";
  const limit = filters?.limit ?? 100;

  const conditions = [];
  if (query !== "") {
    const term = `%${query}%`;
    conditions.push(or(like(mfSchemes.schemeName, term), like(mfSchemes.schemeCode, term)));
  }
  if (category !== "") conditions.push(eq(mfSchemes.category, category));
  if (amc !== "") conditions.push(eq(mfSchemes.amc, amc));

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  return db
    .select()
    .from(mfSchemes)
    .where(where)
    .orderBy(asc(mfSchemes.schemeName))
    .limit(limit)
    .all();
}

export function countMfSchemes(filters?: { query?: string; category?: string; amc?: string }, db: AppDb = getDb()) {
  const query = filters?.query?.trim() ?? "";
  const category = filters?.category?.trim() ?? "";
  const amc = filters?.amc?.trim() ?? "";

  const conditions = [];
  if (query !== "") {
    const term = `%${query}%`;
    conditions.push(or(like(mfSchemes.schemeName, term), like(mfSchemes.schemeCode, term)));
  }
  if (category !== "") conditions.push(eq(mfSchemes.category, category));
  if (amc !== "") conditions.push(eq(mfSchemes.amc, amc));

  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const row = db.select({ value: sql<number>`count(*)` }).from(mfSchemes).where(where).get();
  return row?.value ?? 0;
}

export function getMfScheme(schemeCode: string, db: AppDb = getDb()) {
  return db.select().from(mfSchemes).where(eq(mfSchemes.schemeCode, schemeCode)).get() ?? null;
}

export function getMfMeta(db: AppDb = getDb()) {
  const total = db.select({ value: sql<number>`count(*)` }).from(mfSchemes).get()?.value ?? 0;
  const latest = db
    .select({ navDate: mfSchemes.navDate, updatedAt: mfSchemes.updatedAt })
    .from(mfSchemes)
    .orderBy(desc(mfSchemes.updatedAt))
    .limit(1)
    .get();
  return {
    total,
    navDate: latest?.navDate ?? null,
    lastRefreshed: latest?.updatedAt ?? null
  };
}

export function listMfCategories(db: AppDb = getDb()) {
  return db
    .selectDistinct({ category: mfSchemes.category })
    .from(mfSchemes)
    .orderBy(asc(mfSchemes.category))
    .all()
    .map((row) => row.category)
    .filter(Boolean);
}

export function listMfWatchlist(db: AppDb = getDb()): MfWatchlistReference[] {
  const entries = db.select().from(mfWatchlist).orderBy(desc(mfWatchlist.createdAt)).all();
  return entries.map((entry) => ({
    ...entry,
    scheme: getMfScheme(entry.schemeCode, db)
  }));
}

export function isFundWatchlisted(schemeCode: string, db: AppDb = getDb()) {
  return Boolean(db.select().from(mfWatchlist).where(eq(mfWatchlist.schemeCode, schemeCode)).get());
}

export function addFundToWatchlist(input: { schemeCode: string; notes?: string }, db: AppDb = getDb()) {
  const schemeCode = input.schemeCode.trim();
  if (!schemeCode) return null;
  if (isFundWatchlisted(schemeCode, db)) return null;
  const row: MfWatchlistEntry = {
    id: randomUUID(),
    schemeCode,
    notes: input.notes?.trim() || "",
    createdAt: timestamp()
  };
  db.insert(mfWatchlist).values(row).run();
  return row;
}

export function removeFundFromWatchlist(schemeCode: string, db: AppDb = getDb()) {
  db.delete(mfWatchlist).where(eq(mfWatchlist.schemeCode, schemeCode.trim())).run();
}

export function getCompanyBundle(id: string, db: AppDb = getDb()) {
  const company = getCompany(id, db);
  if (!company) return null;

  return {
    company,
    documents: listDocuments({ companyId: id }, db),
    memos: listMemos({ companyId: id }, db),
    decisionLogs: listDecisionLogs({ companyId: id }, db),
    questions: listResearchQuestions({ companyId: id }, db),
    evidenceItems: listEvidenceItems({ companyId: id }, db),
    thesisRecords: listThesisRecords({ companyId: id }, db),
    latestThesis: getLatestThesisRecord(id, db)
  };
}

export function getDashboardData(db: AppDb = getDb()) {
  const allCompanies = listCompanies({}, db);
  const allMemos = listMemos({}, db);
  const allEvidence = listEvidenceItems({}, db);
  const latestTheses = allCompanies
    .map((company) => getLatestThesisRecord(company.id, db))
    .filter((record): record is ThesisRecord => Boolean(record));
  return {
    companies: allCompanies,
    watchlist: allCompanies.filter((company) => company.status === "Watchlist"),
    holdings: allCompanies.filter((company) => company.status === "Owned"),
    upcomingReviews: allCompanies
      .filter((company) => company.reviewDate)
      .sort((a, b) => a.reviewDate.localeCompare(b.reviewDate))
      .slice(0, 8),
    openQuestions: listResearchQuestions({ status: "Open" }, db).slice(0, 8),
    recentMemos: allMemos.slice(0, 8),
    monitorItems: listMonitorItems({}, db).slice(0, 8),
    evidenceItems: allEvidence.slice(0, 8),
    unsupportedEvidence: allEvidence.filter(
      (item) => !item.sourceDocumentId && !item.citation.trim() && !item.sourceUrl.trim()
    ),
    latestTheses,
    weakeningTheses: latestTheses.filter((record) => record.status === "Weakening" || record.status === "Broken")
  };
}
