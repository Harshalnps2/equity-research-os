import Link from "next/link";
import { Plus } from "lucide-react";
import { createMonitorItemAction } from "@/lib/actions";
import { listCompanies, listMonitorItems } from "@/lib/db/repository";
import { seedDatabase } from "@/lib/db/seed";
import { thesisImpactOptions } from "@/lib/options";
import { Badge, Field, PageHeader, Panel, SelectInput, SubmitButton, TextArea, TextInput } from "@/components/ui";

function impactTone(impact: string) {
  if (impact === "Requires immediate review") return "red";
  if (impact === "Major thesis impact") return "amber";
  if (impact === "Minor thesis impact") return "slate";
  return "green";
}

export default async function PortfolioPage({
  searchParams
}: {
  searchParams: Promise<{ q?: string; thesisImpact?: string }>;
}) {
  seedDatabase();
  const params = await searchParams;
  const companies = listCompanies();
  const holdings = companies.filter((company) => company.status === "Owned");
  const watchlist = companies.filter((company) => company.status === "Watchlist");
  const monitorItems = listMonitorItems({ query: params.q, thesisImpact: params.thesisImpact });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Portfolio Monitor"
        description="Holdings, watchlist, and manually entered news, filing, and price-move notes classified by thesis impact."
      />

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Holdings">
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Ticker</th>
                  <th>Name</th>
                  <th>Price</th>
                  <th>Review</th>
                </tr>
              </thead>
              <tbody>
                {holdings.map((company) => (
                  <tr key={company.id}>
                    <td>
                      <Link className="font-semibold text-accent hover:underline" href={`/companies/${company.id}`}>
                        {company.ticker}
                      </Link>
                    </td>
                    <td>{company.name}</td>
                    <td>{company.currentPrice ?? "-"}</td>
                    <td>{company.reviewDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="Watchlist">
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Ticker</th>
                  <th>Name</th>
                  <th>Base</th>
                  <th>Review</th>
                </tr>
              </thead>
              <tbody>
                {watchlist.map((company) => (
                  <tr key={company.id}>
                    <td>
                      <Link className="font-semibold text-accent hover:underline" href={`/companies/${company.id}`}>
                        {company.ticker}
                      </Link>
                    </td>
                    <td>{company.name}</td>
                    <td>{company.baseCaseValue ?? "-"}</td>
                    <td>{company.reviewDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      <Panel title="Search Monitor Items">
        <form className="grid gap-3 md:grid-cols-[1fr_260px_auto]" action="/portfolio">
          <TextInput name="q" placeholder="Search ticker, note, item type" defaultValue={params.q ?? ""} />
          <SelectInput name="thesisImpact" defaultValue={params.thesisImpact ?? ""}>
            <option value="">All thesis impacts</option>
            {thesisImpactOptions.map((impact) => (
              <option key={impact} value={impact}>
                {impact}
              </option>
            ))}
          </SelectInput>
          <button className="focus-ring rounded-md border border-line bg-white px-3 py-2 text-sm font-semibold hover:bg-slate-100">
            Filter
          </button>
        </form>
      </Panel>

      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <Panel title="Monitor Items">
          <div className="space-y-3">
            {monitorItems.map((item) => (
              <div key={item.id} className="rounded-md border border-line bg-slate-50 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold">{item.ticker}</p>
                    <p className="text-xs text-slate-500">
                      {item.itemType} / {item.eventDate}
                    </p>
                  </div>
                  <Badge tone={impactTone(item.thesisImpact)}>{item.thesisImpact}</Badge>
                </div>
                <p className="mt-2 text-sm">{item.note}</p>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Add Monitor Item">
          <form action={createMonitorItemAction} className="grid gap-3">
            <Field label="Company">
              <SelectInput name="companyId">
                <option value="">No linked company</option>
                {companies.map((company) => (
                  <option key={company.id} value={company.id}>
                    {company.ticker} - {company.name}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="Ticker">
                <TextInput name="ticker" required />
              </Field>
              <Field label="Event date">
                <TextInput name="eventDate" type="date" required />
              </Field>
            </div>
            <Field label="Item type">
              <TextInput name="itemType" placeholder="News note, filing note, price move" />
            </Field>
            <Field label="Thesis impact">
              <SelectInput name="thesisImpact">
                {thesisImpactOptions.map((impact) => (
                  <option key={impact} value={impact}>
                    {impact}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Note">
              <TextArea name="note" required />
            </Field>
            <SubmitButton>
              <span className="inline-flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add monitor item
              </span>
            </SubmitButton>
          </form>
        </Panel>
      </div>
    </div>
  );
}
