import "server-only";
import { createHmac } from "crypto";
import { redis, redisConfig, today } from "@/lib/storage";
import { buildPrompt, checkAnswer, cleanForLog, isHard, search, type Reply } from "./logic.ts";
import { DAILY_LIMIT, MAX_OUTPUT_TOKENS, MODELS, MONTHLY_CAP_DOLLARS, ROUTER, type Model } from "./settings.ts";

const KEEP = 400 * 86400; // question logs delete themselves after about 13 months
const month = () => today().slice(0, 7);
const key = (name: string, m = month()) => `truckling:chat:${name}:${m}`;

/** Counts today's questions for one visitor. Their address is scrambled with a secret, and the count is gone in a day. */
export async function underDailyLimit(req: Request): Promise<boolean> {
  const cfg = redisConfig();
  if (!cfg) return true;
  const ip = req.headers.get("x-real-ip") ?? "unknown";
  // One home or phone can use many IPv6 addresses, so count the whole block as one visitor.
  const who = ip.includes(":") ? ip.split(":").slice(0, 4).join(":") : ip;
  const day = today();
  const id = createHmac("sha256", cfg.token).update(`${day}|${who}`).digest("hex").slice(0, 24);
  const k = `truckling:chat:visitor:${id}`;
  const n = Number((await redis(["INCR", k])).result);
  if (n === 1) await redis(["EXPIRE", k, 86400]);
  return n <= DAILY_LIMIT;
}

/** Saves the question text only: no address, no account, no time of day. */
export async function logQuestion(question: string, kind: Reply["kind"]) {
  if (!redisConfig()) return;
  const text = cleanForLog(question);
  if (!text) return;
  const jobs = [
    redis(["ZINCRBY", key("questions"), 1, text]).then(() => redis(["EXPIRE", key("questions"), KEEP])),
    redis(["HINCRBY", key("totals"), "questions", 1]).then(() => redis(["EXPIRE", key("totals"), KEEP])),
  ];
  if (kind === "none") jobs.push(redis(["ZINCRBY", key("missed"), 1, text]).then(() => redis(["EXPIRE", key("missed"), KEEP])));
  await Promise.all(jobs);
}

export async function readChatStats(m = month()) {
  const [top, missed, totals, spend, costs] = await Promise.all(
    [
      ["ZRANGE", key("questions", m), 0, 49, "REV", "WITHSCORES"],
      ["ZRANGE", key("missed", m), 0, 24, "REV", "WITHSCORES"],
      ["HGET", key("totals", m), "questions"],
      ["GET", key("spend", m)],
      ["LRANGE", key("costs", m), 0, 19],
    ].map(async (c) => (await redis(c)).result),
  );
  const pairs = (flat: string[] | null) =>
    Array.from({ length: (flat?.length ?? 0) / 2 }, (_, i) => ({ question: flat![i * 2], count: Number(flat![i * 2 + 1]) }));
  return {
    month: m,
    top: pairs(top),
    missed: pairs(missed),
    total: Number(totals ?? 0),
    dollars: Number(spend ?? 0) / 1e6,
    costs: ((costs ?? []) as string[]).map((c) => JSON.parse(c) as { day: string; model: string; dollars: number }),
  };
}

/** On Vercel, the sign-in for its AI service arrives with each request, so there's no key to store. */
const aiToken = (req: Request) =>
  process.env.CHAT_AI === "on" ? process.env.AI_GATEWAY_API_KEY || req.headers.get("x-vercel-oidc-token") || process.env.VERCEL_OIDC_TOKEN : null;

// A dollar per million tokens is one millionth of a dollar per token, so this comes out in millionths.
const micros = (m: Model, tokensIn: number, tokensOut: number) => Math.ceil(tokensIn * m.inPerM + tokensOut * m.outPerM);

export async function callModel(model: Model, prompt: { system: string; user: string }, token: string) {
  const res = await fetch("https://ai-gateway.vercel.sh/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: model.id,
      messages: [{ role: "system", content: prompt.system }, { role: "user", content: prompt.user }],
      max_tokens: MAX_OUTPUT_TOKENS,
      reasoning_effort: "low",
      providerOptions: { gateway: { only: model.hosts } },
    }),
    signal: AbortSignal.timeout(20_000),
    cache: "no-store",
  });
  if (!res.ok) return { ok: false as const, status: res.status };
  const data = await res.json();
  return {
    ok: true as const,
    text: String(data.choices?.[0]?.message?.content ?? ""),
    tokensIn: Number(data.usage?.prompt_tokens),
    tokensOut: Number(data.usage?.completion_tokens),
  };
}

/**
 * An AI answer built only from our pages, or null. Null means: show page links instead.
 * The most a question could cost is set aside before the call, so the monthly cap can't be overshot,
 * even by many questions at once. If the database is down we can't count, so there's no AI.
 */
export async function aiReply(question: string, req: Request): Promise<Reply | null> {
  const token = aiToken(req);
  if (!token || !redisConfig()) return null;
  const given = search(question).slice(0, 4).map((r) => r.page);
  if (!given.length) return null; // off-topic: no need to pay for a "no"

  const model = MODELS[ROUTER === "auto" ? (isHard(question) ? "strong" : "cheap") : ROUTER];
  const prompt = buildPrompt(question, given, new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "America/Phoenix" }).format(new Date()));
  const most = micros(model, (prompt.system.length + prompt.user.length) / 2, MAX_OUTPUT_TOKENS);
  const spendKey = key("spend");
  const spent = Number((await redis(["INCRBY", spendKey, most])).result);
  if (!Number.isFinite(spent)) return null;
  if (spent > MONTHLY_CAP_DOLLARS * 1e6) {
    await redis(["DECRBY", spendKey, most]);
    return null;
  }

  let out: Awaited<ReturnType<typeof callModel>>;
  try {
    out = await callModel(model, prompt, token);
  } catch {
    return null; // It may still have been billed, so the money stays set aside.
  }
  if (!out.ok) {
    console.error("chat model failed:", out.status);
    await redis(["DECRBY", spendKey, most]);
    return null;
  }
  const cost = Number.isFinite(out.tokensIn) && Number.isFinite(out.tokensOut) ? micros(model, out.tokensIn, out.tokensOut) : most;
  await Promise.all([
    redis(["INCRBY", spendKey, cost - most]),
    redis(["EXPIRE", spendKey, KEEP]),
    redis(["LPUSH", key("costs"), JSON.stringify({ day: today(), model: model.id, dollars: cost / 1e6 })])
      .then(() => redis(["LTRIM", key("costs"), 0, 999]))
      .then(() => redis(["EXPIRE", key("costs"), KEEP])),
  ]);
  return checkAnswer(out.text, given, question);
}
