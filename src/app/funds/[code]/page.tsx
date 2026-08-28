import Link from "next/link";
import { ArrowLeft, Plus, Sparkles, Trash2 } from "lucide-react";
import { addFundToWatchlistAction, removeFundFromWatchlistAction } from "@/lib/actions";
import { getMfScheme, getPromptByName, isFundWatchlisted } from "@/lib/db/repository";
import { seedDatabase } from "@/lib/db/seed";
import { fetchFundReturns, type FundReturns } from "@/lib/markets/mfapi";
import { interpolatePrompt } from "@/lib/prompts";
import { Badge, EmptyState, PageHeader, Panel } from "@/components/ui";
import { CopyPromptBox } from "@/components/CopyPromptBox";

function formatNav(nav: number | null) {
  return nav === null ? "N/A" : nav.toLocaleString("en-IN", { maximumFractionDigits: 4 });
}

function formatPct(value: number | null) {
  return value === null ? "N/A" : `${value.toFixed(2)}%`;
}

function returnsToText(returns: FundReturns | null) {
  if (!returns) return "Trailing returns unavailable.";
  return returns.periods.map((period) => `${period.label}: ${formatPct(period.changePct)}`).join("\n");
}

export default async function FundDetailPage({ params }: { params: Promise<{ code: string }> }) {
  seedDatabase();
  const { code } = await params;
  const scheme = getMfScheme(code);

  if (!scheme) {
    return (
      <div className="space-y-5">
        <PageHeader title="Fund not found" />
        <EmptyState text="This scheme code is not in the local universe. Go back to Funds and load or refresh the fund universe." />
        <Link className="text-sm font-semibold text-accent hover:underline" href="/funds">
          ← Back to Funds
        </Link>
      </div>
    );
  }

  let returns: FundReturns | null = null;
  let returnsError: string | null = null;
  try {
    returns = await fetchFundReturns(code);
  } catch (error) {
    returnsError = error instanceof Error ? error.message : "Failed to load returns.";
  }

  const tracked = isFundWatchlisted(code);
  const promptTemplate = getPromptByName("Indian Mutual Fund Analysis");
  const promptText = promptTemplate
    ? interpolatePrompt(promptTemplate.templateBody, {
        schemeName: scheme.schemeName,
        amc: scheme.amc,
        category: scheme.category,
        nav: formatNav(scheme.nav),
        navDate: scheme.navDate,
        returns: returnsToText(returns)
      })
    : "";

  return (
    <div className="space-y-5">
      <Link className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline" href="/funds">
        <ArrowLeft className="h-4 w-4" />
        Back to Funds
      </Link>

      <PageHeader
        title={scheme.schemeName}
        description={`${scheme.amc} · ${scheme.category}`}
        action={
          tracked ? (
            <form action={removeFundFromWatchlistAction}>
              <input type="hidden" name="schemeCode" value={scheme.schemeCode} />
              <button className="focus-ring inline-flex items-center gap-2 rounded-md border border-line bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">
                <Trash2 className="h-4 w-4" />
                Untrack
              </button>
            </form>
          ) : (
            <form action={addFundToWatchlistAction}>
              <input type="hidden" name="schemeCode" value={scheme.schemeCode} />
              <button className="focus-ring inline-flex items-center gap-2 rounded-md bg-accent px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-accent/90">
                <Plus className="h-4 w-4" />
                Track fund
              </button>
            </form>
          )
        }
      />

      <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-5">
          <Panel title="Latest NAV">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-semibold text-ink">{formatNav(scheme.nav)}</span>
              <span className="text-sm text-slate-500">as of {scheme.navDate}</span>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-xs uppercase text-slate-500">Scheme code</dt>
                <dd className="font-mono">{scheme.schemeCode}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase text-slate-500">Tracking</dt>
                <dd>{tracked ? <Badge tone="green">Tracked</Badge> : <Badge>Not tracked</Badge>}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs uppercase text-slate-500">ISIN (Growth)</dt>
                <dd className="font-mono text-xs">{scheme.isinGrowth || "—"}</dd>
              </div>
            </dl>
          </Panel>

          <Panel title="Trailing Returns" description="Absolute change in NAV over each period (from mfapi.in history).">
            {returns ? (
              <div className="overflow-x-auto">
                <table>
                  <thead>
                    <tr>
                      <th>Period</th>
                      <th>Return</th>
                    </tr>
                  </thead>
                  <tbody>
                    {returns.periods.map((period) => (
                      <tr key={period.label}>
                        <td className="font-semibold">{period.label}</td>
                        <td>
                          {period.changePct === null ? (
                            <span className="text-slate-400">N/A</span>
                          ) : (
                            <span className={period.changePct >= 0 ? "text-emerald-700" : "text-rose-700"}>
                              {formatPct(period.changePct)}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState text={`Returns unavailable: ${returnsError ?? "unknown error"}`} />
            )}
          </Panel>
        </div>

        <Panel
          title="ChatGPT Analysis Prompt"
          description="Auto-filled with this fund's live data. Copy it into ChatGPT (your subscription) for a full analysis."
        >
          {promptText ? (
            <CopyPromptBox text={promptText} />
          ) : (
            <EmptyState text="The Indian Mutual Fund Analysis prompt template is missing. Reseed the database to restore it." />
          )}
          <div className="mt-4 flex items-center gap-2 rounded-md border border-line bg-slate-50 px-3 py-2 text-xs text-slate-500">
            <Sparkles className="h-4 w-4 text-accent" />
            Want the app to call GPT automatically instead of copy/paste? That needs a paid OpenAI API key (separate from
            ChatGPT Plus).
          </div>
        </Panel>
      </div>
    </div>
  );
}
