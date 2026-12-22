import { test } from "node:test";
import assert from "node:assert/strict";
import { overall, readAnswer, SAMPLES } from "../src/lib/form-check.ts";
import { cleanQuote, fillSpeed } from "../src/lib/quote.ts";

test("the made-up quote passes the same checks as a real one", () => {
  const body = { ...SAMPLES[0].body };
  assert.equal(fillSpeed(body), "ok");
  assert.ok(!("error" in cleanQuote(body)));
});

test("only a saved, confirmed test counts as working", () => {
  const s = (status: number | null, body: unknown) => readAnswer("x", status, body).state;
  assert.equal(s(200, { ok: true, check: true, saved: true, emailed: true }), "ok");
  assert.equal(s(200, { ok: true, check: true, saved: true }), "ok");
  assert.equal(s(200, { ok: true, check: true, saved: false }), "broken");
  assert.equal(s(200, { ok: true, check: true, saved: true, emailed: false }), "broken");
  assert.equal(s(500, null), "broken");
  assert.equal(s(400, { ok: false, error: "no" }), "broken");
  assert.equal(s(200, { ok: true }), "unknown");
  assert.equal(s(null, null), "unknown");
  assert.equal(s(403, null), "unknown");
});

test("unknown is never reported as fine", () => {
  const r = (state: "ok" | "broken" | "unknown") => ({ name: "", state, note: "" });
  assert.equal(overall([r("ok"), r("ok")]), "ok");
  assert.equal(overall([r("ok"), r("unknown")]), "unknown");
  assert.equal(overall([r("unknown"), r("broken")]), "broken");
  assert.equal(overall([]), "unknown");
});
