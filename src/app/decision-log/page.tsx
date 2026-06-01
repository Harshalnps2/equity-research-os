import Link from "next/link";
import { FileDown, Plus } from "lucide-react";
import { createDecisionLogAction } from "@/lib/actions";
import { listCompanies, listDecisionLogs } from "@/lib/db/repository";
import { seedDatabase } from "@/lib/db/seed";
import { companyStatuses } from "@/lib/options";
import { Field, PageHeader, Panel, SelectInput, SubmitButton, TextArea, TextInput } from "@/components/ui";

export default async function DecisionLogPage({
  searchParams
}: {
  searchParams: Promise<{ q?: string; companyId?: string }>;
}) {
  seedDatabase();
  const params = await searchParams;
  const companies = listCompanies();
  const decisions = listDecisionLogs({ query: params.q, companyId: params.companyId });
  const companyById = new Map(companies.map((company) => [company.id, company]));

  return (
    <div className="space-y-5">
      <PageHeader
        title="Decision Log"
        description="Time-stamped research decisions with thesis, variant perception, valuation range, risks, catalysts, and change-my-mind conditions."
      />

      <Panel title="Search and Filters">
        <form className="grid gap-3 md:grid-cols-[1fr_220px_auto]" action="/decision-log">
          <TextInput name="q" placeholder="Search thesis, risks, variant perception" defaultValue={params.q ?? ""} />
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

      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <Panel title="Logs">
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Company</th>
                  <th>Status</th>
                  <th>Price</th>
                  <th>Bear/Base/Bull</th>
                  <th>Review</th>
                  <th>Export</th>
                </tr>
              </thead>
              <tbody>
                {decisions.map((decision) => {
                  const company = companyById.get(decision.companyId);
                  return (
                    <tr key={decision.id}>
                      <td>{decision.date}</td>
                      <td>
                        {company ? (
                          <Link className="font-semibold text-accent hover:underline" href={`/companies/${company.id}`}>
                            {company.ticker}
                          </Link>
                        ) : (
                          "-"
                        )}
                      </td>
                      <td>{decision.positionStatus}</td>
                      <td>{decision.currentPrice ?? "-"}</td>
                      <td>
                        {decision.bearCaseValue ?? "-"} / {decision.baseCaseValue ?? "-"} / {decision.bullCaseValue ?? "-"}
                      </td>
                      <td>{decision.reviewDate}</td>
                      <td>
                        <a className="inline-flex items-center gap-1 text-accent hover:underline" href={`/api/export/decision/${decision.id}`}>
                          <FileDown className="h-4 w-4" />
                          Markdown
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Create Decision Log">
          <form action={createDecisionLogAction} className="grid gap-3">
            <Field label="Company">
              <SelectInput name="companyId" required>
                {companies.map((company) => (
                  <option key={company.id} value={company.id}>
                    {company.ticker} - {company.name}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="Date">
                <TextInput name="date" type="date" required />
              </Field>
              <Field label="Position status">
                <SelectInput name="positionStatus">
                  {companyStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </SelectInput>
              </Field>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="Current price">
                <TextInput name="currentPrice" />
              </Field>
              <Field label="Market cap">
                <TextInput name="marketCap" />
              </Field>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              <Field label="Bear value">
                <TextInput name="bearCaseValue" />
              </Field>
              <Field label="Base value">
                <TextInput name="baseCaseValue" />
              </Field>
              <Field label="Bull value">
                <TextInput name="bullCaseValue" />
              </Field>
            </div>
            <Field label="Thesis">
              <TextArea name="thesis" required />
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
              <TextArea name="mainRisks" required />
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
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="Review date">
                <TextInput name="reviewDate" type="date" />
              </Field>
              <Field label="What would make me change my mind">
                <TextInput name="changeMind" />
              </Field>
            </div>
            <SubmitButton>
              <span className="inline-flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Create decision
              </span>
            </SubmitButton>
          </form>
        </Panel>
      </div>
    </div>
  );
}
