# Equity Research OS

Local-first equity research workspace for repeatable public-company workflows: dashboarding, company research, document/source tracking, prompt templates, memo writing, valuation scenarios, red-team review, portfolio monitoring, and decision logs.

This app is research tooling only. It does not provide personalized investment advice, live trading, brokerage integration, or paid data/API access.

## Stack

- Next.js, React, TypeScript
- Tailwind CSS
- SQLite local database
- Drizzle ORM
- Markdown memo and decision-log exports

## Install

```bash
npm install
npm run db:seed
```

## Run Locally

```bash
npm run dev
```

Open `http://localhost:3000`.

## Data Model

The local SQLite database is created at `data/equity-research-os.sqlite`.

Main tables:

- `companies`: ticker, name, exchange, sector, industry, description, status, thesis, bear case, valuation range, current price, review date, tags
- `documents`: company-linked source metadata, local file path, URL, notes
- `prompts`: reusable research prompt templates with variable placeholders
- `memos`: markdown memos linked to companies and workflow types
- `memo_sources`: manual document attachments and citation text
- `decision_logs`: dated research decisions with thesis, valuation, risks, catalysts, sizing logic, and change-my-mind criteria
- `monitor_items`: manually entered news, filing, and price-move notes classified by thesis impact
- `research_questions`: open or closed diligence questions by company
- `evidence_items`: claim-level evidence with stance, confidence, source reference, last verified date, and falsification trigger
- `thesis_records`: dated thesis versions with status, conviction, assumptions, disconfirming evidence, and change-my-mind criteria

## Workflow Overview

- Dashboard: research queue, watchlist, owned names, review dates, open questions, recent memos, monitor items
- Companies: add and edit company research records; attach documents, questions, memos, and decision logs
- Evidence Ledger: track source-backed claims, supporting or contradictory evidence, confidence, and what would disprove the claim
- Thesis Tracker: preserve dated thesis versions and show whether a thesis is intact, weakening, broken, or still needs work
- Document Library: source metadata and notes without requiring document parsing
- Prompt Library: default templates plus editable custom prompts
- Research Workflows: snapshot, deep dive, earnings analysis, red team, and portfolio monitor memo scaffolds
- Valuation Builder: editable manual assumptions, bear/base/bull cases, sensitivity table, and key debate framing
- Memo Editor: markdown editor with source warnings when no sources are attached
- Decision Log: exportable decision records for each company

## Exports

- Company research pack: `/api/export/company/[id]`
- Memo markdown: `/api/export/memo/[id]`
- Decision-log markdown: `/api/export/decision/[id]`
- Prompt JSON: `/api/export/prompts`

The UI exposes export buttons for each export path.

## Tests

```bash
npm test
```

Covered areas:

- Creating a company
- Creating a memo
- Creating a decision log
- Valuation scenario calculations
- Markdown exports
- Prompt variable interpolation
- Creating evidence records
- Creating thesis records

## Limitations

- No SEC filing ingestion yet
- No transcript parsing yet
- No live market data or broker integration
- No paid APIs required
- Upload handling stores paths/URLs and metadata only; files are not parsed in v1
- Valuation math is intentionally simple and transparent

## Future Improvements

- SEC filing ingestion and document parsing
- Earnings transcript extraction and comparison
- LLM-assisted memo drafting against attached sources
- Charting and financial statement import
- Versioned memo history
- Portfolio review reminders
- Auth or encryption for shared machines
- Evidence-to-thesis quality scoring and required-source gates
- Automatic filing and transcript diffs mapped back to evidence items
