import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanCompany, mergeCompany } from "../src/lib/company.ts";

test("only the three allowed things can be saved", () => {
  const c = cleanCompany({ usdot: "USDOT 1234567 (BCF)", steps: ["ucr", "ucr", "hack", 5], reminders: ["ifta", "x"], name: "Pat", ssn: "123-45-6789" });
  assert.deepEqual(c, { usdot: "1234567", steps: ["ucr"], reminders: ["ifta"] });
  for (const bad of [null, 5, "x", [], { steps: "ucr" }]) assert.deepEqual(cleanCompany(bad), { usdot: "", steps: [], reminders: [] });
});

test("first sign-in keeps finished steps from both places, and the account's number", () => {
  const local = cleanCompany({ usdot: "1111111", steps: ["ifta"], reminders: ["ucr"] });
  const saved = cleanCompany({ usdot: "2222222", steps: ["ucr"], reminders: ["hvut"] });
  assert.deepEqual(mergeCompany(local, saved), { usdot: "2222222", steps: ["ucr", "ifta"], reminders: ["hvut"] });
  assert.equal(mergeCompany(local, cleanCompany({})).usdot, "1111111");
});
