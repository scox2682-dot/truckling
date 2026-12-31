// Prints tool use and signups for the last 30 days. Run with: npm run stats
// Reads the database settings from .env.stats (never committed). Refresh that file with:
//   npx vercel env pull .env.stats --environment=production
const url = process.env.KV_REST_API_URL, token = process.env.KV_REST_API_TOKEN;
if (!url || !token) throw new Error("No database settings found in .env.stats");
const redis = async (cmd) => (await (await fetch(url, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(cmd) })).json()).result;

const totals = {};
for (let i = 0; i < 30; i++) {
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Phoenix" }).format(new Date(Date.now() - i * 864e5));
  const flat = (await redis(["HGETALL", `truckling:tally:${day}`])) ?? [];
  for (let j = 0; j < flat.length; j += 2) totals[flat[j]] = (totals[flat[j]] ?? 0) + Number(flat[j + 1]);
}
console.log("Last 30 days:", totals);
console.log("Deadline reminder signups:", await redis(["HLEN", "truckling:subscribers"]));
console.log("Guides and updates subscribers:", await redis(["HLEN", "truckling:news"]));
console.log("Left a list, last 30 days: updates " + (totals.news_left ?? 0) + ", reminders " + (totals.reminders_left ?? 0));
const visits = (await redis(["HGETALL", "truckling:email-visits"])) ?? [];
console.log("Visits from each email: " + JSON.stringify(Object.fromEntries(visits.flatMap((v, i) => (i % 2 ? [] : [[v, Number(visits[i + 1])]])))));
const social = (await redis(["HGETALL", "truckling:social-visits"])) ?? [];
const ai = (await redis(["HGETALL", "truckling:ai-visits"])) ?? [];
console.log("Visits from AI apps: " + JSON.stringify(Object.fromEntries(ai.flatMap((v, i) => (i % 2 ? [] : [[v, Number(ai[i + 1])]])))));
console.log("Visits from social links: " + JSON.stringify(Object.fromEntries(social.flatMap((v, i) => (i % 2 ? [] : [[v, Number(social[i + 1])]])))));
const check = JSON.parse((await redis(["GET", "truckling:form-check"])) ?? "null");
console.log("Daily form test: " + (check ? JSON.stringify(check) : "hasn't run yet"));
console.log("Turbo list (old sign-up list):", (await redis(["HKEYS", "truckling:turbo-interest"])) ?? []);
const quotes = ((await redis(["LRANGE", "truckling:quotes", 0, 19])) ?? []).map((m) => JSON.parse(m));
console.log("Turbo quote requests, newest first (" + (await redis(["LLEN", "truckling:quotes"])) + " in all):");
for (const q of quotes) {
  const s = q.source ?? {};
  const tags = Object.entries(s.utm ?? {}).map(([k, v]) => k.replace("utm_", "") + "=" + v).join(" ");
  console.log("  " + [{ hot: "HOT", warm: "Warm", cold: "Cold" }[q.tier] ?? "?", q.at.slice(0, 16).replace("T", " ") + " UTC", q.name, q.phone, q.email, q.engine, q.partNumber && "part " + q.partNumber, q.quantity + "x", q.state + " " + q.zip, q.urgency].filter(Boolean).join(" | "));
  console.log("     found us: " + (q.found || "didn't say") + " | from: " + (s.referrer || "none") + " | first page: " + (s.landing || "?") + (tags ? " | tags: " + tags : ""));
}

const month = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Phoenix" }).format(new Date()).slice(0, 7);
const chat = (name) => "truckling:chat:" + name + ":" + month;
const show = async (title, name) => {
  const flat = (await redis(["ZRANGE", chat(name), 0, 14, "REV", "WITHSCORES"])) ?? [];
  console.log(title);
  for (let i = 0; i < flat.length; i += 2) console.log("  " + flat[i + 1] + "x  " + flat[i]);
};
console.log("Chat questions in " + month + ":", Number((await redis(["HGET", chat("totals"), "questions"])) ?? 0));
console.log("AI cost this month: $" + (Number((await redis(["GET", chat("spend")])) ?? 0) / 1e6).toFixed(2));
await show("Top questions:", "questions");
await show("Questions with no page yet:", "missed");

const feedback = (await redis(["LRANGE", "truckling:feedback", 0, 19])) ?? [];
console.log("Feedback, newest first (" + (await redis(["LLEN", "truckling:feedback"])) + " in all):");
for (const f of feedback.map((m) => JSON.parse(m))) console.log("  " + [f.at.slice(0, 10), f.role, f.email, f.message].filter(Boolean).join(" | "));
