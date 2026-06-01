import Link from "next/link";
import { FileDown, Plus, Save } from "lucide-react";
import { createMemoAction, updateMemoAction } from "@/lib/actions";
import { getMemoSourceReferences, listCompanies, listDocuments, listMemos } from "@/lib/db/repository";
import { seedDatabase } from "@/lib/db/seed";
import { memoTypes, workflowTypes } from "@/lib/options";
import { Badge, Field, PageHeader, Panel, SelectInput, SubmitButton, TextArea, TextInput } from "@/components/ui";

export default async function MemosPage({
  searchParams
}: {
  searchParams: Promise<{ q?: string; workflowType?: string; companyId?: string }>;
}) {
  seedDatabase();
  const params = await searchParams;
  const companies = listCompanies();
  const documents = listDocuments();
  const memos = listMemos({ query: params.q, workflowType: params.workflowType, companyId: params.companyId });
  const companyById = new Map(companies.map((company) => [company.id, company]));

  return (
    <div className="space-y-5">
      <PageHeader
        title="Memo Editor"
        description="Markdown memos by company and workflow type, with manual source attachments and citation text."
      />

      <Panel title="Search and Filters">
        <form className="grid gap-3 md:grid-cols-[1fr_220px_220px_auto]" action="/memos">
          <TextInput name="q" placeholder="Search memo title or body" defaultValue={params.q ?? ""} />
          <SelectInput name="workflowType" defaultValue={params.workflowType ?? ""}>
            <option value="">All workflows</option>
            {workflowTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </SelectInput>
          <SelectInput name="companyId" defaultValue={params.companyId ?? ""}>
            <option value="">All companies</option>
            {companies.map((company) => (
              <option key={company.id} value={company.id}>
                {company.ticker}
              </option>
            ))}
          </SelectInput>
          <button className="focus-ring rounded-md border border-line bg-white px-3 py-2 text-sm font-semibold hover:bg-slate-100">
            Filter
          </button>
        </form>
      </Panel>

      <div className="grid gap-5 xl:grid-cols-[1fr_0.72fr]">
        <div className="space-y-4">
          {memos.map((memo) => {
            const company = companyById.get(memo.companyId);
            const sourceRefs = getMemoSourceReferences(memo.id);
            return (
              <Panel
                key={memo.id}
                title={memo.title}
                description={`${company?.ticker ?? "Unknown"} / ${memo.workflowType} / Updated ${memo.updatedAt.slice(0, 10)}`}
              >
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  {memo.sourceWarning ? (
                    <Badge tone="amber">No sources attached</Badge>
                  ) : (
                    <Badge tone="green">{sourceRefs.length} source reference{sourceRefs.length === 1 ? "" : "s"}</Badge>
                  )}
                  <a
                    className="focus-ring inline-flex items-center gap-2 rounded-md border border-line px-3 py-2 text-sm font-semibold hover:bg-slate-100"
                    href={`/api/export/memo/${memo.id}`}
                  >
                    <FileDown className="h-4 w-4" />
                    Export Markdown
                  </a>
                </div>
                <form action={updateMemoAction} className="grid gap-3">
                  <input type="hidden" name="id" value={memo.id} />
                  <input type="hidden" name="companyId" value={memo.companyId} />
                  <div className="grid gap-3 md:grid-cols-3">
                    <Field label="Title">
                      <TextInput name="title" defaultValue={memo.title} />
                    </Field>
                    <Field label="Workflow">
                      <SelectInput name="workflowType" defaultValue={memo.workflowType}>
                        {workflowTypes.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </SelectInput>
                    </Field>
                    <Field label="Memo type">
                      <SelectInput name="memoType" defaultValue={memo.memoType}>
                        {memoTypes.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </SelectInput>
                    </Field>
                  </div>
                  <Field label="Markdown">
                    <TextArea name="markdown" defaultValue={memo.markdown} rows={16} />
                  </Field>
                  {sourceRefs.length ? (
                    <div className="rounded-md border border-line bg-slate-50 p-3 text-sm">
                      <p className="mb-2 text-xs font-semibold uppercase tracking-normal text-slate-500">Sources</p>
                      <ul className="space-y-1">
                        {sourceRefs.map((source) => (
                          <li key={source.id}>
                            {source.document ? `${source.document.type}: ${source.document.title}` : "Manual citation"}
                            {source.citation ? ` - ${source.citation}` : ""}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  <SubmitButton>
                    <span className="inline-flex items-center gap-2">
                      <Save className="h-4 w-4" />
                      Save memo
                    </span>
                  </SubmitButton>
                </form>
              </Panel>
            );
          })}
        </div>

        <Panel title="Create Memo">
          <form action={createMemoAction} className="grid gap-3">
            <Field label="Company">
              <SelectInput name="companyId" required>
                {companies.map((company) => (
                  <option key={company.id} value={company.id}>
                    {company.ticker} - {company.name}
                  </option>
                ))}
              </SelectInput>
            </Field>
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
              <TextInput name="title" required />
            </Field>
            <Field label="Markdown">
              <TextArea name="markdown" rows={16} required />
            </Field>
            <Field label="Attach source documents">
              <SelectInput name="sourceDocumentIds" multiple size={Math.min(Math.max(documents.length, 3), 7)}>
                {documents.map((document) => {
                  const company = companyById.get(document.companyId);
                  return (
                    <option key={document.id} value={document.id}>
                      {company?.ticker ?? "Unknown"} - {document.type}: {document.title}
                    </option>
                  );
                })}
              </SelectInput>
            </Field>
            <Field label="Citation text">
              <TextInput name="citation" placeholder="2024 10-K, p. 37" />
            </Field>
            <SubmitButton>
              <span className="inline-flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Create memo
              </span>
            </SubmitButton>
          </form>
        </Panel>
      </div>

      <div className="rounded-md border border-line bg-white p-4 text-sm text-slate-600">
        <Link className="font-semibold text-accent hover:underline" href="/documents">
          Add documents
        </Link>{" "}
        before finalizing a memo. Memos without attached documents or citation text show a source warning.
      </div>
    </div>
  );
}
