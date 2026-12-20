import { test } from "node:test";
import assert from "node:assert/strict";
import { brokers } from "../src/content/brokers.ts";
import { matchAll, matchBroker, waitOver, type Answers } from "../src/lib/broker-match.ts";

const today = { y: 2026, m: 12, d: 19 };
const full: Answers = { activeSince: "2020-01-01", auto: 1_000_000, cargo: 100_000, general: true, rating: "none" };
const get = (name: string) => brokers.find((b) => b.name === name)!;
const status = (name: string, a: Partial<Answers>) => matchBroker(get(name), { ...full, ...a }, today).status;

test("waits end on the right day", () => {
  assert.deepEqual(waitOver({ y: 2026, m: 12, d: 12 }, { days: 7 }), today);
  assert.deepEqual(waitOver({ y: 2026, m: 8, d: 31 }, { months: 6 }), { y: 2027, m: 2, d: 28 });
  assert.deepEqual(waitOver({ y: 2026, m: 12, d: 19 }, { months: 12 }), { y: 2027, m: 12, d: 19 });
  assert.deepEqual(waitOver({ y: 2026, m: 6, d: 30 }, { months: 6 }), { y: 2026, m: 12, d: 30 });
});

test("the day before isn't enough, and the day itself is", () => {
  assert.equal(status("C.H. Robinson", { activeSince: "2026-12-12" }), "meets");
  assert.equal(status("C.H. Robinson", { activeSince: "2026-12-13" }), "wait");
  // 180 days is enough for Amazon, but TA Services wants more than 180
  assert.equal(status("Amazon Relay", { activeSince: "2026-06-22" }), "meets");
  assert.equal(status("TA Services", { activeSince: "2026-06-22" }), "wait");
  assert.equal(status("TA Services", { activeSince: "2026-06-21" }), "meets");
});

test("missing insurance or a bad rating is named, and the wait still shows", () => {
  const m = matchBroker(get("Arrive Logistics"), { ...full, activeSince: "2026-12-01", auto: 750_000, general: false, rating: "conditional" }, today);
  assert.equal(m.status, "fix");
  assert.deepEqual(m.needs, ["$1 million in auto liability", "$1 million in general liability", "A better safety rating"]);
  assert.equal(m.readyOn, "2027-12-01");
});

test("no active authority means nobody is a match", () => {
  for (const activeSince of ["", "2027-01-05"]) assert.ok(matchAll(brokers, { ...full, activeSince }, today).every((m) => m.status === "fix" && m.needs[0] === "Active authority"));
});

test("a company that lists no wait says ask first, never a match", () => {
  for (const b of brokers) assert.equal(!b.wait, !!b.askFirst, b.name);
  assert.equal(status("TQL", {}), "ask");
});

test("best matches come first, then the shortest wait", () => {
  const r = matchAll(brokers, { ...full, activeSince: "2026-12-01" }, today);
  assert.equal(r[0].broker.name, "C.H. Robinson");
  const waits = r.filter((m) => m.status === "wait").map((m) => m.daysLeft!);
  assert.deepEqual(waits, [...waits].sort((x, y) => x - y));
  assert.equal(waits[0], 12);
});
