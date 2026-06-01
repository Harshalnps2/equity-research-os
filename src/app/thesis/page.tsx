import Link from "next/link";
import { Plus } from "lucide-react";
import { createThesisRecordAction } from "@/lib/actions";
import { listCompanies, listThesisReferences } from "@/lib/db/repository";
import { seedDatabase } from "@/lib/db/seed";
import { convictionLevels, thesisStatuses } from "@/lib/options";
import { Badge, Field, PageHeader, Panel, SelectInput, SubmitButton, TextArea, TextInput } from "@/components/ui";

function statusTone(status: string) {
  if (status === "Intact") return "green";
  if (status === "Broken") return "red";
  if (status === "Weakening") return "amber";
  return "slate";
}

function convictionTone(conviction: string) {
  if (conviction === "High") return "green";
  if (conviction === "Low" || conviction === "Watch only") return "amber";
  return "slate";
}

export default async function ThesisPage({
  searchParams
}: {
  searchParams: Promise<{ q?: string; companyId?: string; status?: string; conviction?: string }>;
}) {
  seedDatabase();
  const params = await searchParams;
  const companies = listCompanies();
  const records = listThesisReferences({
    query: params.q,
    companyId: params.companyId,
    status: params.status,
    conviction: params.conviction
  });
  const selectedCompanyId = params.companyId ?? "";

  return (
    <div className="space-y-5">
      <PageHeader
        title="Thesis Tracker"
        description="Dated thesis versions with explicit assumptions, disconfirming evidence, current status, conviction, and change-my-mind criteria."
      />

      <div className="grid gap-3 md:grid-cols-4">
        {[
          ["Thesis records", records.length],
          ["Intact", records.filter((record) => record.status === "Intact").length],
          ["Weakening", records.filter((record) => record.status === "Weakening").length],
          ["Broken", records.filter((record) => record.status === "Broken").length]
        ].map(([label, count]) => (
          <div key={label} className="rounded-md border border-line bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-normal text-slate-500">{label}</p>
            <p className="mt-2 text-3xl font-semibold text-ink">{count}</p>
          </div>
        ))}
      </div>

      <Panel title="Search and Filters">
        <form className="grid gap-3 lg:grid-cols-[1fr_220px_180px_180px_auto]" action="/thesis">
          <TextInput name="q" placeholder="Search thesis, assumptions, evidence, change-my-mind" defaultValue={params.q ?? ""} />
          <SelectInput name="companyId" defaultValue={selectedCompanyId}>
            <option value="">All companies</option>
            {companies.map((company) => (
              <option key={company.id} value={company.id}>
                {company.ticker}
              </option>
            ))}
          </SelectInput>
          <SelectInput name="status" defaultValue={params.status ?? ""}>
            <option value="">All statuses</option>
            {thesisStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </SelectInput>
          <SelectInput name="conviction" defaultValue={params.conviction ?? ""}>
            <option value="">All conviction</option>
            {convictionLevels.map((conviction) => (
              <option key={conviction} value={conviction}>
                {conviction}
              </option>
            ))}
          </SelectInput>
          <button className="focus-ring rounded-md border border-line bg-white px-3 py-2 text-sm font-semibold hover:bg-slate-100">
            Filter
          </button>
        </form>
      </Panel>

      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.9fr]">
        <div className="space-y-4">
          {records.map((record) => (
            <Panel
              key={record.id}
              title={`${record.company?.ticker ?? "Unknown"} thesis - ${record.versionDate}`}
              description={record.company?.name ?? "Unknown company"}
            >
              <div className="mb-3 flex flex-wrap gap-2">
                <Badge tone={statusTone(record.status)}>{record.status}</Badge>
                <Badge tone={convictionTone(record.conviction)}>{record.conviction}</Badge>
                <span className="rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
                  Review {record.reviewDate || "not set"}
                </span>
              </div>
              <div className="grid gap-4 text-sm lg:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-normal text-slate-500">Thesis</p>
                  <p className="mt-1 text-slate-800">{record.thesis}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-normal text-slate-500">Evidence summary</p>
                  <p className="mt-1 text-slate-800">{record.evidenceSummary}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-normal text-slate-500">Key assumptions</p>
                  <p className="mt-1 text-slate-800">{record.keyAssumptions}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-normal text-slate-500">Disconfirming evidence</p>
                  <p className="mt-1 text-slate-800">{record.disconfirmingEvidence}</p>
                </div>
                <div className="lg:col-span-2">
                  <p className="text-xs font-semibold uppercase tracking-normal text-slate-500">Change my mind</p>
                  <p className="mt-1 text-slate-800">{record.changeMind}</p>
                </div>
              </div>
              {record.company ? (
                <Link className="mt-4 inline-flex text-sm font-semibold text-accent hover:underline" href={`/companies/${record.company.id}`}>
                  Open company
                </Link>
              ) : null}
            </Panel>
          ))}
        </div>

        <Panel title="Add Thesis Version">
          <form action={createThesisRecordAction} className="grid gap-3">
            <Field label="Company">
              <SelectInput name="companyId" defaultValue={selectedCompanyId} required>
                {companies.map((company) => (
                  <option key={company.id} value={company.id}>
                    {company.ticker} - {company.name}
                  </option>
                ))}
              </SelectInput>
            </Field>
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
              <TextArea name="thesis" required />
            </Field>
            <Field label="Key assumptions">
              <TextArea name="keyAssumptions" required />
            </Field>
            <Field label="Disconfirming evidence">
              <TextArea name="disconfirmingEvidence" required />
            </Field>
            <Field label="Evidence summary">
              <TextArea name="evidenceSummary" required />
            </Field>
            <Field label="What would make me change my mind">
              <TextArea name="changeMind" required />
            </Field>
            <Field label="Review date">
              <TextInput name="reviewDate" type="date" />
            </Field>
            <SubmitButton>
              <span className="inline-flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add thesis version
              </span>
            </SubmitButton>
          </form>
        </Panel>
      </div>
    </div>
  );
}
