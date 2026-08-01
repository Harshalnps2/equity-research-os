export type ParsedScheme = {
  schemeCode: string;
  schemeName: string;
  isinGrowth: string;
  isinDivReinvest: string;
  category: string;
  amc: string;
  nav: number | null;
  navDate: string;
};

// Canonical source for the full Indian mutual fund universe (all AMCs, daily NAV).
// The www.amfiindia.com host 302-redirects to the portal host below.
export const AMFI_NAVALL_URL = "https://portal.amfiindia.com/spages/NAVAll.txt";

function isCategoryLine(line: string) {
  return /open ended|close ended|closed ended|interval fund|interval scheme|schemes\s*\(/i.test(line);
}

function parseNav(raw: string): number | null {
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Parse the AMFI NAVAll.txt payload. The file interleaves two kinds of header
 * lines (fund category, then AMC name) with semicolon-delimited scheme rows:
 *
 *   Scheme Code;ISIN Div Payout/ISIN Growth;ISIN Div Reinvestment;Scheme Name;Net Asset Value;Date
 *   Open Ended Schemes(Equity Scheme - Large Cap Fund)
 *   Aditya Birla Sun Life Mutual Fund
 *   119551;INF209K01YM2;INF209K01YN0;ABSL Frontline Equity Fund - Growth;500.12;31-Jul-2026
 */
export function parseNavAll(payload: string): ParsedScheme[] {
  const schemes: ParsedScheme[] = [];
  let currentCategory = "";
  let currentAmc = "";

  for (const rawLine of payload.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line === "") continue;
    if (line.startsWith("Scheme Code")) continue;

    if (line.includes(";")) {
      const parts = line.split(";");
      if (parts.length < 6) continue;
      const schemeCode = parts[0].trim();
      if (!schemeCode) continue;
      schemes.push({
        schemeCode,
        isinGrowth: parts[1].trim(),
        isinDivReinvest: parts[2].trim(),
        schemeName: parts[3].trim(),
        nav: parseNav(parts[4].trim()),
        navDate: parts[5].trim(),
        category: currentCategory,
        amc: currentAmc
      });
      continue;
    }

    if (isCategoryLine(line)) {
      currentCategory = line;
    } else {
      currentAmc = line;
    }
  }

  return schemes;
}

export async function fetchNavAll(): Promise<ParsedScheme[]> {
  const response = await fetch(AMFI_NAVALL_URL, {
    headers: { "User-Agent": "equity-research-os/0.1 (+local)" },
    cache: "no-store"
  });
  if (!response.ok) {
    throw new Error(`AMFI request failed with status ${response.status}`);
  }
  const payload = await response.text();
  const schemes = parseNavAll(payload);
  if (schemes.length === 0) {
    throw new Error("AMFI response parsed to zero schemes");
  }
  return schemes;
}
