import Link from "next/link";
import { notFound } from "next/navigation";
import { FileDown, Plus, Save } from "lucide-react";
import {
  createDecisionLogAction,
  createDocumentAction,
  createEvidenceItemAction,
  createMemoAction,
  createResearchQuestionAction,
  createThesisRecordAction,
  updateCompanyAction
} from "@/lib/actions";
import { getCompanyBundle } from "@/lib/db/repository";
import { seedDatabase } from "@/lib/db/seed";
import {
  companyStatuses,
  confidenceLevels,
  convictionLevels,
  documentTypes,
  evidenceStances,
  evidenceTypes,
  memoTypes,
  thesisStatuses,
  workflowTypes
} from "@/lib/options";
import { Badge, Field, PageHeader, Panel, SecondaryLink, SelectInput, SubmitButton, TextArea, TextInput } from "@/components/ui";

export default async function CompanyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  seedDatabase();
  const { id } = await params;
  const bundle = getCompanyBundle(id);

  if (!bundle) notFound();

  const { company, documents, memos, decisionLogs, questions, evidenceItems, thesisRecords, latestThesis } = bundle;

  return (
    <div className="space-y-5">
      <PageHeader
        title={`${company.ticker} - ${company.name}`}
        description={`${company.exchange} / ${company.sector} / ${company.industry}`}
        action={
          <SecondaryLink href={`/api/export/company/${company.id}`}>
            <span className="inline-flex items-center gap-2">
              <FileDown className="h-4 w-4" />
              Export pack
            </span>
          </SecondaryLink>
        }
      />

      <Panel title="Company Profile">
        <form action={updateCompanyAction} className="grid gap-3">
          <input type="hidden" name="id" value={company.id} />
          <div className="grid gap-3 md:grid-cols-4">
            <Field label="Ticker">
              <TextInput name="ticker" defaultValue={company.ticker} required />
            </Field>
            <Field label="Company name">
              <TextInput name="name" defaultValue={company.name} required />
            </Field>
            <Field label="Exchange">
              <TextInput name="exchange" defaultValue={company.exchange} />
            </Field>
            <Field label="Status">
              <SelectInput name="status" defaultValue={company.status}>
                {companyStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </SelectInput>
            </Field>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <Field label="Sector">
              <TextInput name="sector" defaultValue={company.sector} />
            </Field>
            <Field label="Industry">
              <TextInput name="industry" defaultValue={company.industry} />
            </Field>
            <Field label="Tags">
              <TextInput name="tags" defaultValue={company.tags} />
            </Field>
          </div>
          <Field label="Description">
            <TextArea name="description" defaultValue={company.description} />
          </Field>
          <div className="grid gap-3 lg:grid-cols-2">
            <Field label="Thesis summary">
              <TextArea name="thesisSummary" defaultValue={company.thesisSummary} />
            </Field>
            <Field label="Bear case summary">
              <TextArea name="bearCaseSummary" defaultValue={company.bearCaseSummary} />
            </Field>
          </div>
          <div className="grid gap-3 md:grid-cols-5">
            <Field label="Current price">
              <TextInput name="currentPrice" defaultValue={company.currentPrice ?? ""} inputMode="decimal" />
            </Field>
            <Field label="Bear value">
              <TextInput name="bearCaseValue" defaultValue={company.bearCaseValue ?? ""} inputMode="decimal" />
            </Field>
            <Field label="Base value">
              <TextInput name="baseCaseValue" defaultValue={company.baseCaseValue ?? ""} inputMode="decimal" />
            </Field>
            <Field label="Bull value">
              <TextInput name="bullCaseValue" defaultValue={company.bullCaseValue ?? ""} inputMode="decimal" />
            </Field>
            <Field label="Review date">
              <TextInput name="reviewDate" type="date" defaultValue={company.reviewDate} />
            </Field>
          </div>
          <SubmitButton>
            <span className="inline-flex items-center gap-2">
              <Save className="h-4 w-4" />
              Save profile
            </span>
          </SubmitButton>
        </form>
      </Panel>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Documents">
          <form action={createDocumentAction} className="mb-4 grid gap-3">
            <input type="hidden" name="companyId" value={company.id} />
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="Document type">
                <SelectInput name="type">
                  {documentTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </SelectInput>
              </Field>
              <Field label="Title">
                <TextInput name="title" required placeholder="2025 10-K" />
              </Field>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="File path">
                <TextInput name="filePath" placeholder="/local/path/to/file.pdf" />
              </Field>
              <Field label="URL">
                <TextInput name="url" placeholder="https://..." />
              </Field>
            </div>
            <Field label="Notes">
              <TextArea name="notes" />
            </Field>
            <SubmitButton>
              <span className="inline-flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add document
              </span>
            </SubmitButton>
          </form>
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Title</th>
                  <th>Path / URL</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((document) => (
                  <tr key={document.id}>
                    <td>{document.type}</td>
                    <td>{document.title}</td>
                    <td className="font-mono text-xs">{document.url || document.filePath || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Research Questions">
          <form action={createResearchQuestionAction} className="mb-4 grid gap-3">
            <input type="hidden" name="companyId" value={company.id} />
            <Field label="Question">
              <TextArea name="question" placeholder="What would disconfirm the thesis?" required />
            </Field>
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="Status">
                <SelectInput name="status" defaultValue="Open">
                  <option value="Open">Open</option>
                  <option value="Closed">Closed</option>
                </SelectInput>
              </Field>
              <Field label="Due date">
                <TextInput name="dueDate" type="date" />
              </Field>
            </div>
            <SubmitButton>Add question</SubmitButton>
          </form>
          <div className="space-y-3">
            {questions.map((question) => (
              <div key={question.id} className="rounded-md border border-line bg-slate-50 p-3 text-sm">
                <p>{question.question}</p>
                <p className="mt-2 text-xs text-slate-500">
                  {question.status} / Due {question.dueDate || "not set"}
                </p>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel
          title="Evidence Ledger"
          description="Attach claim-level evidence, confidence, verification date, and falsification triggers."
        >
          <form action={createEvidenceItemAction} className="mb-4 grid gap-3">
            <input type="hidden" name="companyId" value={company.id} />
            <Field label="Claim">
              <TextArea name="claim" placeholder="Specific claim this evidence supports or challenges." required />
            </Field>
            <div className="grid gap-3 md:grid-cols-3">
              <Field label="Type">
                <SelectInput name="evidenceType">
                  {evidenceTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </SelectInput>
              </Field>
              <Field label="Stance">
                <SelectInput name="stance">
                  {evidenceStances.map((stance) => (
                    <option key={stance} value={stance}>
                      {stance}
                    </option>
                  ))}
                </SelectInput>
              </Field>
              <Field label="Confidence">
                <SelectInput name="confidence" defaultValue="Medium">
                  {confidenceLevels.map((confidence) => (
                    <option key={confidence} value={confidence}>
                      {confidence}
                    </option>
                  ))}
                </SelectInput>
              </Field>
            </div>
            <Field label="Source document">
              <SelectInput name="sourceDocumentId">
                <option value="">No document linked</option>
                {documents.map((document) => (
                  <option key={document.id} value={document.id}>
                    {document.type}: {document.title}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="Citation">
                <TextInput name="citation" placeholder="2024 10-K, p. 37" />
              </Field>
              <Field label="Last verified">
                <TextInput name="lastVerifiedDate" type="date" />
              </Field>
            </div>
            <Field label="Source URL">
              <TextInput name="sourceUrl" placeholder="https://..." />
            </Field>
            <Field label="Disproves thesis if">
              <TextArea name="disprovesThesisIf" required />
            </Field>
            <Field label="Notes">
              <TextArea name="notes" />
            </Field>
            <SubmitButton>Add evidence</SubmitButton>
          </form>

          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Claim</th>
                  <th>Stance</th>
                  <th>Confidence</th>
                  <th>Verified</th>
                </tr>
              </thead>
              <tbody>
                {evidenceItems.map((item) => (
                  <tr key={item.id}>
                    <td className="max-w-md">{item.claim}</td>
                    <td>
                      <Badge tone={item.stance === "Contradicts" ? "red" : item.stance === "Supports" ? "green" : "slate"}>
                        {item.stance}
                      </Badge>
                    </td>
                    <td>{item.confidence}</td>
                    <td>{item.lastVerifiedDate || "Not set"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel
          title="Thesis Tracker"
          description="Create dated thesis versions so changes are visible and reviewable."
        >
          {latestThesis ? (
            <div className="mb-4 rounded-md border border-line bg-slate-50 p-3 text-sm">
              <div className="mb-2 flex flex-wrap gap-2">
                <Badge tone={latestThesis.status === "Intact" ? "green" : latestThesis.status === "Broken" ? "red" : "amber"}>
                  {latestThesis.status}
                </Badge>
                <Badge>{latestThesis.conviction}</Badge>
                <span className="rounded bg-white px-2 py-1 text-xs font-semibold text-slate-700">
                  {latestThesis.versionDate}
                </span>
              </div>
              <p>{latestThesis.thesis}</p>
              <p className="mt-2 text-xs text-slate-500">Change my mind: {latestThesis.changeMind}</p>
            </div>
          ) : null}
          <form action={createThesisRecordAction} className="mb-4 grid gap-3">
            <input type="hidden" name="companyId" value={company.id} />
            <div className="grid gap-3 md:grid-cols-3">
              <Field label="Version date">
                <TextInput name="versionDate" type="date" required />
              </Field>
              <Field label="Status">
                <SelectInput name="status" defaultValue="Needs work">
                  {thesisStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </SelectInput>
              </Field>
              <Field label="Conviction">
                <SelectInput name="conviction" defaultValue="Watch only">
                  {convictionLevels.map((conviction) => (
                    <option key={conviction} value={conviction}>
                      {conviction}
                    </option>
                  ))}
                </SelectInput>
              </Field>
            </div>
            <Field label="Thesis">
              <TextArea name="thesis" defaultValue={company.thesisSummary} required />
            </Field>
            <Field label="Key assumptions">
              <TextArea name="keyAssumptions" required />
            </Field>
            <Field label="Disconfirming evidence">
              <TextArea name="disconfirmingEvidence" defaultValue={company.bearCaseSummary} required />
            </Field>
            <Field label="Evidence summary">
              <TextArea name="evidenceSummary" required />
            </Field>
            <Field label="What would make me change my mind">
              <TextArea name="changeMind" required />
            </Field>
            <Field label="Review date">
              <TextInput name="reviewDate" type="date" defaultValue={company.reviewDate} />
            </Field>
            <SubmitButton>Add thesis version</SubmitButton>
          </form>

          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Conviction</th>
                  <th>Review</th>
                </tr>
              </thead>
              <tbody>
                {thesisRecords.map((record) => (
                  <tr key={record.id}>
                    <td>{record.versionDate}</td>
                    <td>{record.status}</td>
                    <td>{record.conviction}</td>
                    <td>{record.reviewDate || "Not set"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      <Panel title="Memo Editor">
        <form action={createMemoAction} className="grid gap-3">
          <input type="hidden" name="companyId" value={company.id} />
          <div className="grid gap-3 md:grid-cols-3">
            <Field label="Workflow">
              <SelectInput name="workflowType">
                {workflowTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Memo type">
              <SelectInput name="memoType">
                {memoTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Title">
              <TextInput name="title" required placeholder={`${company.ticker} memo`} />
            </Field>
          </div>
          <Field label="Markdown">
            <TextArea
              name="markdown"
              placeholder="# Executive summary&#10;&#10;## Key evidence&#10;&#10;## What would change my mind"
              required
            />
          </Field>
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Attach source documents">
              <SelectInput name="sourceDocumentIds" multiple size={Math.min(Math.max(documents.length, 3), 6)}>
                {documents.map((document) => (
                  <option key={document.id} value={document.id}>
                    {document.type}: {document.title}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Citation text">
              <TextInput name="citation" placeholder="2024 10-K, p. 37" />
            </Field>
          </div>
          <SubmitButton>Create memo</SubmitButton>
        </form>

        <div className="mt-5 overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Memo</th>
                <th>Workflow</th>
                <th>Sources</th>
                <th>Updated</th>
                <th>Export</th>
              </tr>
            </thead>
            <tbody>
              {memos.map((memo) => (
                <tr key={memo.id}>
                  <td>
                    <Link href="/memos" className="font-semibold text-accent hover:underline">
                      {memo.title}
                    </Link>
                  </td>
                  <td>{memo.workflowType}</td>
                  <td>{memo.sourceWarning ? "Needs sources" : "Attached"}</td>
                  <td>{memo.updatedAt.slice(0, 10)}</td>
                  <td>
                    <a className="text-accent hover:underline" href={`/api/export/memo/${memo.id}`}>
                      Markdown
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="Decision Log">
        <form action={createDecisionLogAction} className="grid gap-3">
          <input type="hidden" name="companyId" value={company.id} />
          <div className="grid gap-3 md:grid-cols-4">
            <Field label="Date">
              <TextInput name="date" type="date" required />
            </Field>
            <Field label="Position status">
              <SelectInput name="positionStatus" defaultValue={company.status}>
                {companyStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Current price">
              <TextInput name="currentPrice" defaultValue={company.currentPrice ?? ""} />
            </Field>
            <Field label="Market cap">
              <TextInput name="marketCap" />
            </Field>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <Field label="Bear value">
              <TextInput name="bearCaseValue" defaultValue={company.bearCaseValue ?? ""} />
            </Field>
            <Field label="Base value">
              <TextInput name="baseCaseValue" defaultValue={company.baseCaseValue ?? ""} />
            </Field>
            <Field label="Bull value">
              <TextInput name="bullCaseValue" defaultValue={company.bullCaseValue ?? ""} />
            </Field>
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            <Field label="Thesis">
              <TextArea name="thesis" defaultValue={company.thesisSummary} required />
            </Field>
            <Field label="Why now">
              <TextArea name="whyNow" required />
            </Field>
            <Field label="Variant perception">
              <TextArea name="variantPerception" required />
            </Field>
            <Field label="Key assumptions">
              <TextArea name="keyAssumptions" required />
            </Field>
            <Field label="Main risks">
              <TextArea name="mainRisks" defaultValue={company.bearCaseSummary} required />
            </Field>
            <Field label="Disconfirming evidence">
              <TextArea name="disconfirmingEvidence" required />
            </Field>
            <Field label="Catalysts">
              <TextArea name="catalysts" />
            </Field>
            <Field label="Position sizing logic">
              <TextArea name="positionSizingLogic" />
            </Field>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Review date">
              <TextInput name="reviewDate" type="date" defaultValue={company.reviewDate} />
            </Field>
            <Field label="What would make me change my mind">
              <TextInput name="changeMind" />
            </Field>
          </div>
          <SubmitButton>Create decision log</SubmitButton>
        </form>

        <div className="mt-5 overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Status</th>
                <th>Base</th>
                <th>Review</th>
                <th>Export</th>
              </tr>
            </thead>
            <tbody>
              {decisionLogs.map((decision) => (
                <tr key={decision.id}>
                  <td>{decision.date}</td>
                  <td>{decision.positionStatus}</td>
                  <td>{decision.baseCaseValue ?? "-"}</td>
                  <td>{decision.reviewDate}</td>
                  <td>
                    <a className="text-accent hover:underline" href={`/api/export/decision/${decision.id}`}>
                      Markdown
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
