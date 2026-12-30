import { EVENTS, type CountEvent } from "@/lib/count";
import { underDailyLimit } from "@/lib/limit";
import { addToTally } from "@/lib/storage";

// Per visitor per day, so one person can't pad the numbers. Extra taps are dropped quietly.
const DAILY_LIMIT = 60;

export async function POST(req: Request) {
  const event = (await req.text()).slice(0, 40) as CountEvent;
  // Signups and quote requests are counted by the server when they're saved, not here.
  if (EVENTS.includes(event) && event !== "email_signup" && event !== "quote_request" && (await underDailyLimit(req, "count", DAILY_LIMIT).catch(() => true))) {
    await addToTally(event).catch((e) => console.error("count failed:", e instanceof Error ? e.message : "unknown"));
  }
  return new Response(null, { status: 204 });
}
