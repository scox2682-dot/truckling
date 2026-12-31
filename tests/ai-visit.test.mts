import { test } from "node:test";
import assert from "node:assert/strict";
import { aiName, aiVisit } from "../src/lib/ai-visit.ts";

test("AI apps are recognized by their tag or the site they send from", () => {
  assert.equal(aiVisit("?utm_source=chatgpt.com", ""), "chatgpt");
  assert.equal(aiVisit("", "https://www.perplexity.ai/"), "perplexity");
  assert.equal(aiVisit("", "https://claude.ai/"), "claude");
});

test("everything else is ignored", () => {
  for (const [s, r] of [["", ""], ["?utm_source=constructor", "not a url"], ["", "https://www.google.com/"], ["", "https://claude.ai.example.com/"]]) assert.equal(aiVisit(s, r), null, s + r);
  assert.equal(aiName("chatgpt.com"), null);
});
