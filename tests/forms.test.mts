import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanEmail, isBot } from "../src/lib/forms.ts";

test("emails are checked and tidied", () => {
  assert.equal(cleanEmail(" Pat@Example.com "), "pat@example.com");
  for (const bad of ["", "pat", "pat@x", "a b@c.com", 5, null, "a".repeat(250) + "@x.com"]) assert.equal(cleanEmail(bad), null);
});

test("bots are spotted by the hidden field", () => {
  assert.equal(isBot({ website: "spam.example" }), true);
  assert.equal(isBot({ website: "" }), false);
  assert.equal(isBot({}), false);
});
