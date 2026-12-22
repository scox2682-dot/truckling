import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanEmail, cleanFeedback, isBot, MAX_FEEDBACK } from "../src/lib/forms.ts";
import { FIRST_YEAR_LABEL, isFirstYearPlace, newsRecord } from "../src/lib/news.ts";

test("emails are checked and tidied", () => {
  assert.equal(cleanEmail(" Pat@Example.com "), "pat@example.com");
  for (const bad of ["", "pat", "pat@x", "a b@c.com", 5, null, "a".repeat(250) + "@x.com"]) assert.equal(cleanEmail(bad), null);
});

test("bots are spotted by the hidden field", () => {
  assert.equal(isBot({ website: "spam.example" }), true);
  assert.equal(isBot({ website: "" }), false);
  assert.equal(isBot({}), false);
});

test("feedback keeps only three things, and needs a message", () => {
  assert.deepEqual(cleanFeedback({ role: "Dispatcher", message: " Hi there ", email: " A@b.co ", website: "", extra: 1 }), { role: "Dispatcher", message: "Hi there", email: "a@b.co" });
  assert.deepEqual(cleanFeedback({ role: "Hacker", message: "Hello" }), { role: "", message: "Hello", email: "" });
  for (const bad of [{}, { message: "  " }, { message: "x".repeat(MAX_FEEDBACK + 1) }, { message: "Hello", email: "nope" }, { message: 5 }]) assert.ok("error" in cleanFeedback(bad));
});

test("the guides and updates list records what people agreed to", () => {
  const r = newsRecord("pat@example.com", "reminder-form");
  assert.equal(r.consent, true);
  assert.equal(r.consentText, "Send me new guides and trucking updates (no spam, unsubscribe anytime).");
  assert.ok(Date.parse(r.signedUpAt));
  const f = newsRecord("pat@example.com", "guide:hotshot-trucking");
  assert.equal(f.consentText, FIRST_YEAR_LABEL);
  assert.equal(f.source, "guide:hotshot-trucking");
  for (const ok of ["home-page", "start-page", "guide:mcs-150"]) assert.equal(isFirstYearPlace(ok), true);
  for (const bad of ["", "reminder-form", "guide:", "guide:<b>", "x guide:mcs-150", undefined, 5]) assert.equal(isFirstYearPlace(bad), false);
});
