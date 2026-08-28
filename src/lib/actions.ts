"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  addFundToWatchlist,
  createCompany,
  createDecisionLog,
  createDocument,
  createEvidenceItem,
  createMemo,
  createMonitorItem,
  createPrompt,
  createResearchQuestion,
  createThesisRecord,
  removeFundFromWatchlist,
  updateCompany,
  updateMemo,
  updatePrompt,
  upsertMfSchemes
} from "./db/repository";
import { fetchNavAll } from "./markets/amfi";

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function optionalNumberText(formData: FormData, key: string) {
  const value = text(formData, key);
  return value === "" ? null : value;
}

function optionalNumber(formData: FormData, key: string) {
  const value = text(formData, key);
  if (value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export async function createCompanyAction(formData: FormData) {
  const company = createCompany({
    ticker: text(formData, "ticker"),
    name: text(formData, "name"),
    exchange: text(formData, "exchange"),
    sector: text(formData, "sector"),
    industry: text(formData, "industry"),
    description: text(formData, "description"),
    status: text(formData, "status"),
    thesisSummary: text(formData, "thesisSummary"),
    bearCaseSummary: text(formData, "bearCaseSummary"),
    baseCaseValue: optionalNumber(formData, "baseCaseValue"),
    bullCaseValue: optionalNumber(formData, "bullCaseValue"),
    bearCaseValue: optionalNumber(formData, "bearCaseValue"),
    currentPrice: optionalNumber(formData, "currentPrice"),
    reviewDate: text(formData, "reviewDate"),
    tags: text(formData, "tags")
  });
  revalidatePath("/");
  revalidatePath("/companies");
  redirect(`/companies/${company.id}`);
}

export async function updateCompanyAction(formData: FormData) {
  const id = text(formData, "id");
  updateCompany(id, {
    ticker: text(formData, "ticker"),
    name: text(formData, "name"),
    exchange: text(formData, "exchange"),
    sector: text(formData, "sector"),
    industry: text(formData, "industry"),
    description: text(formData, "description"),
    status: text(formData, "status"),
    thesisSummary: text(formData, "thesisSummary"),
    bearCaseSummary: text(formData, "bearCaseSummary"),
    baseCaseValue: optionalNumber(formData, "baseCaseValue"),
    bullCaseValue: optionalNumber(formData, "bullCaseValue"),
    bearCaseValue: optionalNumber(formData, "bearCaseValue"),
    currentPrice: optionalNumber(formData, "currentPrice"),
    reviewDate: text(formData, "reviewDate"),
    tags: text(formData, "tags")
  });
  revalidatePath("/");
  revalidatePath("/companies");
  revalidatePath(`/companies/${id}`);
}

export async function createDocumentAction(formData: FormData) {
  const companyId = text(formData, "companyId");
  createDocument({
    companyId,
    type: text(formData, "type"),
    title: text(formData, "title"),
    filePath: text(formData, "filePath"),
    url: text(formData, "url"),
    notes: text(formData, "notes")
  });
  revalidatePath("/");
  revalidatePath("/documents");
  revalidatePath(`/companies/${companyId}`);
}

export async function createPromptAction(formData: FormData) {
  createPrompt({
    name: text(formData, "name"),
    description: text(formData, "description"),
    category: text(formData, "category"),
    templateBody: text(formData, "templateBody"),
    variables: text(formData, "variables")
  });
  revalidatePath("/prompts");
}

export async function updatePromptAction(formData: FormData) {
  const id = text(formData, "id");
  updatePrompt(id, {
    name: text(formData, "name"),
    description: text(formData, "description"),
    category: text(formData, "category"),
    templateBody: text(formData, "templateBody"),
    variables: text(formData, "variables")
  });
  revalidatePath("/prompts");
}

export async function createMemoAction(formData: FormData) {
  const companyId = text(formData, "companyId");
  const sourceDocumentIds = formData
    .getAll("sourceDocumentIds")
    .filter((value): value is string => typeof value === "string" && value !== "");
  createMemo({
    companyId,
    workflowType: text(formData, "workflowType"),
    memoType: text(formData, "memoType"),
    title: text(formData, "title"),
    markdown: text(formData, "markdown"),
    sourceDocumentIds,
    citation: text(formData, "citation")
  });
  revalidatePath("/");
  revalidatePath("/memos");
  revalidatePath(`/companies/${companyId}`);
}

export async function updateMemoAction(formData: FormData) {
  const id = text(formData, "id");
  const companyId = text(formData, "companyId");
  updateMemo(id, {
    workflowType: text(formData, "workflowType"),
    memoType: text(formData, "memoType"),
    title: text(formData, "title"),
    markdown: text(formData, "markdown")
  });
  revalidatePath("/");
  revalidatePath("/memos");
  revalidatePath(`/companies/${companyId}`);
}

export async function createDecisionLogAction(formData: FormData) {
  const companyId = text(formData, "companyId");
  createDecisionLog({
    companyId,
    date: text(formData, "date"),
    currentPrice: optionalNumberText(formData, "currentPrice"),
    marketCap: optionalNumberText(formData, "marketCap"),
    positionStatus: text(formData, "positionStatus"),
    thesis: text(formData, "thesis"),
    whyNow: text(formData, "whyNow"),
    variantPerception: text(formData, "variantPerception"),
    baseCaseValue: optionalNumberText(formData, "baseCaseValue"),
    bearCaseValue: optionalNumberText(formData, "bearCaseValue"),
    bullCaseValue: optionalNumberText(formData, "bullCaseValue"),
    keyAssumptions: text(formData, "keyAssumptions"),
    mainRisks: text(formData, "mainRisks"),
    disconfirmingEvidence: text(formData, "disconfirmingEvidence"),
    catalysts: text(formData, "catalysts"),
    positionSizingLogic: text(formData, "positionSizingLogic"),
    reviewDate: text(formData, "reviewDate"),
    changeMind: text(formData, "changeMind")
  });
  revalidatePath("/");
  revalidatePath("/decision-log");
  revalidatePath(`/companies/${companyId}`);
}

export async function createMonitorItemAction(formData: FormData) {
  createMonitorItem({
    companyId: text(formData, "companyId") || null,
    ticker: text(formData, "ticker"),
    itemType: text(formData, "itemType"),
    note: text(formData, "note"),
    thesisImpact: text(formData, "thesisImpact"),
    eventDate: text(formData, "eventDate")
  });
  revalidatePath("/");
  revalidatePath("/portfolio");
}

export async function createResearchQuestionAction(formData: FormData) {
  const companyId = text(formData, "companyId");
  createResearchQuestion({
    companyId,
    question: text(formData, "question"),
    status: text(formData, "status"),
    dueDate: text(formData, "dueDate")
  });
  revalidatePath("/");
  revalidatePath(`/companies/${companyId}`);
}

export async function createEvidenceItemAction(formData: FormData) {
  const companyId = text(formData, "companyId");
  createEvidenceItem({
    companyId,
    claim: text(formData, "claim"),
    evidenceType: text(formData, "evidenceType"),
    stance: text(formData, "stance"),
    confidence: text(formData, "confidence"),
    sourceDocumentId: text(formData, "sourceDocumentId") || null,
    citation: text(formData, "citation"),
    sourceUrl: text(formData, "sourceUrl"),
    lastVerifiedDate: text(formData, "lastVerifiedDate"),
    disprovesThesisIf: text(formData, "disprovesThesisIf"),
    notes: text(formData, "notes")
  });
  revalidatePath("/");
  revalidatePath("/evidence");
  revalidatePath(`/companies/${companyId}`);
}

export async function refreshMfSchemesAction() {
  const schemes = await fetchNavAll();
  upsertMfSchemes(schemes);
  revalidatePath("/funds");
}

export async function addFundToWatchlistAction(formData: FormData) {
  addFundToWatchlist({
    schemeCode: text(formData, "schemeCode"),
    notes: text(formData, "notes")
  });
  revalidatePath("/funds");
  revalidatePath(`/funds/${text(formData, "schemeCode")}`);
}

export async function removeFundFromWatchlistAction(formData: FormData) {
  const schemeCode = text(formData, "schemeCode");
  removeFundFromWatchlist(schemeCode);
  revalidatePath("/funds");
  revalidatePath(`/funds/${schemeCode}`);
}

export async function createThesisRecordAction(formData: FormData) {
  const companyId = text(formData, "companyId");
  createThesisRecord({
    companyId,
    versionDate: text(formData, "versionDate"),
    status: text(formData, "status"),
    conviction: text(formData, "conviction"),
    thesis: text(formData, "thesis"),
    keyAssumptions: text(formData, "keyAssumptions"),
    disconfirmingEvidence: text(formData, "disconfirmingEvidence"),
    changeMind: text(formData, "changeMind"),
    evidenceSummary: text(formData, "evidenceSummary"),
    reviewDate: text(formData, "reviewDate")
  });
  revalidatePath("/");
  revalidatePath("/thesis");
  revalidatePath(`/companies/${companyId}`);
}
