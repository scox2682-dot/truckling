import "server-only";
import { quoteEmail, quoteTier, type Quote, type Tier } from "@/lib/quote";
import { site } from "@/lib/site";
import { redis, redisConfig, saveRecord } from "@/lib/storage";

// Newest first. Only the owner's private page and `npm run stats` read these.
const LIST = "truckling:quotes";
const SEEN = "truckling:quotes:seen";

export type SavedQuote = Quote & { at: string; tier: Tier };

const RANK: Record<Tier, number> = { hot: 0, warm: 1, cold: 2 };

export async function saveQuote(q: Quote): Promise<SavedQuote> {
  const saved = { ...q, at: new Date().toISOString(), tier: quoteTier(q) };
  await saveRecord("quotes", saved);
  return saved;
}

export async function readQuotes() {
  const [list, seen] = await Promise.all([redis(["LRANGE", LIST, 0, 199]), redis(["GET", SEEN])]);
  const quotes = ((list.result ?? []) as string[]).map((m) => JSON.parse(m) as SavedQuote);
  const last = (seen.result as string | null) ?? "";
  const newest = quotes[0]?.at ?? "";
  // Hot first, then Warm, then Cold; newest first within each.
  quotes.sort((a, b) => RANK[a.tier ?? "warm"] - RANK[b.tier ?? "warm"] || b.at.localeCompare(a.at));
  const total = Number((await redis(["LLEN", LIST])).result ?? 0);
  return { quotes, last, total, newest, fresh: quotes.filter((q) => q.at > last).length };
}

export async function markQuotesSeen(newest: string) {
  if (redisConfig()) await redis(["SET", SEEN, newest]);
}

/** Who gets the email: QUOTE_EMAIL if it's set, otherwise the owner's address. */
const sendTo = () => (process.env.QUOTE_EMAIL || process.env.ADMIN_EMAIL || "").trim();
export const quoteMailReady = () => Boolean(process.env.RESEND_API_KEY && sendTo());

const when = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Phoenix" });

/** Emails the owner the request right away through Resend. Reply goes to the trucker, if they left an email. */
export async function emailQuote(q: SavedQuote, to = sendTo()) {
  if (!quoteMailReady()) throw new Error("Quote email is not set up");
  const mail = quoteEmail(q, when.format(new Date(q.at)));
  const res = await fetch(`${process.env.RESEND_BASE_URL ?? "https://api.resend.com"}/emails`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json", "Idempotency-Key": `quote-${q.at}` },
    body: JSON.stringify({
      from: `${site.name} quotes <quotes@${site.domain}>`,
      to,
      ...(q.email ? { reply_to: q.email } : {}),
      ...mail,
      // A quote needs the owner to act, so it is flagged as important. Only a broken-form warning is flagged the same way.
      headers: { Importance: "high", "X-Priority": "1" },
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Email error ${res.status}`);
}

/** A plain note to the owner, for problems with the site itself. */
export async function emailOwner(subject: string, text: string) {
  if (!quoteMailReady()) throw new Error("Owner email is not set up");
  const res = await fetch(`${process.env.RESEND_BASE_URL ?? "https://api.resend.com"}/emails`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: `${site.name} site check <quotes@${site.domain}>`, to: sendTo(), subject, text, headers: { Importance: "high", "X-Priority": "1" } }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Email error ${res.status}`);
}
