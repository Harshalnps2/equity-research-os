import Link from "next/link";
import { Plus } from "lucide-react";
import { createDocumentAction } from "@/lib/actions";
import { listCompanies, listDocuments } from "@/lib/db/repository";
import { seedDatabase } from "@/lib/db/seed";
import { documentTypes } from "@/lib/options";
import { Field, PageHeader, Panel, SelectInput, SubmitButton, TextArea, TextInput } from "@/components/ui";

export default async function DocumentsPage({
  searchParams
}: {
  searchParams: Promise<{ q?: string; type?: string; companyId?: string }>;
}) {
  seedDatabase();
  const params = await searchParams;
  const companies = listCompanies();
  const documents = listDocuments({ query: params.q, type: params.type, companyId: params.companyId });
  const companyById = new Map(companies.map((company) => [company.id, company]));

  return (
    <div className="space-y-5">
      <PageHeader
        title="Document Library"
        description="Store source metadata, local paths, URLs, and notes. Parsing can be added later against the same records."
      />

      <Panel title="Search and Filters">
        <form className="grid gap-3 md:grid-cols-[1fr_220px_220px_auto]" action="/documents">
          <TextInput name="q" placeholder="Search title, path, URL, notes" defaultValue={params.q ?? ""} />
          <SelectInput name="type" defaultValue={params.type ?? ""}>
            <option value="">All document types</option>
            {documentTypes.map((type) => (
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

      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <Panel title="Documents">
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Type</th>
                  <th>Title</th>
                  <th>Path / URL</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((document) => {
                  const company = companyById.get(document.companyId);
                  return (
                    <tr key={document.id}>
                      <td>
                        {company ? (
                          <Link className="font-semibold text-accent hover:underline" href={`/companies/${company.id}`}>
                            {company.ticker}
                          </Link>
                        ) : (
                          "-"
                        )}
                      </td>
                      <td>{document.type}</td>
                      <td>{document.title}</td>
                      <td className="max-w-xs truncate font-mono text-xs">{document.url || document.filePath || "-"}</td>
                      <td className="max-w-sm">{document.notes}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Add Document">
          <form action={createDocumentAction} className="grid gap-3">
            <Field label="Company">
              <SelectInput name="companyId" required>
                {companies.map((company) => (
                  <option key={company.id} value={company.id}>
                    {company.ticker} - {company.name}
                  </option>
                ))}
              </SelectInput>
            </Field>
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
              <TextInput name="title" required />
            </Field>
            <Field label="Local file path">
              <TextInput name="filePath" />
            </Field>
            <Field label="URL">
              <TextInput name="url" />
            </Field>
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
        </Panel>
      </div>
    </div>
  );
}
