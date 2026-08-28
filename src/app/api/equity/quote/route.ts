import { NextResponse } from "next/server";
import { fetchEquityQuote } from "@/lib/markets/yahoo";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get("symbol")?.trim();
  if (!symbol) {
    return NextResponse.json({ error: "Missing symbol" }, { status: 400 });
  }
  try {
    const quote = await fetchEquityQuote(symbol);
    return NextResponse.json({ quote });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          "Live Indian equity quotes are best-effort and are frequently rate-limited from this environment. " +
          (error instanceof Error ? error.message : "Unknown error")
      },
      { status: 502 }
    );
  }
}
