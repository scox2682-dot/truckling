import { isFormCheck, testSave } from "@/lib/form-check-server";
import { cleanEmail, isBot } from "@/lib/forms";
import { underDailyLimit } from "@/lib/limit";
import { isFirstYearPlace, newsRecord } from "@/lib/news";
import { emailedOnly } from "@/lib/reminders";
import { addToTally, saveRecord, storageReady } from "@/lib/storage";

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
    // Stops one visitor from signing up lots of other people.
    if (!(await underDailyLimit(req, "signup", 5))) {
      return Response.json({ ok: false, error: "That's a lot of signups for one day. Try again tomorrow, or email us." }, { status: 429 });
    }
    // Only the email, what they signed up for, and when. No USDOT number or other details.
    // Separate lists: agreeing to one never adds someone to another.
    if (firstYear && isFirstYearPlace(body.from)) {
      await saveRecord("news", newsRecord(email, body.from), email);
      await addToTally("news_signup").catch(() => {});
      return Response.json({ ok: true });
    }
    const signedUpAt = new Date().toISOString();
    if (turbo) await saveRecord("turbo-interest", { email, consent: true, signedUpAt }, email);
    else await saveRecord("subscribers", { email, items, consent: true, signedUpAt }, email);
    await addToTally(turbo ? "turbo_signup" : "email_signup").catch(() => {});
    if (!turbo && body.news === true) {
      await saveRecord("news", newsRecord(email, "reminder-form"), email);
      await addToTally("news_signup").catch(() => {});
    }
  } catch (e) {
    console.error("subscribe failed", e);
    return Response.json({ ok: false, error: "We couldn't save that just now. Try again in a minute." }, { status: 500 });
  }
  return Response.json({ ok: true });
}
