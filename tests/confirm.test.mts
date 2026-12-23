import assert from "node:assert/strict";
import { test } from "node:test";
import { confirmEmail, isToken } from "../src/lib/confirm.ts";

test("only a full-length code counts", () => {
  assert.ok(isToken("a".repeat(64)));
  for (const bad of ["", "a".repeat(63), "g".repeat(64), 5, null]) assert.equal(isToken(bad), false);
});

test("the email names each list and carries the link", () => {
  const m = confirmEmail({ email: "a@b.co", tally: [], saves: [{ list: "subscribers", record: {} }, { list: "news", record: {} }] }, "https://x.test/confirm?t=1");
  assert.match(m.text, /deadline reminders/);
  assert.match(m.text, /new guides and trucking updates/);
  assert.match(m.text, /https:\/\/x\.test\/confirm\?t=1/);
  assert.match(m.text, /Ignore this email/);
});
