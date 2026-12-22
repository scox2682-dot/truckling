import { test } from "node:test";
import assert from "node:assert/strict";
import { emailTag, emailVisit } from "../src/lib/email-visit.ts";

test("a link from a monthly email is counted under its tag", () => {
  assert.equal(emailVisit("?utm_source=newsletter&utm_medium=email&utm_campaign=jan-2027"), "jan-2027");
  assert.equal(emailVisit("?usdot=1234567&utm_medium=email&utm_campaign=dec-2027"), "dec-2027");
});

test("everything else is ignored", () => {
  for (const s of ["", "?usdot=1234567", "?utm_campaign=jan-2027", "?utm_medium=group&utm_campaign=jan-2027", "?utm_medium=email&utm_campaign=1234567", "?utm_medium=email"]) assert.equal(emailVisit(s), null, s);
  for (const t of ["jan-2027x", "Jan-2027", "foo-2027", "jan-1999", "pat@example.com", "", null]) assert.equal(emailTag(t), null, String(t));
});
