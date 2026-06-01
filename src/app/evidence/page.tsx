import Link from "next/link";
import { Plus } from "lucide-react";
import { createEvidenceItemAction } from "@/lib/actions";
import { listCompanies, listDocuments, listEvidenceReferences } from "@/lib/db/repository";
import { seedDatabase } from "@/lib/db/seed";
import { confidenceLevels, evidenceStances, evidenceTypes } from "@/lib/options";
import { Badge, Field, PageHeader, Panel, SelectInput, SubmitButton, TextArea, TextInput } from "@/components/ui";

function stanceTone(stance: string) {
  if (stance === "Contradicts") return "red";
  if (stance === "Mixed") return "amber";
  if (stance === "Supports") return "green";
  return "slate";
}

function confidenceTone(confidence: string) {
  if (confidence === "High") return "green";
  if (confidence === "Low") return "red";
  return "slate";
}

export default async function EvidencePage({
  searchParams
}: {
  searchParams: Promise<{ q?: string; companyId?: string; stance?: string; confidence?: string }>;
}) {
  seedDatabase();
  const params = await searchParams;
  const companies = listCompanies();
  const documents = listDocuments();
  const evidence = listEvidenceReferences({
    query: params.q,
    companyId: params.companyId,
    stance: params.stance,
    confidence: params.confidence
  });
  const selectedCompanyId = params.companyId ?? "";
  const documentsForSelectedCompany = selectedCompanyId
    ? documents.filter((document) => document.companyId === selectedCompanyId)
    : documents;
  const unsupported = evidence.filter(
    (item) => !item.sourceDocumentId && !item.citation.trim() && !item.sourceUrl.trim()
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Evidence Ledger"
        description="Claim-level source discipline: every important claim gets a source, confidence level, verification date, and falsification trigger."
      />

      <div className="grid gap-3 md:grid-cols-4">
        {[
          ["Evidence items", evidence.length],
          ["Contradictory", evidence.filter((item) => item.stance === "Contradicts").length],
          ["Low confidence", evidence.filter((item) => item.confidence === "Low").length],
          ["Missing source", unsupported.length]
        ].map(([label, count]) => (
          <div key={label} className="rounded-md border border-line bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-normal text-slate-500">{label}</p>
            <p className="mt-2 text-3xl font-semibold text-ink">{count}</p>
          </div>
        ))}
      </div>

      <Panel title="Search and Filters">
        <form className="grid gap-3 lg:grid-cols-[1fr_220px_180px_180px_auto]" action="/evidence">
          <TextInput name="q" placeholder="Search claims, citations, notes, falsifiers" defaultValue={params.q ?? ""} />
          <SelectInput name="companyId" defaultValue={selectedCompanyId}>
            <option value="">All companies</option>
            {companies.map((company) => (
              <option key={company.id} value={company.id}>
                {company.ticker}
              </option>
            ))}
          </SelectInput>
          <SelectInput name="stance" defaultValue={params.stance ?? ""}>
            <option value="">All stances</option>
            {evidenceStances.map((stance) => (
              <option key={stance} value={stance}>
                {stance}
              </option>
            ))}
          </SelectInput>
          <SelectInput name="confidence" defaultValue={params.confidence ?? ""}>
            <option value="">All confidence</option>
            {confidenceLevels.map((confidence) => (
              <option key={confidence} value={confidence}>
                {confidence}
              </option>
            ))}
          </SelectInput>
          <button className="focus-ring rounded-md border border-line bg-white px-3 py-2 text-sm font-semibold hover:bg-slate-100">
            Filter
          </button>
        </form>
      </Panel>

      <div className="grid gap-5 xl:grid-cols-[1.25fr_0.9fr]">
        <Panel title="Ledger">
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Claim</th>
                  <th>Type</th>
                  <th>Stance</th>
                  <th>Confidence</th>
                  <th>Source</th>
                  <th>Verified</th>
                  <th>Falsifier</th>
                </tr>
              </thead>
              <tbody>
                {evidence.map((item) => (
                  <tr key={item.id}>
                    <td>
                      {item.company ? (
                        <Link className="font-semibold text-accent hover:underline" href={`/companies/${item.company.id}`}>
                          {item.company.ticker}
                        </Link>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="max-w-md">{item.claim}</td>
                    <td>{item.evidenceType}</td>
                    <td>
                      <Badge tone={stanceTone(item.stance)}>{item.stance}</Badge>
                    </td>
                    <td>
                      <Badge tone={confidenceTone(item.confidence)}>{item.confidence}</Badge>
                    </td>
                    <td className="max-w-xs">
                      <div className="space-y-1">
                        <p>{item.document ? `${item.document.type}: ${item.document.title}` : "Manual source"}</p>
                        <p className="text-xs text-slate-500">{item.citation || item.sourceUrl || "Needs source"}</p>
                      </div>
                    </td>
                    <td>{item.lastVerifiedDate || "Not set"}</td>
                    <td className="max-w-sm">{item.disprovesThesisIf}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Add Evidence">
          <form action={createEvidenceItemAction} className="grid gap-3">
            <Field label="Company">
              <SelectInput name="companyId" defaultValue={selectedCompanyId} required>
                {companies.map((company) => (
                  <option key={company.id} value={company.id}>
                    {company.ticker} - {company.name}
                  </option>
                ))}
              </SelectInput>
            </Field>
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
                {documentsForSelectedCompany.map((document) => {
                  const company = companies.find((item) => item.id === document.companyId);
                  return (
                    <option key={document.id} value={document.id}>
                      {company?.ticker ?? "Unknown"} - {document.type}: {document.title}
                    </option>
                  );
                })}
              </SelectInput>
            </Field>
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="Citation">
                <TextInput name="citation" placeholder="2024 10-K, p. 37" />
              </Field>
              <Field label="Source URL">
                <TextInput name="sourceUrl" placeholder="https://..." />
              </Field>
            </div>
            <Field label="Last verified date">
              <TextInput name="lastVerifiedDate" type="date" />
            </Field>
            <Field label="Disproves thesis if">
              <TextArea name="disprovesThesisIf" placeholder="Concrete evidence that would falsify or weaken the claim." required />
            </Field>
            <Field label="Notes">
              <TextArea name="notes" />
            </Field>
            <SubmitButton>
              <span className="inline-flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add evidence
              </span>
            </SubmitButton>
          </form>
        </Panel>
      </div>
    </div>
  );
}
