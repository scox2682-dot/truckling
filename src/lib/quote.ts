// Turbo quote requests: what the form may send, and the email the owner gets. Pure functions, unit-tested in tests/quote.test.mts.
import { cleanEmail } from "./forms.ts";

/** "Is the turbo bad or the truck down?" The answer is what mostly decides how urgent a request is. */
export const URGENCY = {
  down: "Yes, the turbo's bad or the truck is down",
  unsure: "Not sure it's the turbo yet",
  pricing: "Just comparing prices",
} as const;
export type Urgency = keyof typeof URGENCY;

export const FOUND = ["Facebook group", "YouTube", "Google search", "A friend or another driver", "Other"] as const;

export const STATES = (
  "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY"
).split(" ");

export const MAX_TEXT = 1000;
export const MAX_QUANTITY = 50;

/** Where the visitor came from, as the browser saw it on their first Truckling page this visit. */
export type QuoteSource = {
  referrer: string;
  landing: string;
  utm: Partial<Record<(typeof UTM)[number], string>>;
};
export const UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

export type Quote = {
  name: string;
  phone: string;
  email: string;
  engine: string;
  partNumber: string;
  problem: string;
  quantity: number;
  urgency: Urgency;
  state: string;
  zip: string;
  notes: string;
  found: string;
  source: QuoteSource;
};

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "");
const longText = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** Keeps only a web address's site and path: the part after "?" can hold private codes. */
export function bareUrl(v: unknown): string {
  if (typeof v !== "string" || !v) return "";
  try {
    const u = new URL(v);
    if (u.protocol !== "https:" && u.protocol !== "http:") return "";
    return (u.origin + u.pathname).slice(0, 200);
  } catch {
    return "";
  }
}

