# Scratchpad

## Background and Motivation

User wants to (1) use their ChatGPT subscription with the app and (2) cover "all Indian mutual funds, equity, etc." in Equity Research OS (a local-first Next.js + SQLite research workspace).

Key constraint surfaced to user: a ChatGPT Plus/Pro subscription does NOT grant API access. So AI is delivered via an auto-filled prompt the user copies into ChatGPT (Option A, free, no key). Automated GPT would require a paid OpenAI API key (Option B) — deferred unless the user provides `OPENAI_API_KEY`.

Verified reachable from this environment:
- AMFI `https://portal.amfiindia.com/spages/NAVAll.txt` — ALL Indian MF schemes + daily NAV (free).
- `https://api.mfapi.in/mf/{code}` — historical NAV per scheme (free).
- Yahoo Finance NSE quotes — rate-limited/unreliable (equity = best-effort only).
- OpenAI API — reachable (needs key; deferred).

## Key Challenges and Analysis

- AMFI file is semicolon-delimited with category + AMC section headers interleaved; parser must track current category/AMC.
- ~14k schemes → upsert inside a single transaction for speed; store full universe locally in SQLite.
- Returns computed client-of-server from mfapi.in history (nearest-date lookup).
- Equities unreliable here → include a clearly-labeled best-effort quote lookup, not a core dependency.

## High-level Task Breakdown

1. DB: add `mf_schemes` + `mf_watchlist` tables (schema.ts + client.ts CREATE TABLE). Success: typecheck passes, tables created.
2. Data libs: `lib/markets/amfi.ts` (fetch+parse+upsert), `lib/markets/mfapi.ts` (history+returns), `lib/markets/yahoo.ts` (best-effort quote). Success: refresh populates rows; returns computed.
3. Repository + actions: list/search schemes, watchlist add/remove, meta; refresh action. Success: server actions work.
4. Prompt seed: add "Indian Mutual Fund Analysis" template.
5. UI: `/funds` (search all schemes, refresh, watchlist, best-effort equity quote) and `/funds/[code]` (NAV, returns, ChatGPT prompt generator w/ copy). Nav link added.
6. Test end-to-end: refresh universe, search a fund, view detail + returns, generate ChatGPT prompt, add to watchlist. Update tests if needed.

## Project Status Board

- [x] 1. DB tables
- [x] 2. Data libs
- [x] 3. Repository + actions
- [x] 4. Prompt seed
- [x] 5. UI pages + nav
- [x] 6. End-to-end test (loaded 14,222 schemes, searched, viewed detail + returns, generated ChatGPT prompt, tracked fund)

## Executor's Feedback or Assistance Requests

(none yet)

## Lessons

- ChatGPT consumer subscription != OpenAI API access; in-app automated GPT needs a paid API key.
- AMFI NAVAll canonical URL is `https://portal.amfiindia.com/spages/NAVAll.txt` (the www host 302-redirects there).
