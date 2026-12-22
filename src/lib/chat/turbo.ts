// Written turbo answers, matched on common wordings. No AI. Every fact is on our turbo pages (content/turbo.ts,
// the turbo warning signs guide and /turbo-health). Strict on purpose: an unclear question gets page links instead.
import { page, starters, type Link } from "./knowledge.ts";

type Answer = { answer: string; links: Link[] };

const health: Link = { label: "Turbo Health", url: "/turbo-health" };
const quote: Link = { label: "Ask for a turbo quote", url: "/turbo-health#quote" };
const guide = (): Link => ({ label: page("turbo-warning-signs")!.title, url: page("turbo-warning-signs")!.url });
const reply = (answer: string, ...links: Link[]): Answer => ({ answer, links: links.length ? links : [guide(), health] });

const PARK = "If the turbo is noisy or you think it's damaged, stop running the engine and call a mechanic.";

const GOING_BAD = starters.find((s) => s.question === "Is my turbo going bad?")!.answer;

export function turboReply(question: string): Answer | null {
  const q = question.toLowerCase().replace(/[’']/g, "").replace(/\s+/g, " ").trim();
  if (!q || q.length > 160) return null; // long stories get links, not a canned answer
  if (/\b(delete|deleted|deleting|straight ?pipe|defeat)\b/.test(q)) return null; // never help with emissions removal

  const turbo = /\bturbo(s|charger|chargers)?\b/.test(q);
  const rig = turbo || /\b(truck|engine|diesel|motor|cummins|power ?stroke|duramax|under (a )?load|uphill|hills?|accelerat\w*)\b/.test(q);
  const said = q.replace(/[^a-z0-9 ]/g, "").split(" ").filter((w) => !/^(my|its|it|is|im|the|a|got|have|has|been|and|now)$/.test(w)).length;
  const bare = said <= 2; // nothing but the symptom, like "losing boost"

  const code =
    /\b[pu][0-9][0-9a-f]{3}\b/.test(q) || /\b(spn|fmi) ?\d+/.test(q) || /\bfault code\b/.test(q) ||
    (/\bcode ?#? ?\d{3,5}\b/.test(q) && rig && !/\b(zip|area|scac|promo|naics)\b/.test(q));
  if (code)
    return reply("I don't have a checked answer for that code, and I won't guess what it means. Have a mechanic read it. If you think it could be the turbo, Turbo Health shows the signs and what to check first.", health);

  if (/\bactuator\b/.test(q) && !/\b(door|blend|hvac|ac|heater|mirror|seat|trailer|lock)\b/.test(q))
    return reply("I don't have a checked page on turbo actuators yet, so I can't say yours is bad. Other parts can cause the same symptoms, so have a mechanic confirm it before you buy anything.", health, quote);

  if (/\blimp(ing)?( home)? mode\b/.test(q))
    return reply("I don't have a checked page on limp mode, and it can't be diagnosed from here. Have a mechanic read the codes. If you've also lost power, check the air filter, intake hoses, fuel system and a blocked exhaust or DPF before blaming the turbo.", health);

  if (/\bexhaust brake\b/.test(q) && /\b(not|wont|doesnt|isnt|stopped|quit|broke\w*|bad|fail\w*|weak|problem|issue)\b/.test(q))
    return reply("I don't have a checked page on exhaust brake problems, so I won't guess. Have a mechanic look at it. If you're also noticing lost power, a new noise or more smoke, Turbo Health shows what to check.", health);

  if (turbo && /\b(rebuil[dt]\w*|reman\w*|new or|replace or)\b/.test(q))
    return reply("First, be sure it's the turbo. Then you've got three choices: rebuild yours, buy a remanufactured one, or buy new. Ask any seller whose parts they use, how it was tested, and what the warranty is.", health, quote);

  if (turbo && !/\b(sticker|decal|licen[sc]e|permit|tax|form)\b/.test(q) && /\b(sell|selling|sale|buy|buying|order|quote|price[ds]?|pricing|cost[s]?|how much|where (can|do) i get|need (a |an )?(new |another |replacement )?turbo)\b/.test(q))
    return reply("Truckling is a free guide, and its founder also owns Melange Turbo, a turbo business. You can ask for a quote on the Turbo Health page. Prices come by quote only, and we don't take payment on this site.", quote);

  if (/\b(whistl\w*|whin(e|es|ing)|screech\w*|scrap(e|es|ing))\b/.test(q) && (rig || said === 1))
    return reply(`A new whistle or whine is often just air or exhaust escaping through a bad joint. Check the pipe joints and brackets, the intercooler and the exhaust manifold gasket. A scrape is more worrying. ${PARK}`);

  if (/\bsmok(e|es|ing|y)\b/.test(q) && !/\b(detector|cigar\w*|no smoking|quit)\b/.test(q) && (rig || /\b(black|blue|white) smok/.test(q)))
    return reply("More smoke than usual can be the turbo letting oil past its seals, but check the cheaper causes first: a dirty air filter or blocked intake, fuel injectors or pump out of adjustment, or burnt valves or pistons.");

  if (/\b(los(t|e|es|ing)|low|no|not building|wont build) (its |the |any )?(power|boost|pull)\b|\bboost (is )?(low|gone|dropping)\b/.test(q) && !/\b(trailer|lights?|battery|outlet|electric\w*|steering|attorney)\b/.test(q) && (rig || bare))
    return reply("Lost power or boost can be the turbo, but check these first: a dirty air filter, leaking or loose intake hoses and gaskets, the fuel system, and a blocked exhaust or DPF.");

  if (turbo && /\b(oil|leak\w*)\b/.test(q))
    return reply("Oil around the turbo doesn't prove the turbo is bad. Check for a blocked oil drain line, a clogged crankcase breather and the wrong oil for your engine. A new turbo won't fix those.");

  if (turbo && /\b(hot|overheat\w*|egts?)\b/.test(q))
    return reply("Running hot or burning extra fuel can point to the turbo, but so can other things: a blocked air filter or intake, air leaks between the turbo and the engine, or a blocked exhaust.");

  if (turbo && /\b(going (bad|out)|gone bad|bad|fail\w*|blown|blew|dying|shot|broke\w*|wrong with|problems?|is it (the|my))\b/.test(q)) return reply(GOING_BAD);

  return null;
}
