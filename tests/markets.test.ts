import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createDatabaseClient } from "../src/lib/db/client";
import {
  addFundToWatchlist,
  countMfSchemes,
  getMfMeta,
  getMfScheme,
  isFundWatchlisted,
  listMfSchemes,
  listMfWatchlist,
  removeFundFromWatchlist,
  upsertMfSchemes
} from "../src/lib/db/repository";
import { parseNavAll } from "../src/lib/markets/amfi";

function testDb() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "equity-os-mf-test-"));
  const handle = createDatabaseClient(path.join(dir, "test.sqlite"));
  return {
    ...handle,
    cleanup() {
      handle.sqlite.close();
      fs.rmSync(dir, { recursive: true, force: true });
    }
  };
}

const SAMPLE_NAVALL = `Scheme Code;ISIN Div Payout/ ISIN Growth;ISIN Div Reinvestment;Scheme Name;Net Asset Value;Date

Open Ended Schemes(Equity Scheme - Large Cap Fund)

Aditya Birla Sun Life Mutual Fund

119551;INF209K01YM2;INF209K01YN0;ABSL Frontline Equity Fund - Growth;500.1234;31-Jul-2026
119552;INF209K01ZZ9;-;ABSL Frontline Equity Fund - IDCW;45.6;31-Jul-2026

HDFC Mutual Fund

118989;INF179K01BE2;INF179K01BF9;HDFC Top 100 Fund - Growth;1002.5;31-Jul-2026

Open Ended Schemes(Debt Scheme - Liquid Fund)

HDFC Mutual Fund

100034;INF179K01AA1;INF179K01AB9;HDFC Liquid Fund - Growth;N.A.;31-Jul-2026
`;

test("parseNavAll extracts schemes with category and AMC context", () => {
  const schemes = parseNavAll(SAMPLE_NAVALL);
  assert.equal(schemes.length, 4);

  const frontline = schemes.find((scheme) => scheme.schemeCode === "119551");
  assert.ok(frontline);
  assert.equal(frontline.schemeName, "ABSL Frontline Equity Fund - Growth");
  assert.equal(frontline.amc, "Aditya Birla Sun Life Mutual Fund");
  assert.equal(frontline.category, "Open Ended Schemes(Equity Scheme - Large Cap Fund)");
  assert.equal(frontline.nav, 500.1234);
  assert.equal(frontline.navDate, "31-Jul-2026");

  const hdfcTop100 = schemes.find((scheme) => scheme.schemeCode === "118989");
  assert.equal(hdfcTop100?.amc, "HDFC Mutual Fund");
  assert.equal(hdfcTop100?.category, "Open Ended Schemes(Equity Scheme - Large Cap Fund)");

  const liquid = schemes.find((scheme) => scheme.schemeCode === "100034");
  assert.equal(liquid?.category, "Open Ended Schemes(Debt Scheme - Liquid Fund)");
  assert.equal(liquid?.nav, null, "non-numeric NAV (N.A.) should parse to null");
});

test("upsertMfSchemes stores the universe and updates on refresh", () => {
  const handle = testDb();
  try {
    const schemes = parseNavAll(SAMPLE_NAVALL);
    const inserted = upsertMfSchemes(schemes, handle.db);
    assert.equal(inserted, 4);
    assert.equal(getMfMeta(handle.db).total, 4);

    // Re-upsert with a changed NAV should update, not duplicate.
    const updated = schemes.map((scheme) =>
      scheme.schemeCode === "119551" ? { ...scheme, nav: 555.55 } : scheme
    );
    upsertMfSchemes(updated, handle.db);
    assert.equal(getMfMeta(handle.db).total, 4, "re-upsert must not duplicate rows");
    assert.equal(getMfScheme("119551", handle.db)?.nav, 555.55);
  } finally {
    handle.cleanup();
  }
});

test("listMfSchemes searches by name and filters by category", () => {
  const handle = testDb();
  try {
    upsertMfSchemes(parseNavAll(SAMPLE_NAVALL), handle.db);

    const byName = listMfSchemes({ query: "Frontline" }, handle.db);
    assert.equal(byName.length, 2);

    const liquidCategory = "Open Ended Schemes(Debt Scheme - Liquid Fund)";
    assert.equal(countMfSchemes({ category: liquidCategory }, handle.db), 1);
    assert.equal(listMfSchemes({ category: liquidCategory }, handle.db)[0].schemeCode, "100034");
  } finally {
    handle.cleanup();
  }
});

test("watchlist add/remove is idempotent per scheme", () => {
  const handle = testDb();
  try {
    upsertMfSchemes(parseNavAll(SAMPLE_NAVALL), handle.db);

    addFundToWatchlist({ schemeCode: "119551" }, handle.db);
    addFundToWatchlist({ schemeCode: "119551" }, handle.db);
    assert.equal(isFundWatchlisted("119551", handle.db), true);
    assert.equal(listMfWatchlist(handle.db).length, 1, "duplicate add must be ignored");
    assert.equal(listMfWatchlist(handle.db)[0].scheme?.schemeName, "ABSL Frontline Equity Fund - Growth");

    removeFundFromWatchlist("119551", handle.db);
    assert.equal(isFundWatchlisted("119551", handle.db), false);
    assert.equal(listMfWatchlist(handle.db).length, 0);
  } finally {
    handle.cleanup();
  }
});
