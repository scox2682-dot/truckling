import assert from "node:assert/strict";
import test from "node:test";
import { melangeLabel, melangeUrl } from "../src/lib/melange.ts";

const at = (landing: string, utm_medium?: string) => ({ referrer: "", landing, utm: utm_medium ? { utm_medium } : {} });

test("turbo quote links carry the labels Melange expects", () => {
  assert.equal(melangeUrl(), "https://melangeturbo.com/quote/?from=truckling-turbo-page");
  assert.equal(melangeLabel(null), "truckling-turbo-page");
  assert.equal(melangeLabel(at("/turbo-health")), "truckling-turbo-page");
  assert.equal(melangeLabel(at("/guides/turbo-warning-signs")), "truckling-guide");
  assert.equal(melangeLabel(at("/turbo-health", "turbo")), "truckling-video");
  assert.equal(melangeLabel(at("/turbo-health", "group")), "truckling-reply");
});
