import { test } from "node:test";
import assert from "node:assert/strict";
import { LINKS, linkRedirects, socialName, socialVisit } from "../src/lib/social.ts";

test("each short link lands on its page and is counted", () => {
  for (const r of linkRedirects()) {
    const link = LINKS.find((l) => "/" + l.path === r.source)!;
    assert.ok(r.destination.startsWith(("to" in link ? link.to : "/start") + "?"), r.source);
    assert.ok(socialVisit(r.destination.slice(r.destination.indexOf("?"))), r.source);
  }
  assert.equal(socialVisit("?utm_source=tiktok&utm_medium=ad"), "tiktok-ad");
});

test("anything else is ignored", () => {
  for (const s of ["", "?utm_source=tiktok", "?utm_source=facebook&utm_medium=group", "?utm_source=x&utm_medium=bio"]) assert.equal(socialVisit(s), null, s);
  for (const v of ["tiktok", "tiktok-bio-x", "", null]) assert.equal(socialName(v), null, String(v));
});
