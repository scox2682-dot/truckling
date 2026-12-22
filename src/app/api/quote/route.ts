import { hasPrivateInfo } from "@/lib/chat/logic";
import { TEST_INBOX } from "@/lib/form-check";
import { isFormCheck, testSave } from "@/lib/form-check-server";
import { isBot } from "@/lib/forms";
import { underDailyLimit } from "@/lib/limit";
import { cleanQuote, fillSpeed, quoteFreeText, quoteTier } from "@/lib/quote";
import { emailQuote, saveQuote } from "@/lib/quote-store";
import { addToTally } from "@/lib/storage";

const DAILY_LIMIT = 5; // requests per visitor per day
const fail = (error: string, status: number) => Response.json({ ok: false, error }, { status });

export async function POST(req: Request) {
  const text = await req.text();
  let body: Record<string, unknown> | null = null;
  try {
    if (text.length <= 20_000) body = JSON.parse(text);
  } catch {}
  if (!body || typeof body !== "object") return fail("Something went wrong. Try again?", 400);
  const speed = fillSpeed(body);
  if (isBot(body) || speed === "bot") return Response.json({ ok: true }); // let the bot think it worked
  if (speed === "fast") return fail("That was quick! Please check your details and press the button again.", 400);

  const quote = cleanQuote(body);
  if ("error" in quote) return fail(quote.error, 400);
  // Checked before anything is saved or emailed.
  if (hasPrivateInfo(quoteFreeText(quote))) {
    return fail("That looks like it has a Social Security number, PIN, password or card number in it. We didn't save it. Please take it out and send it again.", 400);
  }

  // Our own daily test has now passed every check a real request does. It goes to a test spot and a test inbox instead.
  if (isFormCheck(req)) {
    const sample = { ...quote, at: new Date().toISOString(), tier: quoteTier(quote) };
    const [ok, mail] = await Promise.allSettled([testSave(sample), emailQuote(sample, TEST_INBOX)]);
    return Response.json({ ok: true, check: true, saved: ok.status === "fulfilled" && ok.value, emailed: mail.status === "fulfilled" });
  }

  let saved;
  try {
    if (!(await underDailyLimit(req, "quote", DAILY_LIMIT))) return fail("That's all we can take from you today. Please email hello@trucklinghq.com instead.", 429);
    saved = await saveQuote(quote);
  } catch (e) {
    console.error("quote save failed:", e instanceof Error ? e.message : "unknown");
    return fail("We couldn't send that just now. Try again in a minute, or email hello@trucklinghq.com.", 500);
  }
  // Saved is what matters: if the email fails, the owner still sees it on the owner page.
  await Promise.allSettled([
    emailQuote(saved).catch((e) => console.error("quote email failed:", e instanceof Error ? e.message : "unknown")),
    addToTally("quote_request"),
  ]);
  return Response.json({ ok: true });
}
