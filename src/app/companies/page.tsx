import Link from "next/link";
import { Building2, Plus } from "lucide-react";
import { createCompanyAction } from "@/lib/actions";
import { listCompanies } from "@/lib/db/repository";
import { seedDatabase } from "@/lib/db/seed";
import { companyStatuses } from "@/lib/options";
import { Badge, Field, PageHeader, Panel, SelectInput, SubmitButton, TextArea, TextInput } from "@/components/ui";

function statusTone(status: string) {
  if (status === "Owned") return "green";
  if (status === "Avoid" || status === "Sold") return "red";
  if (status === "Researching") return "amber";
  return "slate";
}

export default async function CompaniesPage({
  searchParams
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  seedDatabase();
  const params = await searchParams;
  const companies = listCompanies({ query: params.q, status: params.status });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Companies"
        description="Research universe with thesis, bear case, valuation range, editable price, review date, and tags."
      />

      <Panel title="Search and Filters">
        <form className="grid gap-3 md:grid-cols-[1fr_220px_auto]" action="/companies">
          <TextInput name="q" placeholder="Search ticker, name, sector, tags" defaultValue={params.q ?? ""} />
          <SelectInput name="status" defaultValue={params.status ?? ""}>
            <option value="">All statuses</option>
            {companyStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </SelectInput>
          <button className="focus-ring rounded-md border border-line bg-white px-3 py-2 text-sm font-semibold hover:bg-slate-100">
            Filter
          </button>
        </form>
      </Panel>

      <div className="grid gap-5 xl:grid-cols-[1.25fr_0.9fr]">
        <Panel title="Company Research Table">
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Ticker</th>
                  <th>Company</th>
                  <th>Status</th>
                  <th>Sector</th>
                  <th>Price</th>
                  <th>Bear/Base/Bull</th>
                  <th>Review</th>
                </tr>
              </thead>
              <tbody>
                {companies.map((company) => (
                  <tr key={company.id}>
                    <td>
                      <Link className="font-semibold text-accent hover:underline" href={`/companies/${company.id}`}>
                        {company.ticker}
                      </Link>
                    </td>
                    <td>{company.name}</td>
                    <td>
                      <Badge tone={statusTone(company.status)}>{company.status}</Badge>
                    </td>
                    <td>{company.sector}</td>
                    <td>{company.currentPrice ?? ""}</td>
                    <td>
                      {company.bearCaseValue ?? "-"} / {company.baseCaseValue ?? "-"} / {company.bullCaseValue ?? "-"}
                    </td>
                    <td>{company.reviewDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Add Company" description="Manual entry keeps v1 local and source-controlled by you.">
          <form action={createCompanyAction} className="grid gap-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Ticker">
                <TextInput name="ticker" placeholder="AAPL" required />
              </Field>
              <Field label="Company name">
                <TextInput name="name" placeholder="Apple Inc." required />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Exchange">
                <TextInput name="exchange" placeholder="Nasdaq" />
              </Field>
              <Field label="Sector">
                <TextInput name="sector" placeholder="Technology" />
              </Field>
              <Field label="Industry">
                <TextInput name="industry" placeholder="Consumer electronics" />
              </Field>
            </div>
            <Field label="Status">
              <SelectInput name="status" defaultValue="Watchlist">
                {companyStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Description">
              <TextArea name="description" placeholder="What the company does." />
            </Field>
            <Field label="Thesis summary">
              <TextArea name="thesisSummary" placeholder="Core thesis in plain language." />
            </Field>
            <Field label="Bear case summary">
              <TextArea name="bearCaseSummary" placeholder="What can break the thesis." />
            </Field>
            <div className="grid gap-3 sm:grid-cols-4">
              <Field label="Current price">
                <TextInput name="currentPrice" inputMode="decimal" />
              </Field>
              <Field label="Bear value">
                <TextInput name="bearCaseValue" inputMode="decimal" />
              </Field>
              <Field label="Base value">
                <TextInput name="baseCaseValue" inputMode="decimal" />
              </Field>
              <Field label="Bull value">
                <TextInput name="bullCaseValue" inputMode="decimal" />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Review date">
                <TextInput name="reviewDate" type="date" />
              </Field>
              <Field label="Tags">
                <TextInput name="tags" placeholder="ai, payments, cyclical" />
              </Field>
            </div>
            <SubmitButton>
              <span className="inline-flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Create company
              </span>
            </SubmitButton>
          </form>
        </Panel>
      </div>

      <div className="rounded-md border border-line bg-white p-4 text-sm text-slate-600">
        <div className="flex items-center gap-2 font-semibold text-ink">
          <Building2 className="h-4 w-4 text-accent" />
          Local persistence
        </div>
        <p className="mt-1">
          Data is stored in a local SQLite file under <span className="font-mono">data/equity-research-os.sqlite</span>.
        </p>
      </div>
    </div>
  );
}
