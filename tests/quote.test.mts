import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanQuote, cleanSource, fillSpeed, quoteEmail, quoteFreeText, quoteTier, sourceSummary } from "../src/lib/quote.ts";
import { hasPrivateInfo } from "../src/lib/chat/logic.ts";

const good = {
  name: " Pat  Driver ",
  phone: "(480) 555-0100",
  email: "",
  engine: "Cummins X15, 2019",
  partNumber: "",
  problem: "Whine and low power on hills",
  quantity: "1",
  urgency: "down",
  state: "az",
  zip: "85201",
  notes: "",
  found: "Facebook group",
  source: { referrer: "https://m.facebook.com/groups/123?ref=share&id=9", landing: "/guides/hotshot-trucking?usdot=1234567", utm: { utm_source: "fb", utm_medium: "comment", junk: "x" } },
};

test("a good request is tidied and keeps where it came from", () => {
  const q = cleanQuote(good);
  assert.ok(!("error" in q));
  assert.equal(q.name, "Pat Driver");
  assert.equal(q.state, "AZ");
  assert.equal(q.quantity, 1);
  assert.equal(q.found, "Facebook group");
  assert.deepEqual(q.source, { referrer: "https://m.facebook.com/groups/123", landing: "/guides/hotshot-trucking", utm: { utm_source: "fb", utm_medium: "comment" } });
});

test("a request needs a way to reach the trucker, and real details", () => {
  for (const bad of [
    { ...good, phone: "", email: "" },
    { ...good, phone: "555-0100" },
    { ...good, phone: "call me" },
    { ...good, email: "nope" },
    { ...good, name: "" },
    { ...good, engine: "" },
    { ...good, problem: " " },
    { ...good, quantity: "0" },
    { ...good, quantity: "2.5" },
    { ...good, quantity: "51" },
    { ...good, state: "ZZ" },
    { ...good, urgency: "" },
    { ...good, urgency: "toString" },
    { ...good, zip: "852" },
    { ...good, notes: "x".repeat(1001) },
  ]) assert.ok("error" in cleanQuote(bad), JSON.stringify(bad).slice(0, 80));
  const emailOnly = cleanQuote({ ...good, phone: "", email: " Pat@Example.com " });
  assert.ok(!("error" in emailOnly) && emailOnly.email === "pat@example.com");
  const unknownFound = cleanQuote({ ...good, found: "Hacker News", quantity: "" });
  assert.ok(!("error" in unknownFound) && unknownFound.found === "" && unknownFound.quantity === 1);
});

test("odd source values are dropped", () => {
  assert.deepEqual(cleanSource({ referrer: "javascript:alert(1)", landing: "https://evil.example/", utm: "x" }), { referrer: "", landing: "", utm: {} });
  assert.deepEqual(cleanSource(null), { referrer: "", landing: "", utm: {} });
});

test("private numbers in the free-text boxes are caught", () => {
  const q = cleanQuote({ ...good, notes: "my card is 4111 1111 1111 1111" });
  assert.ok(!("error" in q) && hasPrivateInfo(quoteFreeText(q)));
  const ok = cleanQuote({ ...good, partNumber: "758204-5007" });
  assert.ok(!("error" in ok) && !hasPrivateInfo(quoteFreeText(ok)));
});

test("the owner's email shows the details and the source, on a one-line subject", () => {
  const q = cleanQuote({ ...good, engine: "X15\nBcc: x@y.z" });
  assert.ok(!("error" in q));
  const mail = quoteEmail(q, "Dec 21, 2026, 9:00 AM");
  assert.doesNotMatch(mail.subject, /[\r\n]/);
  assert.match(mail.subject, /^🟡 Warm turbo quote: X15 Bcc/);
  const hot = cleanQuote(good);
  assert.ok(!("error" in hot));
  assert.match(quoteEmail(hot, "now").subject, /^🔥 Hot turbo quote: Cummins X15, 2019, AZ/);
  assert.match(quoteEmail(hot, "now").text, /Turbo bad or truck down\? Yes, the turbo.s bad/);
  assert.match(mail.subject, /Facebook group, link tag: fb/);
  assert.match(mail.text, /Phone: \(480\) 555-0100/);
  assert.match(mail.text, /First Truckling page: \/guides\/hotshot-trucking/);
  assert.equal(sourceSummary({ found: "", source: { referrer: "https://www.youtube.com/", landing: "/", utm: {} } }), "came from youtube.com");
  assert.equal(sourceSummary({ found: "", source: { referrer: "", landing: "/", utm: {} } }), "source unknown");
});

test("requests are ranked Hot, Warm or Cold by the owner's rules", () => {
  const tier = (over: Record<string, unknown>) => {
    const q = cleanQuote({ ...good, ...over });
    assert.ok(!("error" in q), JSON.stringify(over));
    return quoteTier(q);
  };
  assert.equal(tier({}), "hot"); // engine and year, truck down
  assert.equal(tier({ engine: "Cummins X15", partNumber: "758204-5007" }), "hot"); // part number, truck down
  assert.equal(tier({ engine: "Cummins X15" }), "warm"); // no year, no part number
  assert.equal(tier({ urgency: "unsure" }), "warm");
  assert.equal(tier({ urgency: "pricing" }), "warm");
  assert.equal(tier({ engine: "idk" }), "cold");
  assert.equal(tier({ engine: "??" }), "cold");
  assert.equal(tier({ engine: "idk", partNumber: "758204-5007" }), "hot");
  assert.equal(tier({ notes: "cheap turbos at www.spam.example" }), "cold");
});

test("forms sent faster than a person can type are caught", () => {
  assert.equal(fillSpeed({ t: 45_000 }), "ok");
  assert.equal(fillSpeed({ t: 3000 }), "ok");
  assert.equal(fillSpeed({ t: 800 }), "fast");
  assert.equal(fillSpeed({}), "bot");
  assert.equal(fillSpeed({ t: "45000" }), "bot");
});
