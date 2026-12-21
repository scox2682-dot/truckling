import { EVENTS, type CountEvent } from "@/lib/count";
import { addToTally } from "@/lib/storage";

export async function POST(req: Request) {
  const event = (await req.text()).slice(0, 40) as CountEvent;
  // Signups and quote requests are counted by the server when they're saved, not here.
  if (EVENTS.includes(event) && event !== "email_signup" && event !== "quote_request") {
    await addToTally(event).catch((e) => console.error("count failed:", e instanceof Error ? e.message : "unknown"));
  }
  return new Response(null, { status: 204 });
}
