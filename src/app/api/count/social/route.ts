import { socialName } from "@/lib/social";
import { underDailyLimit } from "@/lib/limit";
import { redis, redisConfig } from "@/lib/storage";

/** One more visit from a social link. Keeps a total for each link, and nothing about the visitor. */
export async function POST(req: Request) {
  const name = socialName((await req.text()).slice(0, 40));
  if (name && redisConfig() && (await underDailyLimit(req, "count", 60).catch(() => true))) {
    await redis(["HINCRBY", "truckling:social-visits", name, 1]).catch((e) => console.error("social visit count failed:", e instanceof Error ? e.message : "unknown"));
  }
  return new Response(null, { status: 204 });
}
