import { cleanEmail } from "@/lib/forms";
import { underDailyLimit } from "@/lib/limit";
import { scramble } from "@/lib/mail";
import { redis, redisConfig } from "@/lib/storage";

/**
 * Takes someone off one list: deadline reminders, or with ?list=news, guides and updates.
 * Used by our page (with an email link's private code, or a typed email) and by the Unsubscribe button in mail apps.
 */
export async function POST(req: Request) {
  const query = new URL(req.url).searchParams;
  const key = query.get("list") === "news" ? "truckling:news" : "truckling:subscribers";
  const token = query.get("t") ?? "";
  const typed = token ? null : cleanEmail((await req.json().catch(() => null))?.email);
  if (!typed && !/^[0-9a-f]{40}$/.test(token)) return Response.json({ ok: false }, { status: 400 });
  if (!redisConfig() || !process.env.CRON_SECRET) return Response.json({ ok: false }, { status: 503 });
  try {
    if (typed && !(await underDailyLimit(req, "unsubscribe", 10))) return Response.json({ ok: false }, { status: 429 });
    const email = typed ?? (((await redis(["HKEYS", key])).result ?? []) as string[]).find((e) => scramble(e, "unsubscribe") === token);
    if (email) await redis(["HDEL", key, email]);
  } catch {
    return Response.json({ ok: false }, { status: 500 });
  }
  return Response.json({ ok: true }); // the same answer either way, so this can't be used to check who's on the list
}
