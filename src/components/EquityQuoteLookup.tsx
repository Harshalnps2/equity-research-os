"use client";

import { useState } from "react";
import { Search } from "lucide-react";

type Quote = {
  symbol: string;
  shortName: string | null;
  currency: string | null;
  price: number | null;
  previousClose: number | null;
  changePct: number | null;
  exchange: string | null;
};

export function EquityQuoteLookup() {
  const [symbol, setSymbol] = useState("");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function lookup(event: React.FormEvent) {
    event.preventDefault();
    if (!symbol.trim()) return;
    setLoading(true);
    setError(null);
    setQuote(null);
    try {
      const response = await fetch(`/api/equity/quote?symbol=${encodeURIComponent(symbol.trim())}`);
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Quote lookup failed.");
      } else {
        setQuote(data.quote);
      }
    } catch {
      setError("Network error while fetching the quote.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-3">
      <form onSubmit={lookup} className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <input
          value={symbol}
          onChange={(event) => setSymbol(event.target.value)}
          placeholder="NSE symbol, e.g. RELIANCE or TCS"
        />
        <button
          type="submit"
          disabled={loading}
          className="focus-ring inline-flex items-center justify-center gap-2 rounded-md bg-accent px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-accent/90 disabled:opacity-60"
        >
          <Search className="h-4 w-4" />
          {loading ? "Fetching..." : "Get quote"}
        </button>
      </form>

      {quote ? (
        <div className="rounded-md border border-line bg-slate-50 p-3 text-sm">
          <div className="font-semibold text-ink">
            {quote.shortName ?? quote.symbol} <span className="text-slate-500">({quote.symbol})</span>
          </div>
          <div className="mt-1 flex flex-wrap gap-x-6 gap-y-1 text-slate-700">
            <span>
              Price: {quote.price !== null ? `${quote.currency ?? ""} ${quote.price.toFixed(2)}` : "N/A"}
            </span>
            <span>Prev close: {quote.previousClose !== null ? quote.previousClose.toFixed(2) : "N/A"}</span>
            <span>
              Change: {quote.changePct !== null ? `${quote.changePct.toFixed(2)}%` : "N/A"}
            </span>
            {quote.exchange ? <span>Exchange: {quote.exchange}</span> : null}
          </div>
        </div>
      ) : null}

      {error ? (
        <div className="rounded-md border border-dashed border-line bg-amber-50 p-3 text-xs text-amber-800">{error}</div>
      ) : null}
    </div>
  );
}
