import { test } from "node:test";
import assert from "node:assert/strict";
import { fixedReply, searchReply } from "../src/lib/chat/logic.ts";

test("common turbo wordings get the right written answer", () => {
  const cases: [string, RegExp][] = [
    ["my turbo is whistling", /whistle/], ["whistling", /whistle/], ["my truck whines under load", /whistle/],
    ["black smoke", /smoke/], ["cummins blowing smoke", /smoke/], ["losing boost", /boost/], ["my truck lost power on hills", /power/],
    ["turbo going bad", /It might be/], ["Is my turbo going bad?", /It might be/], ["how do i know if my turbo is bad", /It might be/],
    ["P003A code", /won't guess/], ["code 2262 on my cummins", /won't guess/], ["bad actuator", /actuator/], ["truck in limp mode", /limp mode/],
    ["exhaust brake not working", /exhaust brake/], ["do you sell turbos?", /Melange Turbo/], ["how much is a turbo for a 6.7", /quote only/],
    ["should i rebuild or buy a new turbo", /three choices/], ["oil leaking from my turbo", /drain line/], ["turbo running hot", /Running hot/],
  ];
  for (const [q, want] of cases) assert.match(fixedReply(q)?.answer ?? "(no written answer)", want, q);
});

test("unclear or unrelated questions don't get a turbo answer", () => {
  for (const q of [
    "turbo", "turbo delete", "how do i delete my dpf for more boost", "what is my zip code 85001", "area code 602", "blend door actuator",
    "no power to my trailer lights", "can i quit smoking before my dot physical", "power of attorney for motus", "lost my pin",
    "my dog wont eat", "best pizza in Phoenix", "how much is ucr", "who is rocco", "exhaust brake", "a broker didnt pay me", "no boost in pay", "do i need a turbo sticker for ifta", "my dispatcher is whining",
  ]) assert.equal(fixedReply(q), null, q);
  assert.equal(searchReply("best pizza in Phoenix").kind, "none");
});
