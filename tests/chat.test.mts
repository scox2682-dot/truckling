import { test } from "node:test";
import assert from "node:assert/strict";
import { checkAnswer, cleanForLog, fixedReply, hasPrivateInfo, isHard, search, searchReply } from "../src/lib/chat/logic.ts";
import { page, pages, starters } from "../src/lib/chat/knowledge.ts";

test("private details are caught, normal questions aren't", () => {
  for (const s of ["my ssn is 123-45-6789", "123 45 6789", "social security 123456789", "my PIN is AB12CD34", "usdot pin: 12345678", "password: truck99", "4111 1111 1111 1111"])
    assert.equal(hasPrivateInfo(s), true, s);
  for (const s of ["do I need a USDOT PIN?", "When is USDOT 1234567 due?", "call 1-800-832-5660?", "they asked for my password", "MC 123456 insurance $750,000", "is my PIN needed for motus in 2026"])
    assert.equal(hasPrivateInfo(s), false, s);
});

test("the log drops emails, links and long numbers", () => {
  const out = cleanForLog("I'm at joe@truck.com, 602-555-0123, USDOT 1234567, see https://bad.example/x — is form 2290 due?");
  assert.doesNotMatch(out, /joe|0123|1234567|bad\.example/);
  assert.match(out, /2290/);
});

test("questions land on the right page", () => {
  const cases: [string, string][] = [
    ["when is my mcs150 due", "mcs-150"], ["what does a process agent do", "boc-3"], ["how much is ucr for 4 trucks", "ucr-explained"],
    ["I got a weird email from fmcsa is it real", "fmcsa-scam-emails"], ["fuel tax due dates", "ifta-for-first-timers"], ["heavy vehicle use tax", "form-2290"],
    ["how much liability insurance do i need", "insurance-filings"], ["how long does mc authority take", "operating-authority"],
    ["my turbo is whistling", "turbo-warning-signs"], ["clearinghouse query", "tracker"], ["do I need a dot number for my pickup", "do-i-need-a-usdot-number"],
    ["what do the letters after my number mean", "usdot-number-suffixes"], ["motus wont let me claim my number", "motus-stuck"],
    ["I paid and motus is just loading", "motus-stuck"], ["my ID check is stuck in manual review", "motus-stuck"], ["we missed our new entrant safety audit and got shut down", "motus-stuck"], ["how do I sign in to motus", "motus-step-by-step"],
    ["who is rocco", "rocco"], ["why is everyone calling me", "dot-number-calls"], ["how do I stop all these calls after getting my dot number", "dot-number-calls"], ["fmcsa called me is it real", "dot-number-calls"],
    ["how do I get set up with brokers", "set-up-with-brokers"], ["why wont brokers work with new authority", "which-brokers"], ["a broker didnt pay me", "set-up-with-brokers"], ["what is factoring", "set-up-with-brokers"], ["which brokers work with new authority", "which-brokers"], ["what brokers will take me", "which-brokers"], ["is this broker's authority active", "lookup"],
  ];
  for (const [q, id] of cases) assert.equal(search(q)[0]?.page.id, id, q);
});

test("off-topic questions get an honest no", () => {
  for (const q of ["best pizza in Phoenix", "write me a poem", "who won the super bowl", "my dog wont eat", "I can't find good pizza"]) assert.equal(searchReply(q).kind, "none", q);
});

test("starter questions have set answers and real pages", () => {
  for (const s of starters) {
    assert.equal(fixedReply(s.question)?.answer, s.answer);
    for (const id of s.pages) assert.ok(page(id), id);
  }
});

test("a USDOT number gets its own MCS-150 month", () => {
  assert.match(fixedReply("When is the MCS-150 due for USDOT 1234567?")!.answer, /end of July in even/);
  assert.match(fixedReply("biennial update 1234530")!.answer, /end of October in odd/);
});

test("AI answers with invented numbers, links or promises are thrown out", () => {
  const given = [page("ucr")!];
  const reply = (answer: string, ids = ["ucr"], covered = true) => checkAnswer(JSON.stringify({ covered, answer, pages: ids }), given, "ucr for 4 trucks?");
  assert.equal(reply("For 4 trucks, the 2027 fee is $167.")?.kind, "answer");
  assert.equal(reply("Over 1,000 trucks? The fee is $54,165.")?.kind, "answer");
  assert.equal(reply("The fee is $199 for you."), null);
  assert.equal(reply("See https://evil.example for UCR."), null);
  assert.equal(reply("Pay it and you are compliant."), null);
  assert.equal(reply("UCR is a yearly registration.", ["made-up"]), null);
  assert.equal(reply("UCR is a yearly registration.", ["ucr"], false), null);
  assert.equal(checkAnswer("sorry, no JSON", given, "q"), null);
});

test("harder questions are spotted", () => {
  assert.equal(isHard("What is a BOC-3?"), false);
  assert.equal(isHard("What's the difference between a USDOT number and an MC number?"), true);
});

test("every page the chat links to is unique", () => {
  assert.equal(new Set(pages.map((p) => p.id)).size, pages.length);
});
