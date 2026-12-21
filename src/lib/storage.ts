import "server-only";
import { promises as fs } from "fs";
import path from "path";

// Where email signups are saved.
//
// On Vercel: connect a free Upstash Redis database (Vercel dashboard → Storage → Upstash for Redis).
// Vercel then adds KV_REST_API_URL and KV_REST_API_TOKEN to the project automatically.
//
// On your own computer, with no database connected, records go to the .data/ folder (never committed).

type Collection = "subscribers" | "turbo-interest" | "news" | "quotes";

export function redisConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url, token } : null;
}

export async function redis(command: (string | number)[]) {
  const cfg = redisConfig()!;
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: { Authorization: `Bearer ${cfg.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Storage error ${res.status}`);
  return res.json();
}

export function storageReady() {
  return Boolean(redisConfig()) || process.env.NODE_ENV !== "production";
}

/** Today in Arizona, as YYYY-MM-DD. */
export const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Phoenix" }).format(new Date());

/** Add one to today's count for an event. No visitor details are kept. Does nothing without a database. */
export async function addToTally(event: string) {
  if (!redisConfig()) return;
  await redis(["HINCRBY", `truckling:tally:${today()}`, event, 1]);
}

/** Save a record. `key` de-duplicates (e.g. the email address); without it every record is kept. */
export async function saveRecord(collection: Collection, record: Record<string, unknown>, key?: string) {
  const value = JSON.stringify(record);
  if (redisConfig()) {
    if (key) await redis(["HSET", `truckling:${collection}`, key, value]);
    else await redis(["LPUSH", `truckling:${collection}`, value]);
    return;
  }
  if (process.env.NODE_ENV === "production") throw new Error("Storage is not connected");
  const dir = path.join(process.cwd(), ".data");
  await fs.mkdir(dir, { recursive: true });
  const file = path.join(dir, `${collection}.json`);
  let data: Record<string, unknown> = {};
  try {
    data = JSON.parse(await fs.readFile(file, "utf8"));
  } catch {}
  data[key ?? `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`] = record;
  await fs.writeFile(file, JSON.stringify(data, null, 2));
}
