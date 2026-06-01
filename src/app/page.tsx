import Link from "next/link";
import { CalendarDays, FileDown, FileText, ListChecks } from "lucide-react";
import { Disclaimer } from "@/components/Disclaimer";
import { Badge, EmptyState, PageHeader, Panel } from "@/components/ui";
import { getDashboardData, getCompany } from "@/lib/db/repository";
import { seedDatabase } from "@/lib/db/seed";

export const dynamic = "force-dynamic";

function statusTone(status: string) {
  if (status === "Owned") return "green";
  if (status === "Avoid" || status === "Sold") return "red";
  if (status === "Researching") return "amber";
  return "slate";
}

export default async function DashboardPage() {
  seedDatabase();
  const data = getDashboardData();

  return (
    <div className="space-y-5">
      <PageHeader
        title="Dashboard"
        description="Company research queue, watchlist, monitor notes, review dates, open questions, and recent memos."
        action={
          <Link
            className="focus-ring inline-flex items-center gap-2 rounded-md bg-accent px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-accent/90"
            href="/companies"
          >
            <ListChecks className="h-4 w-4" />
            Add research
          </Link>
        }
      />
      <Disclaimer />

      <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
        {[
          ["Companies", data.companies.length],
          ["Watchlist", data.watchlist.length],
          ["Owned", data.holdings.length],
          ["Open questions", data.openQuestions.length],
          ["Evidence gaps", data.unsupportedEvidence.length],
          ["Weak theses", data.weakeningTheses.length]
        ].map(([label, count]) => (
          <div key={label} className="rounded-md border border-line bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-normal text-slate-500">{label}</p>
            <p className="mt-2 text-3xl font-semibold text-ink">{count}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Companies Being Researched">
          {data.companies.length ? (
            <div className="overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    <th>Ticker</th>
                    <th>Name</th>
                    <th>Status</th>
                    <th>Price</th>
                    <th>Base</th>
                    <th>Review</th>
                  </tr>
                </thead>
                <tbody>
                  {data.companies.map((company) => (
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
                      <td>{company.currentPrice ?? "Not set"}</td>
                      <td>{company.baseCaseValue ?? "Not set"}</td>
                      <td>{company.reviewDate || "Not set"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState text="No companies yet." />
          )}
        </Panel>

        <Panel title="Portfolio Monitor">
          {data.monitorItems.length ? (
            <div className="space-y-3">
              {data.monitorItems.map((item) => (
                <div key={item.id} className="rounded-md border border-line bg-slate-50 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold">{item.ticker}</p>
                    <Badge tone={item.thesisImpact === "Requires immediate review" ? "red" : "slate"}>
                      {item.thesisImpact}
                    </Badge>
                  </div>
                  <p className="mt-2 text-sm text-slate-700">{item.note}</p>
                  <p className="mt-2 text-xs text-slate-500">{item.eventDate}</p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState text="No monitor items yet." />
          )}
        </Panel>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Panel title="Upcoming Reviews">
          <div className="space-y-3">
            {data.upcomingReviews.map((company) => (
              <Link
                key={company.id}
                href={`/companies/${company.id}`}
                className="flex items-center justify-between rounded-md border border-line px-3 py-2 text-sm hover:bg-slate-50"
              >
                <span className="font-semibold">{company.ticker}</span>
                <span className="inline-flex items-center gap-1 text-slate-600">
                  <CalendarDays className="h-3.5 w-3.5" />
                  {company.reviewDate}
                </span>
              </Link>
            ))}
            {data.upcomingReviews.length === 0 ? <EmptyState text="No review dates set." /> : null}
          </div>
        </Panel>

        <Panel title="Open Research Questions">
          <div className="space-y-3">
            {data.openQuestions.map((question) => {
              const company = getCompany(question.companyId);
              return (
                <div key={question.id} className="rounded-md border border-line bg-slate-50 p-3">
                  <p className="text-xs font-semibold text-slate-500">{company?.ticker ?? "Unknown"}</p>
                  <p className="mt-1 text-sm">{question.question}</p>
                  <p className="mt-2 text-xs text-slate-500">Due {question.dueDate || "not set"}</p>
                </div>
              );
            })}
            {data.openQuestions.length === 0 ? <EmptyState text="No open questions." /> : null}
          </div>
        </Panel>

        <Panel title="Recent Memos">
          <div className="space-y-3">
            {data.recentMemos.map((memo) => {
              const company = getCompany(memo.companyId);
              return (
                <div key={memo.id} className="rounded-md border border-line bg-slate-50 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{memo.title}</p>
                      <p className="text-xs text-slate-500">
                        {company?.ticker ?? "Unknown"} - {memo.workflowType}
                      </p>
                    </div>
                    <a className="text-slate-500 hover:text-accent" href={`/api/export/memo/${memo.id}`} title="Export memo">
                      <FileDown className="h-4 w-4" />
                    </a>
                  </div>
                  {memo.sourceWarning ? (
                    <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-warning">
                      <FileText className="h-3.5 w-3.5" />
                      No sources attached
                    </p>
                  ) : null}
                </div>
              );
            })}
            {data.recentMemos.length === 0 ? <EmptyState text="No memos yet." /> : null}
          </div>
        </Panel>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Evidence Discipline">
          <div className="space-y-3">
            {data.evidenceItems.map((item) => {
              const company = getCompany(item.companyId);
              return (
                <div key={item.id} className="rounded-md border border-line bg-slate-50 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold">{company?.ticker ?? "Unknown"}</p>
                    <Badge tone={item.stance === "Contradicts" ? "red" : item.stance === "Supports" ? "green" : "slate"}>
                      {item.stance}
                    </Badge>
                  </div>
                  <p className="mt-2 text-sm">{item.claim}</p>
                  <p className="mt-2 text-xs text-slate-500">
                    {item.confidence} confidence / Verified {item.lastVerifiedDate || "not set"}
                  </p>
                </div>
              );
            })}
            {data.evidenceItems.length === 0 ? <EmptyState text="No evidence records yet." /> : null}
          </div>
        </Panel>

        <Panel title="Thesis Tracker">
          <div className="space-y-3">
            {data.latestTheses.map((record) => {
              const company = getCompany(record.companyId);
              return (
                <div key={record.id} className="rounded-md border border-line bg-slate-50 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold">{company?.ticker ?? "Unknown"}</p>
                    <Badge tone={record.status === "Intact" ? "green" : record.status === "Broken" ? "red" : "amber"}>
                      {record.status}
                    </Badge>
                  </div>
                  <p className="mt-2 text-sm">{record.thesis}</p>
                  <p className="mt-2 text-xs text-slate-500">
                    {record.conviction} conviction / Review {record.reviewDate || "not set"}
                  </p>
                </div>
              );
            })}
            {data.latestTheses.length === 0 ? <EmptyState text="No thesis records yet." /> : null}
          </div>
        </Panel>
      </div>
    </div>
  );
}