export function cleanSource(v: unknown): QuoteSource {
  const s = v && typeof v === "object" ? (v as Record<string, unknown>) : {};
  const landing = typeof s.landing === "string" && s.landing.startsWith("/") ? s.landing.split(/[?#]/)[0].slice(0, 200) : "";
  const raw = s.utm && typeof s.utm === "object" ? (s.utm as Record<string, unknown>) : {};
  const utm: QuoteSource["utm"] = {};
  for (const k of UTM) {
    const val = text(raw[k], 100);
    if (val) utm[k] = val;
  }
  return { referrer: bareUrl(s.referrer), landing, utm };
}

/** People need a few seconds to fill in the form; bots send it at once. */
export const MIN_FILL_MS = 3000;

/**
 * How long the form was open before it was sent. "bot" = no timing at all (something posted straight to us),
 * "fast" = quicker than a person can type. A person who somehow trips "fast" just gets asked to send again.
 */
export function fillSpeed(body: Record<string, unknown>): "ok" | "fast" | "bot" {
  const ms = body.t;
  if (typeof ms !== "number" || !Number.isFinite(ms)) return "bot";
  return ms < MIN_FILL_MS ? "fast" : "ok";
}

/** Tidies a quote request, or says what to fix. */
export function cleanQuote(body: Record<string, unknown>): Quote | { error: string } {
  const name = text(body.name, 100);
  if (name.length < 2) return { error: "Please add your name." };

  const phone = text(body.phone, 30);
  if (phone && !/^[\d\s()+.-]+$/.test(phone)) return { error: "That phone number doesn't look right. Fix it, or leave it blank." };
  if (phone && phone.replace(/\D/g, "").length < 10) return { error: "Please include the area code with your phone number." };
  const typedEmail = typeof body.email === "string" && body.email.trim() !== "";
  const email = cleanEmail(body.email);
  if (typedEmail && !email) return { error: "That email doesn't look right. Fix it, or leave it blank." };
  if (!phone && !email) return { error: "Please add a phone number or an email, so we can get back to you." };

  const engine = text(body.engine, 120);
  if (engine.length < 2) return { error: "Please tell us the engine make, model and year." };
  const problem = longText(body.problem);
  if (problem.length < 2) return { error: "Please tell us what's going wrong." };
  const notes = longText(body.notes);
  if (problem.length > MAX_TEXT || notes.length > MAX_TEXT) return { error: `Please keep each box under ${MAX_TEXT} characters.` };

  const quantity = body.quantity === undefined || body.quantity === "" ? 1 : Number(body.quantity);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) return { error: `How many? Pick a number from 1 to ${MAX_QUANTITY}.` };

  const urgency = typeof body.urgency === "string" && Object.hasOwn(URGENCY, body.urgency) ? (body.urgency as Urgency) : null;
  if (!urgency) return { error: "Please say whether the turbo is bad or the truck is down." };

  const state = text(body.state, 2).toUpperCase();
  if (!STATES.includes(state)) return { error: "Please pick the state it ships to." };
  const zip = text(body.zip, 10);
  if (!/^\d{5}(-\d{4})?$/.test(zip)) return { error: "Please add a 5-digit ZIP code." };

  return {
    name,
    phone,
    email: email ?? "",
    engine,
    partNumber: text(body.partNumber, 60),
    problem,
    quantity,
    urgency,
    state,
    zip,
    notes,
    found: FOUND.find((f) => f === body.found) ?? "",
    source: cleanSource(body.source),
  };
}

// Hot, Warm or Cold: for the owner only, never shown to the trucker. the owner's rules (2026-12-21):
// Hot = part number, or engine and year, AND the turbo is bad or the truck is down.
// Cold = no real engine details, or it looks like spam. Everything else is Warm.
export type Tier = "hot" | "warm" | "cold";
export const TIER_LABEL: Record<Tier, string> = { hot: "🔥 Hot", warm: "🟡 Warm", cold: "⚪ Cold" };
const NO_ENGINE = /^(?:idk|i don'?t know|unknown|not sure|no idea|n\/?a|none|\?+|-+)$/i;

export function quoteTier(q: Pick<Quote, "engine" | "partNumber" | "problem" | "notes" | "urgency">): Tier {
  const looksLikeSpam = /https?:\/\/|www\./i.test(`${q.problem} ${q.notes} ${q.engine}`);
  const engineKnown = /[a-z]/i.test(q.engine) && q.engine.trim().length >= 3 && !NO_ENGINE.test(q.engine.trim());
  if (looksLikeSpam || (!engineKnown && !q.partNumber)) return "cold";
  const hasYear = /\b(?:19[89]\d|20\d\d)\b/.test(q.engine);
  if (q.urgency === "down" && (q.partNumber || (engineKnown && hasYear))) return "hot";
  return "warm";
}

/** The free-text boxes, for the check that refuses Social Security, card numbers and passwords. */
export const quoteFreeText = (q: Quote) => [q.name, q.engine, q.partNumber, q.problem, q.notes].join("\n");

/** One line on where the request came from, for the email subject and the owner page. */
export function sourceSummary(q: Pick<Quote, "found" | "source">): string {
  const { referrer, utm } = q.source;
  const parts: string[] = [];
  if (q.found) parts.push(q.found);
  if (utm.utm_source) parts.push(`link tag: ${utm.utm_source}`);
  else if (referrer) parts.push(`came from ${new URL(referrer).hostname.replace(/^www\./, "")}`);
  return parts.join(", ") || "source unknown";
}

const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").slice(0, 150);

/** The email the owner gets for each request. Plain text, so nothing a visitor types can change how it looks. */
export function quoteEmail(q: Quote, when: string): { subject: string; text: string } {
  const tier = quoteTier(q);
  const utm = Object.entries(q.source.utm).map(([k, v]) => `${k}=${v}`).join(", ");
  const lines = [
    `New turbo quote request from trucklinghq.com. Rank: ${TIER_LABEL[tier]}`,
    "",
    `Name: ${q.name}`,
    `Phone: ${q.phone || "(none)"}`,
    `Email: ${q.email || "(none)"}`,
    "",
    `Engine: ${q.engine}`,
    `Turbo part number: ${q.partNumber || "(not given)"}`,
    `How many: ${q.quantity}`,
    `Turbo bad or truck down? ${URGENCY[q.urgency]}`,
    `Ships to: ${q.state} ${q.zip}`,
    "",
    "What's going wrong:",
    q.problem,
    "",
    ...(q.notes ? ["Notes:", q.notes, ""] : []),
    "Where they came from",
    `How they say they found us: ${q.found || "(didn't say)"}`,
    `Site they clicked in from: ${q.source.referrer || "(none: typed it in, or the app hid it)"}`,
    `First Truckling page: ${q.source.landing || "(unknown)"}`,
    `Link tags: ${utm || "(none)"}`,
    "",
    `Sent ${when} (Arizona time). ${q.email ? "Press Reply to answer them by email." : "No email given: call or text them."}`,
  ];
  return { subject: oneLine(`${TIER_LABEL[tier]} turbo quote: ${q.engine}, ${q.state} (${sourceSummary(q)})`), text: lines.join("\n") };
}
