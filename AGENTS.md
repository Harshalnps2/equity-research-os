# Equity Research OS

Local-first equity research workspace. Single Next.js 15 (App Router) + React 19 + TypeScript app with an embedded SQLite database (`better-sqlite3` + Drizzle ORM). There are no external services, containers, or secrets. See `README.md` for the product overview, data model, and full command list.

## Cursor Cloud specific instructions

- This is a single app (not a monorepo). The only long-running service is the Next.js dev server: `npm run dev` (serves `http://localhost:3000`). Standard scripts live in `package.json` (`dev`, `build`, `start`, `typecheck`, `test`, `db:seed`).
- No external dependencies: the database is an in-process SQLite file at `data/equity-research-os.sqlite` (path overridable via the `EQUITY_OS_DB` env var). No Postgres/Redis/Docker and no API keys/secrets are needed.
- The schema is created automatically on first DB access via `CREATE TABLE IF NOT EXISTS` in `src/lib/db/client.ts`, and the app calls `seedDatabase()` on page load. Because of this, `npm run db:seed` is optional — the DB self-initializes and self-seeds when the app runs. `seedDatabase()` is idempotent (guards inserts with existence checks), so running the seed multiple times is safe and will not duplicate the demo data or default prompts.
- The SQLite file is gitignored (`data/*.sqlite`). To reset all local data, stop the server and delete `data/equity-research-os.sqlite`; it will be recreated and re-seeded on next run.
- There is no lint script; `npm run typecheck` (`tsc --noEmit`) is the static check. Tests run with `npm test` (Node's built-in test runner via `tsx`).
- `next.config.ts` marks `better-sqlite3` as a server external package, so it must only be imported in server code (Server Components / API routes / server actions), never in client components.
