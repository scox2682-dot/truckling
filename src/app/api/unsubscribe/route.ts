import { scramble } from "@/lib/mail";
import { redis, redisConfig } from "@/lib/storage";

/** Takes someone off the reminder list. Used by our page and by the Unsubscribe button in mail apps. */
export async function POST(req: Request) {
  const token = new URL(req.url).searchParams.get("t") ?? "";
  if (!/^[0-9a-f]{40}$/.test(token)) return Response.json({ ok: false }, { status: 400 });
  if (!redisConfig() || !process.env.CRON_SECRET) return Response.json({ ok: false }, { status: 503 });
  try {
    const emails = ((await redis(["HKEYS", "truckling:subscribers"])).result ?? []) as string[];
    const email = emails.find((e) => scramble(e, "unsubscribe") === token);
    if (email) await redis(["HDEL", "truckling:subscribers", email]);
  } catch {
    return Response.json({ ok: false }, { status: 500 });
  }
  return Response.json({ ok: true }); // the same answer either way, so a link can't be used to check who's on the list
}
