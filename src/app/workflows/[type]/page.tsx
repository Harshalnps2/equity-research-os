import { notFound } from "next/navigation";
import { createMemoAction } from "@/lib/actions";
import { getPromptByName, listCompanies, listDocuments } from "@/lib/db/repository";
import { seedDatabase } from "@/lib/db/seed";
import { interpolatePrompt } from "@/lib/prompts";
import { getWorkflowDefinition, markdownSkeleton } from "@/lib/workflows";
import { Field, PageHeader, Panel, SelectInput, SubmitButton, TextArea, TextInput } from "@/components/ui";

export default async function WorkflowPage({
  params,
  searchParams
}: {
  params: Promise<{ type: string }>;
  searchParams: Promise<{ companyId?: string }>;
}) {
  seedDatabase();
  const [{ type }, query] = await Promise.all([params, searchParams]);
  const workflow = getWorkflowDefinition(type);
  if (!workflow) notFound();

  const companies = listCompanies();
  const selectedCompany = companies.find((company) => company.id === query.companyId) ?? companies[0];
  const companyDocuments = selectedCompany ? listDocuments({ companyId: selectedCompany.id }) : [];
  const prompt = getPromptByName(workflow.promptName);
  const sourceList = companyDocuments.length
    ? companyDocuments.map((document) => `${document.type}: ${document.title} ${document.url || document.filePath}`).join("\n")
    : "No sources attached.";
  const promptPreview =
    prompt && selectedCompany
      ? interpolatePrompt(prompt.templateBody, {
          ticker: selectedCompany.ticker,
          companyName: selectedCompany.name,
          sourceList,
          thesis: selectedCompany.thesisSummary,
          valuationAssumptions: "Use the valuation builder assumptions or paste them here.",
          quarter: "{{quarter}}",
          priorPeriod: "{{priorPeriod}}"
        })
      : "No prompt template found.";

  return (
    <div className="space-y-5">
      <PageHeader title={workflow.name} description={workflow.description} />

      <Panel title="Company">
        <form className="grid gap-3 md:grid-cols-[1fr_auto]" action={`/workflows/${workflow.slug}`}>
          <SelectInput name="companyId" defaultValue={selectedCompany?.id ?? ""}>
            {companies.map((company) => (
              <option key={company.id} value={company.id}>
                {company.ticker} - {company.name}
              </option>
            ))}
          </SelectInput>
          <button className="focus-ring rounded-md border border-line bg-white px-3 py-2 text-sm font-semibold hover:bg-slate-100">
            Load
          </button>
        </form>
      </Panel>

      <div className="grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
        <Panel title="Output Structure">
          <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700">
            {workflow.sections.map((section) => (
              <li key={section}>{section}</li>
            ))}
          </ol>
        </Panel>

        <Panel title="Prompt Preview">
          <pre className="max-h-[520px] overflow-auto whitespace-pre-wrap rounded-md border border-line bg-slate-950 p-4 font-mono text-xs leading-5 text-slate-100">
            {promptPreview}
          </pre>
        </Panel>
      </div>

      {selectedCompany ? (
        <Panel title="Create Memo From Workflow">
          <form action={createMemoAction} className="grid gap-3">
            <input type="hidden" name="companyId" value={selectedCompany.id} />
            <input type="hidden" name="workflowType" value={workflow.name} />
            <input type="hidden" name="memoType" value={workflow.memoType} />
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="Title">
                <TextInput name="title" defaultValue={`${selectedCompany.ticker} ${workflow.name}`} />
              </Field>
              <Field label="Citation text">
                <TextInput name="citation" placeholder="2024 10-K, p. 37" />
              </Field>
            </div>
            <Field label="Attach source documents">
              <SelectInput name="sourceDocumentIds" multiple size={Math.min(Math.max(companyDocuments.length, 3), 7)}>
                {companyDocuments.map((document) => (
                  <option key={document.id} value={document.id}>
                    {document.type}: {document.title}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Markdown">
              <TextArea name="markdown" defaultValue={markdownSkeleton(workflow)} rows={22} />
            </Field>
            <SubmitButton>Create memo</SubmitButton>
          </form>
        </Panel>
      ) : null}
    </div>
  );
}
