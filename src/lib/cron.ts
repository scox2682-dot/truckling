import "server-only";
import { timingSafeEqual } from "crypto";

/** Only Vercel's own daily jobs know the secret. */
export function fromCron(req: Request) {
  const secret = process.env.CRON_SECRET;
  const given = Buffer.from(req.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${secret}`);
  return Boolean(secret) && given.length === want.length && timingSafeEqual(given, want);
}
