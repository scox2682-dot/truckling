import { aiName } from "@/lib/ai-visit";
import { underDailyLimit } from "@/lib/limit";
import { redis, redisConfig } from "@/lib/storage";

/** One more visit from an AI app. Keeps a total for each app, and nothing about the visitor. */
export async function POST(req: Request) {
  const name = aiName((await req.text()).slice(0, 40));
  if (name && redisConfig() && (await underDailyLimit(req, "count", 60).catch(() => true))) {
    await redis(["HINCRBY", "truckling:ai-visits", name, 1]).catch((e) => console.error("AI visit count failed:", e instanceof Error ? e.message : "unknown"));
  }
  return new Response(null, { status: 204 });
}
