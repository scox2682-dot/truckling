import "server-only";
import { createHmac } from "crypto";
import { redis, redisConfig, today } from "@/lib/storage";

/** A plain daily cap on anything, whoever is asking. The name is scrambled, and the count is gone in a day. */
export async function underDailyCap(name: string, limit: number): Promise<boolean> {
  const cfg = redisConfig();
  if (!cfg) return true;
  const k = `truckling:cap:${createHmac("sha256", cfg.token).update(`${today()}|${name}`).digest("hex").slice(0, 24)}`;
  const n = Number((await redis(["INCR", k])).result);
  if (n === 1) await redis(["EXPIRE", k, 86400]);
  return n <= limit;
}

/**
 * Counts one visitor's uses of something today, and says whether they're still within the limit.
 * Their address is scrambled with a secret, and the count is gone in a day.
 */
export async function underDailyLimit(req: Request, what: "chat" | "feedback" | "signup" | "unsubscribe" | "quote" | "lookup" | "count", limit: number): Promise<boolean> {
  const cfg = redisConfig();
  if (!cfg) return true;
  const ip = req.headers.get("x-real-ip") ?? "unknown";
  // One home or phone can use many IPv6 addresses, so count the whole block as one visitor.
  const who = ip.includes(":") ? ip.split(":").slice(0, 4).join(":") : ip;
  const id = createHmac("sha256", cfg.token).update(`${today()}|${who}`).digest("hex").slice(0, 24);
  const k = `truckling:${what}:visitor:${id}`;
  const n = Number((await redis(["INCR", k])).result);
  if (n === 1) await redis(["EXPIRE", k, 86400]);
  return n <= limit;
}
