import { test } from "node:test";
import assert from "node:assert/strict";
import { emailedOnly, nextReminders, reminderEmail } from "../src/lib/reminders.ts";

const on = (day: string) => Object.fromEntries(nextReminders(day).map((r) => [r.item, r]));
const LINK = "https://trucklinghq.com/unsubscribe?t=abc";

test("reminders open two weeks before, then again in the last three days", () => {
  const stage = (day: string) => on(day).ifta.stage;
  assert.equal(stage("2027-01-16"), null);
  assert.equal(stage("2027-01-17"), 14);
  assert.equal(stage("2027-01-27"), 14);
  assert.equal(stage("2027-01-28"), 3);
  assert.equal(stage("2027-01-31"), 3);
  assert.equal(stage("2027-02-01"), null);
});

test("each deadline points at the right date", () => {
  assert.equal(on("2026-12-19").ucr.due, "2026-12-31");
  assert.equal(on("2026-12-19").ifta.due, "2027-01-31");
  assert.equal(on("2026-12-19").hvut.due, "2027-08-31");
  assert.equal(on("2027-08-20").hvut.due, "2027-08-31");
  assert.equal(on("2027-09-01").hvut.due, "2028-08-31");
});

test("only deadlines we can date are kept", () => {
  assert.deepEqual(emailedOnly(["biennial", "ifta", "clearinghouse", "ucr", "x"]), ["ucr", "ifta"]);
  assert.deepEqual(emailedOnly("ucr"), []);
});

test("emails say the right thing and can always be stopped", () => {
  const ifta = reminderEmail(on("2027-01-17").ifta, "2027-01-17", LINK);
  assert.equal(ifta.subject, "IFTA return, Q4 2026: due in 14 days");
  assert.match(ifta.text, /January 31, 2027 falls on a weekend/);
  assert.doesNotMatch(reminderEmail(on("2027-04-20").ifta, "2027-04-20", LINK).text, /weekend/);
  assert.match(reminderEmail(on("2026-12-31").ucr, "2026-12-31", LINK).subject, /UCR registration for 2027: due today/);
  for (const r of nextReminders("2026-12-19")) {
    const m = reminderEmail(r, "2026-12-19", LINK);
    for (const part of [m.text, m.html]) {
      assert.ok(part.includes(LINK));
      assert.match(part, /Not affiliated with FMCSA, USDOT or any government agency/);
      assert.doesNotMatch(part, /compliant|Melange/i);
    }
  }
});
