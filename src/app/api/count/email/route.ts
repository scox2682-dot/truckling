import { emailTag } from "@/lib/email-visit";
import { underDailyLimit } from "@/lib/limit";
import { redis, redisConfig } from "@/lib/storage";

/** One more visit from a monthly email. Keeps a total for each email, and nothing about the visitor. */
export async function POST(req: Request) {
  const tag = emailTag((await req.text()).slice(0, 40));
  if (tag && redisConfig() && (await underDailyLimit(req, "count", 60).catch(() => true))) {
    await redis(["HINCRBY", "truckling:email-visits", tag, 1]).catch((e) => console.error("email visit count failed:", e instanceof Error ? e.message : "unknown"));
  }
  return new Response(null, { status: 204 });
}
