import { test } from "node:test";
import assert from "node:assert/strict";
import { statsUrl } from "../src/lib/stats-url.ts";

const at = "https://trucklinghq.com";

test("our link tags are kept", () => {
  assert.equal(statsUrl(at + "/start?utm_source=newsletter&utm_medium=email&utm_campaign=jan-2027"), at + "/start?utm_source=newsletter&utm_medium=email&utm_campaign=jan-2027");
  assert.equal(statsUrl(at + "/turbo-health?utm_campaign=test-2026-12#quote"), at + "/turbo-health?utm_campaign=test-2026-12");
  assert.equal(statsUrl(at + "/start"), at + "/start");
});

test("numbers, codes and everything else are dropped", () => {
  assert.equal(statsUrl(at + "/lookup?usdot=1234567&utm_campaign=jan-2027"), at + "/lookup?utm_campaign=jan-2027");
  assert.equal(statsUrl(at + "/unsubscribe?t=" + "a1".repeat(20)), at + "/unsubscribe");
  for (const bad of ["1234567", "MC123456", "a1".repeat(20), "pat@example.com", "a b", "2027", "x?usdot=1", "%3Fusdot"]) {
    assert.equal(statsUrl(at + "/start?utm_campaign=" + encodeURIComponent(bad)), at + "/start", bad);
  }
  assert.equal(statsUrl(at + "/start?utm_term=jan&utm_content=x"), at + "/start");
});
