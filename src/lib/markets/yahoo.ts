export type EquityQuote = {
  symbol: string;
  shortName: string | null;
  currency: string | null;
  price: number | null;
  previousClose: number | null;
  changePct: number | null;
  exchange: string | null;
};

// Best-effort Indian equity quote via Yahoo Finance. NSE symbols use the ".NS"
// suffix (e.g. RELIANCE.NS), BSE uses ".BO". This endpoint is frequently
// rate-limited from server environments, so callers must handle failure gracefully.
export async function fetchEquityQuote(rawSymbol: string): Promise<EquityQuote> {
  const symbol = rawSymbol.trim().toUpperCase();
  const normalized = /\.(NS|BO)$/.test(symbol) ? symbol : `${symbol}.NS`;
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
    normalized
  )}?range=5d&interval=1d`;

  const response = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
      Accept: "application/json"
    },
    cache: "no-store"
  });
  if (!response.ok) {
    throw new Error(`Yahoo request failed with status ${response.status}`);
  }
  const json = (await response.json()) as {
    chart?: {
      result?: Array<{
        meta?: {
          regularMarketPrice?: number;
          chartPreviousClose?: number;
          previousClose?: number;
          currency?: string;
          shortName?: string;
          symbol?: string;
          exchangeName?: string;
          fullExchangeName?: string;
        };
      }>;
      error?: { description?: string } | null;
    };
  };

  const meta = json.chart?.result?.[0]?.meta;
  if (!meta) {
    throw new Error(json.chart?.error?.description ?? "No quote data returned");
  }

  const price = meta.regularMarketPrice ?? null;
  const previousClose = meta.chartPreviousClose ?? meta.previousClose ?? null;
  const changePct =
    price !== null && previousClose ? ((price - previousClose) / previousClose) * 100 : null;

  return {
    symbol: meta.symbol ?? normalized,
    shortName: meta.shortName ?? null,
    currency: meta.currency ?? null,
    price,
    previousClose,
    changePct,
    exchange: meta.fullExchangeName ?? meta.exchangeName ?? null
  };
}
