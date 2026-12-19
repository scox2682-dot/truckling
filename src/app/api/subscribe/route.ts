import { cleanEmail, isBot } from "@/lib/forms";
import { addToTally, saveRecord, storageReady } from "@/lib/storage";

const ALLOWED_ITEMS = new Set(["biennial", "ucr", "ifta", "hvut", "clearinghouse"]);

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
  const items = Array.isArray(body.items) ? body.items.filter((i): i is string => typeof i === "string" && ALLOWED_ITEMS.has(i)) : [];

  if (!storageReady()) {
    return Response.json({ ok: false, error: "Signups aren't switched on yet. Check back soon!" }, { status: 503 });
  }

  try {
    // Only the email, what they signed up for, and when. No USDOT number or other details.
    // Two separate lists: agreeing to one never adds someone to the other.
    const signedUpAt = new Date().toISOString();
    if (turbo) await saveRecord("turbo-interest", { email, consent: true, signedUpAt }, email);
    else await saveRecord("subscribers", { email, items, consent: true, signedUpAt }, email);
    await addToTally(turbo ? "turbo_signup" : "email_signup").catch(() => {});
  } catch (e) {
    console.error("subscribe failed", e);
    return Response.json({ ok: false, error: "We couldn't save that just now. Try again in a minute." }, { status: 500 });
  }
  return Response.json({ ok: true });
}
