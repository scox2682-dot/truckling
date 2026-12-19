import { hasPrivateInfo } from "@/lib/chat/logic";
import { saveFeedback } from "@/lib/feedback";
import { cleanFeedback, isBot } from "@/lib/forms";
import { underDailyLimit } from "@/lib/limit";

const DAILY_LIMIT = 5; // messages per visitor per day
const fail = (error: string, status: number) => Response.json({ ok: false, error }, { status });

export async function POST(req: Request) {
  const text = await req.text();
  let body: Record<string, unknown> | null = null;
  try {
    if (text.length <= 20_000) body = JSON.parse(text);
  } catch {}
  if (!body || typeof body !== "object") return fail("Something went wrong. Try again?", 400);
  if (isBot(body)) return Response.json({ ok: true }); // let the bot think it worked

  const feedback = cleanFeedback(body);
  if ("error" in feedback) return fail(feedback.error, 400);
  // Checked before anything is saved.
  if (hasPrivateInfo(feedback.message)) {
    return fail("That looks like it has a Social Security number, PIN, password or card number in it. We didn't save it. Please take it out and send it again.", 400);
  }
  try {
    if (!(await underDailyLimit(req, "feedback", DAILY_LIMIT))) return fail("That's all we can take from you today. Please come back tomorrow.", 429);
    await saveFeedback(feedback);
  } catch (e) {
    console.error("feedback failed:", e instanceof Error ? e.message : "unknown");
    return fail("We couldn't save that just now. Try again in a minute.", 500);
  }
  return Response.json({ ok: true });
}
