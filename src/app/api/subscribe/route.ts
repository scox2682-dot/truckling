import { confirmEmail, type Pending } from "@/lib/confirm";
import { isFormCheck, testSave } from "@/lib/form-check-server";
import { cleanEmail, isBot } from "@/lib/forms";
import { underDailyCap, underDailyLimit } from "@/lib/limit";
import { sendConfirm } from "@/lib/mail";
import { isFirstYearPlace, newsRecord } from "@/lib/news";
import { savePending } from "@/lib/pending";
import { emailedOnly } from "@/lib/reminders";
import { site } from "@/lib/site";
import { storageReady } from "@/lib/storage";

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "Something went wrong. Try again?" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return Response.json({ ok: false, error: "Something went wrong. Try again?" }, { status: 400 });
  }
  if (isBot(body)) return Response.json({ ok: true });

  const email = cleanEmail(body.email);
  if (!email) {
    return Response.json({ ok: false, error: "That email doesn't look right. Mind checking it?" }, { status: 400 });
  }
  if (body.consent !== true) {
    return Response.json({ ok: false, error: "Please tick the box so we know it's OK to email you." }, { status: 400 });
  }
  const turbo = body.list === "turbo";
  const firstYear = body.list === "first-year";
  if (firstYear && !isFirstYearPlace(body.from)) {
    return Response.json({ ok: false, error: "Something went wrong. Try again?" }, { status: 400 });
  }
  const items = emailedOnly(body.items);
  if (!turbo && !firstYear && !items.length) {
    return Response.json({ ok: false, error: "Tick UCR, IFTA or Form 2290 in the tracker first, so we know what to remind you about." }, { status: 400 });
  }

  if (!storageReady()) {
    return Response.json({ ok: false, error: "Signups aren't switched on yet. Check back soon!" }, { status: 503 });
  }

  // Our own daily test: saved to a test spot, never to a list.
  if (isFormCheck(req)) {
    return Response.json({ ok: true, check: true, saved: await testSave({ email, items }).catch(() => false) });
  }

  try {
    // Stops one visitor from sending confirm emails to lots of other people.
    if (!(await underDailyLimit(req, "signup", 5))) {
      return Response.json({ ok: false, error: "That's a lot of signups for one day. Try again tomorrow, or email us." }, { status: 429 });
    }
    // Only the email, what they signed up for, and when. No USDOT number or other details.
    // Separate lists: agreeing to one never adds someone to another.
    const signedUpAt = new Date().toISOString();
    const pending: Pending = { email, saves: [], tally: [] };
    if (firstYear && isFirstYearPlace(body.from)) {
      pending.saves.push({ list: "news", record: newsRecord(email, body.from) });
      pending.tally.push("news_signup");
    } else {
      pending.saves.push(turbo ? { list: "turbo-interest", record: { email, consent: true, signedUpAt } } : { list: "subscribers", record: { email, items, consent: true, signedUpAt } });
      pending.tally.push(turbo ? "turbo_signup" : "email_signup");
      if (!turbo && body.news === true) {
        pending.saves.push({ list: "news", record: newsRecord(email, "reminder-form") });
        pending.tally.push("news_signup");
      }
    }
    // Nothing goes on a list until the link in the email is pressed.
    // One address gets at most 2 of these a day, and the site sends at most 40, leaving room for reminders and quotes.
    if ((await underDailyCap(`confirm-to|${email}`, 2))) {
      if (!(await underDailyCap("confirm-all", 40))) {
        return Response.json({ ok: false, error: "We can't send more signup emails today. Please try again tomorrow." }, { status: 429 });
      }
      const token = await savePending(pending);
      const home = process.env.NODE_ENV === "production" ? site.url : new URL(req.url).origin;
      await sendConfirm(email, confirmEmail(pending, `${home}/confirm?t=${token}`));
    }
  } catch (e) {
    console.error("subscribe failed:", e instanceof Error ? e.message : "unknown");
    return Response.json({ ok: false, error: "We couldn't send the confirmation email just now. Try again in a minute." }, { status: 500 });
  }
  return Response.json({ ok: true });
}
