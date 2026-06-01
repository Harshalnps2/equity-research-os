import type {
  Company,
  DecisionLog,
  Memo,
  MemoSourceReference,
  PromptTemplate,
  ResearchDocument,
  ResearchQuestion
} from "./db/repository";

function value(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === "") return "Not set";
  return String(value);
}

function money(value: number | null | undefined) {
  if (value === null || value === undefined) return "Not set";
  return `$${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
}

function heading(level: number, text: string) {
  return `${"#".repeat(level)} ${text}`;
}

export function exportDecisionLogMarkdown(company: Company, decision: DecisionLog) {
  return [
    heading(1, `${company.ticker} Decision Log`),
    "",
    `- Date: ${value(decision.date)}`,
    `- Company: ${company.name}`,
    `- Ticker: ${company.ticker}`,
    `- Current price: ${money(decision.currentPrice)}`,
    `- Market cap: ${money(decision.marketCap)}`,
    `- Position status: ${value(decision.positionStatus)}`,
    `- Review date: ${value(decision.reviewDate)}`,
    "",
    heading(2, "Thesis"),
    decision.thesis,
    "",
    heading(2, "Why Now"),
    decision.whyNow,
    "",
    heading(2, "Variant Perception"),
    decision.variantPerception,
    "",
    heading(2, "Valuation"),
    `- Bear case value: ${money(decision.bearCaseValue)}`,
    `- Base case value: ${money(decision.baseCaseValue)}`,
    `- Bull case value: ${money(decision.bullCaseValue)}`,
    "",
    heading(2, "Key Assumptions"),
    decision.keyAssumptions,
    "",
    heading(2, "Main Risks"),
    decision.mainRisks,
    "",
    heading(2, "Disconfirming Evidence"),
    decision.disconfirmingEvidence,
    "",
    heading(2, "Catalysts"),
    decision.catalysts,
    "",
    heading(2, "Position Sizing Logic"),
    decision.positionSizingLogic,
    "",
    heading(2, "What Would Make Me Change My Mind"),
    decision.changeMind,
    "",
    "> Research support only. Not personalized investment advice.",
    ""
  ].join("\n");
}

export function exportMemoMarkdown(company: Company, memo: Memo, sources: MemoSourceReference[]) {
  const sourceLines =
    sources.length === 0
      ? ["- No sources attached. Add primary sources before relying on this memo."]
      : sources.map((source) => {
          const title = source.document ? `${source.document.type}: ${source.document.title}` : "Manual citation";
          return `- ${title}${source.citation ? ` (${source.citation})` : ""}`;
        });

  return [
    heading(1, memo.title),
    "",
    `- Company: ${company.name}`,
    `- Ticker: ${company.ticker}`,
    `- Workflow: ${memo.workflowType}`,
    `- Memo type: ${memo.memoType}`,
    `- Updated: ${memo.updatedAt}`,
    "",
    heading(2, "Sources"),
    ...sourceLines,
    "",
    memo.markdown,
    "",
    "> Research support only. Not personalized investment advice.",
    ""
  ].join("\n");
}

export function exportCompanyResearchPackMarkdown(input: {
  company: Company;
  documents: ResearchDocument[];
  memos: Memo[];
  decisionLogs: DecisionLog[];
  questions: ResearchQuestion[];
}) {
  const { company, documents, memos, decisionLogs, questions } = input;
  return [
    heading(1, `${company.ticker} Research Pack`),
    "",
    `- Company: ${company.name}`,
    `- Exchange: ${company.exchange}`,
    `- Sector: ${company.sector}`,
    `- Industry: ${company.industry}`,
    `- Status: ${company.status}`,
    `- Current price: ${money(company.currentPrice)}`,
    `- Review date: ${value(company.reviewDate)}`,
    `- Tags: ${value(company.tags)}`,
    "",
    heading(2, "Description"),
    company.description || "Not set",
    "",
    heading(2, "Thesis Summary"),
    company.thesisSummary || "Not set",
    "",
    heading(2, "Bear Case Summary"),
    company.bearCaseSummary || "Not set",
    "",
    heading(2, "Value Estimates"),
    `- Bear case: ${money(company.bearCaseValue)}`,
    `- Base case: ${money(company.baseCaseValue)}`,
    `- Bull case: ${money(company.bullCaseValue)}`,
    "",
    heading(2, "Documents"),
    ...(documents.length
      ? documents.map((document) => `- ${document.type}: ${document.title} ${document.url || document.filePath}`)
      : ["- None"]),
    "",
    heading(2, "Open Research Questions"),
    ...(questions.length ? questions.map((question) => `- [${question.status}] ${question.question}`) : ["- None"]),
    "",
    heading(2, "Memos"),
    ...(memos.length ? memos.map((memo) => `- ${memo.workflowType}: ${memo.title}`) : ["- None"]),
    "",
    heading(2, "Decision Logs"),
    ...(decisionLogs.length
      ? decisionLogs.map((decision) => `- ${decision.date}: ${decision.positionStatus}`)
      : ["- None"]),
    "",
    "> Research support only. Not personalized investment advice.",
    ""
  ].join("\n");
}

export function exportPromptsJson(promptRows: PromptTemplate[]) {
  return JSON.stringify(
    promptRows.map((prompt) => ({
      name: prompt.name,
      description: prompt.description,
      category: prompt.category,
      variables: JSON.parse(prompt.variables || "[]"),
      templateBody: prompt.templateBody
    })),
    null,
    2
  );
}

export function attachmentResponse(content: string, filename: string, contentType: string) {
  return new Response(content, {
    headers: {
      "content-type": `${contentType}; charset=utf-8`,
      "content-disposition": `attachment; filename="${filename}"`
    }
  });
}
