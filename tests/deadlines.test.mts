import { test } from "node:test";
import assert from "node:assert/strict";
import {
  biennialDates, biennialSchedule, buildCards, clearinghouseDue, hvutDates, iftaDates, iso, statusFor, ucrDates,
} from "../src/lib/deadlines.ts";

const today = { y: 2026, m: 12, d: 18 };

test("biennial: FMCSA's own example, USDOT 123456 = June of odd years", () => {
  const s = biennialSchedule("123456")!;
  assert.equal(s.month, 6);
  assert.equal(s.oddYears, true);
  const b = biennialDates("123456", today)!;
  assert.equal(iso(b.next), "2027-06-30");
  assert.equal(iso(b.prev), "2025-06-30");
});

test("biennial: last digit 0 means October", () => {
  const b = biennialDates("1234560", today)!; // next-to-last 6 = even years
  assert.equal(iso(b.prev), "2026-10-31");
  assert.equal(iso(b.next), "2028-10-31");
});

test("biennial: letter suffixes are ignored", () => {
  assert.deepEqual(biennialSchedule("1234567 (BCF)"), biennialSchedule("1234567"));
});

test("biennial: too short to tell", () => {
  assert.equal(biennialSchedule("7"), null);
});

test("biennial: due later this year stays this year", () => {
  const b = biennialDates("12305", { y: 2026, m: 3, d: 1 })!; // even years, May
  assert.equal(iso(b.next), "2026-05-31");
});

test("UCR: register before Jan 1 of next year", () => {
  assert.equal(iso(ucrDates(today).next), "2026-12-31");
});

test("IFTA: quarter due dates", () => {
  const f = iftaDates(today);
  assert.equal(iso(f.prev.due), "2026-10-31");
  assert.equal(f.prev.quarter, "Q3 2026");
  assert.equal(iso(f.next.due), "2027-01-31");
  assert.equal(f.next.quarter, "Q4 2026");
  assert.equal(iso(iftaDates({ y: 2026, m: 4, d: 30 }).next.due), "2026-04-30");
});

test("2290: July first use due Aug 31; other months due end of following month", () => {
  assert.equal(iso(hvutDates(today, 7).thisPeriod), "2026-08-31");
  assert.equal(iso(hvutDates(today, 12).thisPeriod), "2027-01-31");
  assert.equal(iso(hvutDates(today, 2).thisPeriod), "2027-03-31");
  assert.equal(iso(hvutDates(today, 6).thisPeriod), "2027-07-31");
  assert.equal(iso(hvutDates(today, 7).nextPeriod), "2027-08-31");
});

test("Clearinghouse: 365 days after last query", () => {
  assert.equal(iso(clearinghouseDue({ y: 2026, m: 1, d: 10 })), "2027-01-10");
});

test("status colors", () => {
  assert.equal(statusFor(-1), "brick");
  assert.equal(statusFor(0), "amber");
  assert.equal(statusFor(30), "amber");
  assert.equal(statusFor(31), "green");
});

test("cards: recent missed deadline shows until marked done", () => {
  const base = { usdot: "1234560", interstate: true, ifta: true, hvut: true, cdlDrivers: true, lastQueryDate: "2026-01-10" };
  const cards = buildCards(base, today);
  const byId = Object.fromEntries(cards.map((c) => [c.id, c]));
  assert.equal(byId.biennial.due, "2026-10-31");
  assert.equal(byId.biennial.status, "brick");
  assert.match(byId.biennial.note!, /temporarily paused/);
  assert.equal(byId.ifta.due, "2026-10-31");
  assert.equal(byId.ucr.status, "amber");
  assert.equal(byId.hvut.due, "2027-08-31");
  assert.equal(byId.clearinghouse.due, "2027-01-10");
  assert.equal(byId.clearinghouse.status, "amber");

  const after = buildCards({ ...base, done: { "biennial:2026-10-31": true, "ifta:2026-10-31": true } }, today);
  const a = Object.fromEntries(after.map((c) => [c.id, c]));
  assert.equal(a.biennial.due, "2028-10-31");
  assert.equal(a.biennial.status, "green");
  assert.equal(a.ifta.due, "2027-01-31");
});

test("cards: never uses the word compliant", () => {
  const cards = buildCards({ usdot: "123456", interstate: true, ifta: true, hvut: true, cdlDrivers: true }, today);
  assert.doesNotMatch(JSON.stringify(cards), /complian/i);
});
