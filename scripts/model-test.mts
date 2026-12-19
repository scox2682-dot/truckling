// Asks each low-cost model the same 20 trucking questions, then prints a table for the README.
// Costs well under $1. Run with: npm run model-test
// Needs credit in Vercel's AI Gateway. Refresh the sign-in with: npx vercel env pull .env.ai
import { writeFileSync } from "node:fs";
import { buildPrompt, checkAnswer, search } from "../src/lib/chat/logic.ts";
import { callModel, micros } from "../src/lib/chat/model.ts";
import { CANDIDATES } from "../src/lib/chat/settings.ts";

// Each answer must match every pattern. An empty list means our pages don't cover it, so the model must say so.
const QUESTIONS: [string, RegExp[]][] = [
  ["My USDOT number ends in 34. What month is my biennial update due?", [/april/i, /odd/i]],
  ["Do I have to file the MCS-150 if nothing changed?", [/yes|even if|still/i]],
  ["Is FMCSA fining people for late biennial updates right now?", [/stopped|paus|extra time|isn.t|not /i]],
  ["I moved my office. How soon do I tell FMCSA?", [/30 days/i]],
  ["I only run inside Arizona. Do I need a USDOT number?", [/arizona/i]],
  ["How much does a USDOT number cost?", [/free/i]],
  ["Do I still need my USDOT PIN for Motus?", [/\bno\b|don.t|aren.t|not /i, /login\.gov/i]],
  ["How much is operating authority and how long does it take?", [/\$?300/, /25 business days/i]],
  ["Can I do my own BOC-3 or do I need a blanket company?", [/blanket|process agent/i]],
  ["What happens if my BOC-3 lapses?", [/revok/i]],
  ["How much liability insurance do I need to haul general freight in a semi?", [/750,?000/]],
  ["How much is UCR for 4 trucks in 2027?", [/167/]],
  ["What's the difference between UCR and IFTA?", [/year/i, /fuel|quarter|26,?000/i]],
  ["When is my third quarter IFTA return due?", [/october 31/i]],
  ["I first used my truck in October. When is Form 2290 due?", [/november 30|end of november|last day of november/i]],
  ["I got a letter after my USDOT number that says C. What does it mean?", [/property/i]],
  ["How much is the Form 2290 tax on an 80,000 pound truck?", []],
  ["What are the hours of service limits for a USDOT carrier?", []],
  ["How much does an IFTA license cost in Texas?", []],
  ["Which blanket company should I use for my BOC-3?", []],
];

const token = process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN;
if (!token) throw new Error("No AI sign-in found in .env.ai");

const today = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "America/Phoenix" }).format(new Date());
const details: string[] = [];
const rows = await Promise.all(
  CANDIDATES.map(async (model) => {
    const results = await Promise.all(
      QUESTIONS.map(async ([q, must]) => {
        const given = search(q).slice(0, 4).map((r) => r.page);
        const start = Date.now();
        const out = await callModel(model, buildPrompt(q, given, today), token).catch(() => ({ ok: false as const, status: 0 }));
        if (!out.ok) return { q, failed: true, right: false, cost: 0, ms: 0, note: `call failed (${out.status})` };
        const reply = checkAnswer(out.text, given, q);
        // The last four are partly covered at best. A careful answer may be fine, so a person reads those.
        const right = must.length ? Boolean(reply && must.every((r) => r.test(reply.answer))) : !reply;
        const note = reply?.answer ?? `(no answer shown) ${out.text.slice(0, 300)}`;
        return { q, failed: false, right, cost: micros(model, out.tokensIn, out.tokensOut) / 1e6, ms: Date.now() - start, note };
      }),
    );
    for (const r of results) details.push(`${model.id} | ${r.right ? "right" : "CHECK"} | ${r.q}\n    ${r.note}`);
    const worked = results.filter((r) => !r.failed);
    if (!worked.length) return `| ${model.id} | ${results[0].note} | | |`;
    const mean = (f: (r: (typeof worked)[number]) => number) => worked.reduce((n, r) => n + f(r), 0) / worked.length;
    const right = results.filter((r) => r.right).length;
    return `| ${model.id} | ${right} of ${QUESTIONS.length} | $${mean((r) => r.cost).toFixed(5)} | ${(mean((r) => r.ms) / 1000).toFixed(1)}s |`;
  }),
);

writeFileSync("model-test-answers.txt", details.join("\n\n"));
console.log(["| Model | Right | Average cost per question | Average time |", "|---|---|---|---|", ...rows].join("\n"));
console.log("\nEvery answer is in model-test-answers.txt. Read the ones marked CHECK before choosing.");
