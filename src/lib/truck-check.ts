// "Will my truck work?": which federal rules likely apply, from the weights on the stickers.
// Rules checked December 28, 2026 (see docs/verification-log.md). It never says what a truck can safely tow.

export type YesNo = "yes" | "no" | "unsure";
export type Haul = "pay" | "own" | "unsure";

export type TruckInput = {
  truck: string;
  trailer: string;
  noTrailer: boolean;
  cross: YesNo;
  haul: Haul;
  hazmat: YesNo;
  truckLoaded: string;
  trailerLoaded: string;
  gcwr: string;
  threeAxles: boolean;
};

export const EMPTY: TruckInput = {
  truck: "", trailer: "", noTrailer: false, cross: "unsure", haul: "unsure", hazmat: "unsure",
  truckLoaded: "", trailerLoaded: "", gcwr: "", threeAxles: false,
};

export type Item = { name: string; answer: "Likely yes" | "Likely no" | "Depends" | "Check"; why: string; url: string };
export type Result =
  | { kind: "empty" }
  | { kind: "error"; message: string }
  | { kind: "answer"; total: number; headline: string; notes: string[]; items: Item[]; oneState: boolean };

const pounds = (n: number) => n.toLocaleString("en-US");

/** A typed weight: null when blank, NaN when it can't be a real weight. */
function weight(text: string, least: number, most: number) {
  const clean = text.replace(/[,\s]|lbs?\.?|pounds/gi, "");
  if (!clean) return null;
  const n = Number(clean);
  return /^\d+$/.test(clean) && n >= least && n <= most ? n : NaN;
}

type Facts = { cross: boolean; pay: boolean; hazmat: boolean };
type Rule = { name: string; url: string; applies: (f: Facts) => boolean; why: (f: Facts, yes: boolean) => string; check?: (f: Facts) => string | null };

const WHEN: Record<keyof Facts, string> = {
  cross: "you cross state lines",
  pay: "you haul for pay",
  hazmat: "you need hazmat placards",
};

/** Answers a rule for every way the "Not sure" questions could go, and never guesses between them. */
function answer(rule: Rule, unsure: (keyof Facts)[], known: Facts): Item {
  let worlds: Facts[] = [known];
  for (const key of unsure) worlds = worlds.flatMap((w) => [{ ...w, [key]: true }, { ...w, [key]: false }]);
  const base = { name: rule.name, url: rule.url };
  const note = worlds.map((w) => rule.check?.(w)).find(Boolean);
  const yes = worlds.filter(rule.applies);
  if (note && worlds.every((w) => rule.check?.(w))) return { ...base, answer: "Check", why: note };
  if (yes.length === worlds.length) return { ...base, answer: "Likely yes", why: rule.why(yes[0], true) };
  if (!yes.length) return { ...base, answer: "Likely no", why: rule.why(worlds[0], false) };
  // Name only the unsure answers that every "yes" depends on.
  const needs = unsure.filter((key) => yes.every((w) => w[key]));
  const when = needs.length ? needs.map((key) => WHEN[key]).join(" and ") : unsure.map((key) => WHEN[key]).join(" or ");
  return { ...base, answer: "Depends", why: `Likely yes if ${when}. If not, likely no.` };
}

