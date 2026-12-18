import { saveRecord, storageReady } from "@/lib/storage";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ALLOWED_ITEMS = new Set(["biennial", "ucr", "ifta", "hvut", "clearinghouse"]);

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "Something went wrong. Try again?" }, { status: 400 });
  }

  // Honeypot: real people never fill in this hidden field.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return Response.json({ ok: true });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!email || email.length > 254 || !EMAIL.test(email)) {
    return Response.json({ ok: false, error: "That email doesn't look right. Mind checking it?" }, { status: 400 });
  }
  if (body.consent !== true) {
    return Response.json({ ok: false, error: "Please tick the box so we know it's OK to email you." }, { status: 400 });
  }
  const items = Array.isArray(body.items) ? body.items.filter((i): i is string => typeof i === "string" && ALLOWED_ITEMS.has(i)) : [];

  if (!storageReady()) {
    return Response.json({ ok: false, error: "Signups aren't switched on yet. Check back soon!" }, { status: 503 });
  }

  try {
    // Only the email, which reminders they want, and when. No USDOT number or other details.
    await saveRecord("subscribers", { email, items, consent: true, signedUpAt: new Date().toISOString() }, email);
  } catch (e) {
    console.error("subscribe failed", e);
    return Response.json({ ok: false, error: "We couldn't save that just now. Try again in a minute." }, { status: 500 });
  }
  return Response.json({ ok: true });
}
