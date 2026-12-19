import { timingSafeEqual } from "crypto";
import { mailReady, remindersOn, scramble, sendReminder } from "@/lib/mail";
import { emailedOnly, nextReminders } from "@/lib/reminders";
import { redis, redisConfig, today } from "@/lib/storage";

export const maxDuration = 120;

// Resend's free plan allows 100 emails a day. Anyone left over gets theirs tomorrow.
const DAILY_MAX = 90;
const KEEP_RECORD = 60 * 86400;

/** Runs once a day (see vercel.json). Only Vercel knows the secret. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const given = Buffer.from(req.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${secret}`);
  if (!secret || given.length !== want.length || !timingSafeEqual(given, want)) return Response.json({ ok: false }, { status: 401 });
  if (!remindersOn) return Response.json({ ok: true, off: true });
  if (!mailReady() || !redisConfig()) return Response.json({ ok: false }, { status: 503 });

  const due = nextReminders(today()).filter((r) => r.stage !== null);
  let sent = 0, failed = 0;
  if (due.length) {
    const people = ((await redis(["HVALS", "truckling:subscribers"])).result ?? []) as string[];
    for (const raw of people) {
      const { email, items, consent } = JSON.parse(raw) as { email: string; items: unknown; consent: boolean };
      if (consent !== true) continue;
      const wants = emailedOnly(items);
      for (const r of due.filter((d) => wants.includes(d.item))) {
        if (sent + failed >= DAILY_MAX) break;
        const who = scramble(email, "sent");
        const record = `truckling:reminded:${r.item}:${r.due}:${r.stage}`;
        if ((await redis(["SISMEMBER", record, who])).result) continue;
        // They may have unsubscribed since the list was read.
        if (!(await redis(["HEXISTS", "truckling:subscribers", email])).result) break;
        try {
          await sendReminder(email, r, { once: `${record}:${who}` });
          sent++;
          await redis(["SADD", record, who]);
          await redis(["EXPIRE", record, KEEP_RECORD]);
        } catch (e) {
          failed++;
          console.error("reminder failed:", e instanceof Error ? e.message : "unknown");
        }
        await new Promise((ok) => setTimeout(ok, 600)); // stay under Resend's speed limit
      }
    }
  }
  return Response.json({ ok: failed === 0, sent, failed });
}
