import "server-only";
import { createHmac, randomUUID, timingSafeEqual } from "crypto";
import { redis, redisConfig, today } from "@/lib/storage";

export const CHECK_HEADER = "x-truckling-form-test";

const pass = () => createHmac("sha256", process.env.CRON_SECRET!).update(`form-test|${today()}`).digest("hex");
export const checkPass = () => (process.env.CRON_SECRET ? pass() : null);

/** True only for our own daily test, which knows today's pass. Everyone else is handled as a normal visitor. */
export function isFormCheck(req: Request) {
  const given = Buffer.from(req.headers.get(CHECK_HEADER) ?? "");
  if (!given.length || !process.env.CRON_SECRET) return false;
  const want = Buffer.from(pass());
  return given.length === want.length && timingSafeEqual(given, want);
}

/** Saves a test record in its own place, reads it back and deletes it. Never touches real quotes, subscribers or counts. */
export async function testSave(record: unknown) {
  if (!redisConfig()) return false;
  const value = JSON.stringify(record);
  const key = `truckling:form-test:${randomUUID()}`; // its own spot, because the tests run at the same time
  await redis(["SET", key, value, "EX", 60]);
  const back = (await redis(["GET", key])).result;
  await redis(["DEL", key]);
  return back === value;
}