export function checkTruck(input: TruckInput): Result {
  const truck = weight(input.truck, 3000, 80000);
  const trailer = input.noTrailer ? 0 : weight(input.trailer, 500, 80000);
  const extras = [
    weight(input.truckLoaded, 1000, 100000),
    input.noTrailer ? null : weight(input.trailerLoaded, 200, 100000),
    weight(input.gcwr, 3000, 100000),
  ];
  if ([truck, trailer, ...extras].some((n) => Number.isNaN(n))) {
    return { kind: "error", message: "That doesn't look like a truck weight. Type the pounds off the sticker, like 12000." };
  }
  if (truck === null || trailer === null) return { kind: "empty" };

  const [truckLoaded, trailerLoaded, gcwr] = extras;
  const t = Math.max(truck, truckLoaded ?? 0);
  const r = Math.max(trailer, trailerLoaded ?? 0);
  const total = Math.max(t + r, gcwr ?? 0);
  const cdl = total >= 26001 && r > 10000 ? "A" : t >= 26001 ? "B" : null;

  const setup = `Your setup: ${pounds(total)} pounds.`;
  const notes: string[] = [];
  let headline: string;
  if (input.hazmat === "yes") {
    headline = cdl
      ? `${setup} You likely need a Class ${cdl} CDL with a hazmat endorsement.`
      : "Placarded hazmat takes a CDL with a hazmat endorsement at any weight.";
  } else {
    headline = cdl
      ? `${setup} You likely need a Class ${cdl} CDL.`
      : `${setup} You likely don't need a CDL, as long as you never load past your ratings.`;
    if (input.hazmat === "unsure") notes.push("Anything that needs hazmat placards takes a CDL with a hazmat endorsement, at any weight.");
  }
  if (!cdl && input.hazmat !== "yes") {
    if (total >= 24001 && total <= 26000) notes.push("You're close to the line. Weigh it loaded. If the real weight goes over, the answer changes.");
    if (total >= 26001 && !input.noTrailer) notes.push("Your trailer isn't over 10,000 pounds, so no Class A. If it ever weighs more than that loaded, you need one.");
  }

  if (input.cross === "no") return { kind: "answer", total, headline, notes, items: [], oneState: true };

  const heavy = total >= 10001;
  const over = "10,001 pounds or more, or placarded hazmat, across state lines.";
  const small = truck < 10001 && trailer < 10001;
  const safety = (name: string, url: string, extra = ""): Rule => ({
    name,
    url,
    applies: (f) => f.cross && (heavy || f.hazmat),
    why: (_, yes) => (yes ? over + extra : "Under 10,001 pounds."),
  });
  const rules: Rule[] = [
    safety("USDOT number", "/start/do-i-need-a-usdot-number"),
    {
      name: "MC number (operating authority)",
      url: "/start/operating-authority",
      applies: (f) => f.cross && f.pay,
      why: (_, yes) => (yes
        ? "Usually needed to haul other people's freight for pay across state lines, at any weight. Some goods are exempt, and if you lease on you use that carrier's."
        : "You're hauling your own goods."),
    },
    safety("Medical card", "/guides/hotshot-trucking"),
    safety("Yearly inspection", "/guides/hotshot-trucking"),
    safety("Logs (logbook or ELD)", "/guides/hotshot-trucking", " Some short trips are excused."),
    {
      name: "UCR",
      url: "/guides/ucr-explained",
      applies: (f) => f.cross && (f.pay || heavy || f.hazmat),
      why: (f, yes) => (yes
        ? f.pay ? "For-hire carriers that cross state lines register, at any weight." : "Your own goods across state lines, at 10,001 pounds or more or with placards."
        : "Your own goods, under 10,001 pounds."),
    },
    {
      name: "IFTA fuel tax license",
      url: "/guides/ifta-for-first-timers",
      applies: (f) => f.cross && (total > 26000 || input.threeAxles),
      why: (_, yes) => (yes ? "More than one state, and over 26,000 pounds or 3 or more axles on the truck." : "26,000 pounds or less, with 2 axles on the truck."),
    },
    {
      name: "Federal insurance minimum",
      url: "/start/insurance-filings",
      applies: (f) => f.cross && f.pay,
      why: (f, yes) => {
        if (!yes) return "The federal filing is for hauling other people's freight for pay.";
        if (f.hazmat) return "Hazmat minimums are higher. Ask your insurance company.";
        return small ? "$300,000, because every vehicle is rated under 10,001 pounds." : "$750,000 for a vehicle rated 10,001 pounds or more.";
      },
      check: (f) => (f.hazmat && f.cross ? "Hazmat has its own, higher minimums." : null),
    },
  ];

  const unsure: (keyof Facts)[] = [];
  if (input.cross === "unsure") unsure.push("cross");
  if (input.haul === "unsure") unsure.push("pay");
  if (input.hazmat === "unsure") unsure.push("hazmat");
  const known: Facts = { cross: input.cross === "yes", pay: input.haul === "pay", hazmat: input.hazmat === "yes" };
  const items = rules.map((rule) => {
    const item = answer(rule, unsure, known);
    // The dollar figure depends on the freight being ordinary, so say so when hazmat isn't settled.
    if (rule.name.startsWith("Federal") && item.answer === "Likely yes" && input.hazmat === "unsure") {
      return { ...item, why: `${small ? "$300,000" : "$750,000"} for regular freight. Hazmat is higher.` };
    }
    return item;
  });
  return { kind: "answer", total, headline, notes, items, oneState: false };
}
