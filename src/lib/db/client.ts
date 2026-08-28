import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";

export function defaultDatabasePath() {
  return process.env.EQUITY_OS_DB ?? path.join(process.cwd(), "data", "equity-research-os.sqlite");
}

export function initializeDatabase(sqlite: Database.Database) {
  sqlite.pragma("foreign_keys = ON");
  sqlite.pragma("journal_mode = WAL");
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS companies (
      id TEXT PRIMARY KEY,
      ticker TEXT NOT NULL,
      name TEXT NOT NULL,
      exchange TEXT NOT NULL,
      sector TEXT NOT NULL,
      industry TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL,
      thesis_summary TEXT NOT NULL,
      bear_case_summary TEXT NOT NULL,
      base_case_value REAL,
      bull_case_value REAL,
      bear_case_value REAL,
      current_price REAL,
      review_date TEXT NOT NULL,
      tags TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS documents (
      id TEXT PRIMARY KEY,
      company_id TEXT NOT NULL,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      file_path TEXT NOT NULL,
      url TEXT NOT NULL,
      notes TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS prompts (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      template_body TEXT NOT NULL,
      variables TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS memos (
      id TEXT PRIMARY KEY,
      company_id TEXT NOT NULL,
      workflow_type TEXT NOT NULL,
      memo_type TEXT NOT NULL,
      title TEXT NOT NULL,
      markdown TEXT NOT NULL,
      source_warning REAL NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS memo_sources (
      id TEXT PRIMARY KEY,
      memo_id TEXT NOT NULL,
      document_id TEXT,
      citation TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (memo_id) REFERENCES memos(id) ON DELETE CASCADE,
      FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS decision_logs (
      id TEXT PRIMARY KEY,
      company_id TEXT NOT NULL,
      date TEXT NOT NULL,
      current_price REAL,
      market_cap REAL,
      position_status TEXT NOT NULL,
      thesis TEXT NOT NULL,
      why_now TEXT NOT NULL,
      variant_perception TEXT NOT NULL,
      base_case_value REAL,
      bear_case_value REAL,
      bull_case_value REAL,
      key_assumptions TEXT NOT NULL,
      main_risks TEXT NOT NULL,
      disconfirming_evidence TEXT NOT NULL,
      catalysts TEXT NOT NULL,
      position_sizing_logic TEXT NOT NULL,
      review_date TEXT NOT NULL,
      change_mind TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS monitor_items (
      id TEXT PRIMARY KEY,
      company_id TEXT,
      ticker TEXT NOT NULL,
      item_type TEXT NOT NULL,
      note TEXT NOT NULL,
      thesis_impact TEXT NOT NULL,
      event_date TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS research_questions (
      id TEXT PRIMARY KEY,
      company_id TEXT NOT NULL,
      question TEXT NOT NULL,
      status TEXT NOT NULL,
      due_date TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS evidence_items (
      id TEXT PRIMARY KEY,
      company_id TEXT NOT NULL,
      claim TEXT NOT NULL,
      evidence_type TEXT NOT NULL,
      stance TEXT NOT NULL,
      confidence TEXT NOT NULL,
      source_document_id TEXT,
      citation TEXT NOT NULL,
      source_url TEXT NOT NULL,
      last_verified_date TEXT NOT NULL,
      disproves_thesis_if TEXT NOT NULL,
      notes TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
      FOREIGN KEY (source_document_id) REFERENCES documents(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS thesis_records (
      id TEXT PRIMARY KEY,
      company_id TEXT NOT NULL,
      version_date TEXT NOT NULL,
      status TEXT NOT NULL,
      conviction TEXT NOT NULL,
      thesis TEXT NOT NULL,
      key_assumptions TEXT NOT NULL,
      disconfirming_evidence TEXT NOT NULL,
      change_mind TEXT NOT NULL,
      evidence_summary TEXT NOT NULL,
      review_date TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS mf_schemes (
      scheme_code TEXT PRIMARY KEY,
      scheme_name TEXT NOT NULL,
      isin_growth TEXT NOT NULL,
      isin_div_reinvest TEXT NOT NULL,
      category TEXT NOT NULL,
      amc TEXT NOT NULL,
      nav REAL,
      nav_date TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS mf_watchlist (
      id TEXT PRIMARY KEY,
      scheme_code TEXT NOT NULL,
      notes TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_companies_ticker ON companies(ticker);
    CREATE INDEX IF NOT EXISTS idx_documents_company ON documents(company_id);
    CREATE INDEX IF NOT EXISTS idx_memos_company ON memos(company_id);
    CREATE INDEX IF NOT EXISTS idx_decisions_company ON decision_logs(company_id);
    CREATE INDEX IF NOT EXISTS idx_questions_company ON research_questions(company_id);
    CREATE INDEX IF NOT EXISTS idx_evidence_company ON evidence_items(company_id);
    CREATE INDEX IF NOT EXISTS idx_evidence_document ON evidence_items(source_document_id);
    CREATE INDEX IF NOT EXISTS idx_thesis_company ON thesis_records(company_id);
    CREATE INDEX IF NOT EXISTS idx_mf_schemes_name ON mf_schemes(scheme_name);
    CREATE INDEX IF NOT EXISTS idx_mf_schemes_amc ON mf_schemes(amc);
    CREATE INDEX IF NOT EXISTS idx_mf_watchlist_code ON mf_watchlist(scheme_code);
  `);
}

export function createDatabaseClient(dbPath: string) {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const sqlite = new Database(dbPath);
  initializeDatabase(sqlite);
  return { sqlite, db: drizzle(sqlite, { schema }) };
}

export type DatabaseHandle = ReturnType<typeof createDatabaseClient>;
export type AppDb = DatabaseHandle["db"];

const globalForDb = globalThis as typeof globalThis & {
  __equityResearchOsDb?: DatabaseHandle;
};

export function getDatabaseHandle() {
  if (!globalForDb.__equityResearchOsDb) {
    globalForDb.__equityResearchOsDb = createDatabaseClient(defaultDatabasePath());
  }

  return globalForDb.__equityResearchOsDb;
}

export function getDb() {
  return getDatabaseHandle().db;
}
