export type NavPoint = { date: string; nav: number };

export type FundReturns = {
  latestNav: number | null;
  latestDate: string | null;
  fundHouse: string | null;
  schemeType: string | null;
  schemeCategory: string | null;
  periods: Array<{ label: string; days: number; changePct: number | null }>;
  history: NavPoint[];
};

const MFAPI_BASE = "https://api.mfapi.in/mf";

const RETURN_PERIODS: Array<{ label: string; days: number }> = [
  { label: "1M", days: 30 },
  { label: "3M", days: 91 },
  { label: "6M", days: 182 },
  { label: "1Y", days: 365 },
  { label: "3Y", days: 1095 },
  { label: "5Y", days: 1825 }
];

// mfapi.in returns dates as "dd-mm-yyyy".
function parseIndianDate(value: string): number {
  const [dd, mm, yyyy] = value.split("-").map((part) => Number(part));
  if (!dd || !mm || !yyyy) return NaN;
  return Date.UTC(yyyy, mm - 1, dd);
}

function changePctFor(history: NavPoint[], latest: NavPoint, days: number): number | null {
  const targetTs = parseIndianDate(latest.date) - days * 24 * 60 * 60 * 1000;
  // history is newest-first; find the first point at or before the target date.
  const past = history.find((point) => parseIndianDate(point.date) <= targetTs);
  if (!past || !past.nav) return null;
  return ((latest.nav - past.nav) / past.nav) * 100;
}

export async function fetchFundReturns(schemeCode: string): Promise<FundReturns> {
  const response = await fetch(`${MFAPI_BASE}/${encodeURIComponent(schemeCode)}`, {
    headers: { "User-Agent": "equity-research-os/0.1 (+local)" },
    cache: "no-store"
  });
  if (!response.ok) {
    throw new Error(`mfapi.in request failed with status ${response.status}`);
  }
  const json = (await response.json()) as {
    meta?: { fund_house?: string; scheme_type?: string; scheme_category?: string };
    data?: Array<{ date: string; nav: string }>;
  };

  const history: NavPoint[] = (json.data ?? [])
    .map((row) => ({ date: row.date, nav: Number(row.nav) }))
    .filter((point) => Number.isFinite(point.nav));

  const latest = history[0] ?? null;

  return {
    latestNav: latest?.nav ?? null,
    latestDate: latest?.date ?? null,
    fundHouse: json.meta?.fund_house ?? null,
    schemeType: json.meta?.scheme_type ?? null,
    schemeCategory: json.meta?.scheme_category ?? null,
    periods: RETURN_PERIODS.map((period) => ({
      ...period,
      changePct: latest ? changePctFor(history, latest, period.days) : null
    })),
    history
  };
}
