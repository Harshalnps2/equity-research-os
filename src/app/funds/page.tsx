import Link from "next/link";
import { Landmark, Plus, RefreshCw, Trash2 } from "lucide-react";
import { addFundToWatchlistAction, refreshMfSchemesAction, removeFundFromWatchlistAction } from "@/lib/actions";
import {
  countMfSchemes,
  getMfMeta,
  isFundWatchlisted,
  listMfCategories,
  listMfSchemes,
  listMfWatchlist
} from "@/lib/db/repository";
import { seedDatabase } from "@/lib/db/seed";
import { Badge, EmptyState, Field, PageHeader, Panel, SelectInput, TextInput } from "@/components/ui";
import { EquityQuoteLookup } from "@/components/EquityQuoteLookup";

const PAGE_LIMIT = 100;

function formatNav(nav: number | null) {
  return nav === null ? "N/A" : nav.toLocaleString("en-IN", { maximumFractionDigits: 4 });
}

export default async function FundsPage({
  searchParams
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  seedDatabase();
  const params = await searchParams;
  const meta = getMfMeta();
  const categories = meta.total > 0 ? listMfCategories() : [];
  const filters = { query: params.q, category: params.category };
  const schemes = meta.total > 0 ? listMfSchemes({ ...filters, limit: PAGE_LIMIT }) : [];
  const matchCount = meta.total > 0 ? countMfSchemes(filters) : 0;
  const watchlist = listMfWatchlist();

  return (
    <div className="space-y-5">
      <PageHeader
        title="Indian Mutual Funds"
        description="Search the full universe of Indian mutual fund schemes with daily NAV from AMFI. Track schemes, view trailing returns, and generate a ChatGPT analysis prompt."
        action={
          <form action={refreshMfSchemesAction}>
            <button className="focus-ring inline-flex items-center gap-2 rounded-md bg-accent px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-accent/90">
              <RefreshCw className="h-4 w-4" />
              {meta.total > 0 ? "Refresh NAVs" : "Load fund universe"}
            </button>
          </form>
        }
      />

      <Panel>
        <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-slate-600">
          <span>
            Universe: <span className="font-semibold text-ink">{meta.total.toLocaleString("en-IN")}</span> schemes
          </span>
          <span>
            NAV date: <span className="font-semibold text-ink">{meta.navDate ?? "not loaded"}</span>
          </span>
          <span>
            Last refreshed:{" "}
            <span className="font-semibold text-ink">
              {meta.lastRefreshed ? new Date(meta.lastRefreshed).toLocaleString() : "never"}
            </span>
          </span>
        </div>
      </Panel>

      {meta.total === 0 ? (
        <EmptyState text="No fund data yet. Click “Load fund universe” to download all Indian mutual fund schemes and their latest NAV from AMFI (free, no API key)." />
      ) : (
        <>
          <Panel title="Search and Filters">
            <form className="grid gap-3 md:grid-cols-[1fr_260px_auto]" action="/funds">
              <TextInput name="q" placeholder="Search scheme name or code" defaultValue={params.q ?? ""} />
              <SelectInput name="category" defaultValue={params.category ?? ""}>
                <option value="">All categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </SelectInput>
              <button className="focus-ring rounded-md border border-line bg-white px-3 py-2 text-sm font-semibold hover:bg-slate-100">
                Filter
              </button>
            </form>
          </Panel>

          <div className="grid gap-5 xl:grid-cols-[1.4fr_0.8fr]">
            <Panel
              title="Scheme Results"
              description={`Showing ${schemes.length} of ${matchCount.toLocaleString("en-IN")} matching schemes${
                matchCount > PAGE_LIMIT ? " (refine your search to narrow further)" : ""
              }.`}
            >
              <div className="overflow-x-auto">
                <table>
                  <thead>
                    <tr>
                      <th>Scheme</th>
                      <th>Category</th>
                      <th>NAV</th>
                      <th>Date</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {schemes.map((scheme) => (
                      <tr key={scheme.schemeCode}>
                        <td>
                          <Link
                            className="font-semibold text-accent hover:underline"
                            href={`/funds/${scheme.schemeCode}`}
                          >
                            {scheme.schemeName}
                          </Link>
                          <div className="text-xs text-slate-500">{scheme.amc}</div>
                        </td>
                        <td className="text-xs">{scheme.category}</td>
                        <td>{formatNav(scheme.nav)}</td>
                        <td className="text-xs">{scheme.navDate}</td>
                        <td>
                          {isFundWatchlisted(scheme.schemeCode) ? (
                            <Badge tone="green">Tracked</Badge>
                          ) : (
                            <form action={addFundToWatchlistAction}>
                              <input type="hidden" name="schemeCode" value={scheme.schemeCode} />
                              <button
                                className="focus-ring inline-flex items-center gap-1 rounded-md border border-line bg-white px-2 py-1 text-xs font-semibold hover:bg-slate-100"
                                title="Add to watchlist"
                              >
                                <Plus className="h-3 w-3" />
                                Track
                              </button>
                            </form>
                          )}
                        </td>
                      </tr>
                    ))}
                    {schemes.length === 0 ? (
                      <tr>
                        <td colSpan={5}>
                          <span className="text-sm text-slate-500">No schemes match your search.</span>
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            </Panel>

            <div className="space-y-5">
              <Panel title="Watchlist" description="Funds you are tracking.">
                {watchlist.length === 0 ? (
                  <EmptyState text="No funds tracked yet. Use “Track” on any scheme to add it here." />
                ) : (
                  <div className="space-y-2">
                    {watchlist.map((entry) => (
                      <div
                        key={entry.id}
                        className="flex items-center justify-between gap-2 rounded-md border border-line bg-white px-3 py-2"
                      >
                        <Link
                          className="text-sm font-semibold text-accent hover:underline"
                          href={`/funds/${entry.schemeCode}`}
                        >
                          {entry.scheme?.schemeName ?? entry.schemeCode}
                        </Link>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-slate-500">{formatNav(entry.scheme?.nav ?? null)}</span>
                          <form action={removeFundFromWatchlistAction}>
                            <input type="hidden" name="schemeCode" value={entry.schemeCode} />
                            <button className="focus-ring text-slate-400 hover:text-rose-600" title="Remove">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </form>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Panel>

              <Panel
                title="Indian Equity Quote"
                description="Best-effort NSE/BSE quote via Yahoo Finance. May be rate-limited from this environment."
              >
                <EquityQuoteLookup />
              </Panel>
            </div>
          </div>
        </>
      )}

      <div className="rounded-md border border-line bg-white p-4 text-sm text-slate-600">
        <div className="flex items-center gap-2 font-semibold text-ink">
          <Landmark className="h-4 w-4 text-accent" />
          Data sources
        </div>
        <p className="mt-1">
          Mutual fund NAVs come from AMFI (Association of Mutual Funds in India). Trailing returns use daily NAV history
          from mfapi.in. Both are free and require no API key. Equity quotes are best-effort and may be unavailable.
        </p>
      </div>
    </div>
  );
}
