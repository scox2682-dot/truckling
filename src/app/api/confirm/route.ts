import { isToken } from "@/lib/confirm";
import { dropPending, readPending } from "@/lib/pending";
import { addToTally, saveRecord } from "@/lib/storage";

/** The button on the confirm page. Only now does an address go on a list. */
export async function POST(req: Request) {
  const token = (await req.json().catch(() => null))?.token;
  if (!isToken(token)) return Response.json({ ok: false, gone: true }, { status: 400 });
  try {
    const p = await readPending(token);
    if (!p) return Response.json({ ok: false, gone: true }, { status: 410 });
    const confirmedAt = new Date().toISOString();
    for (const s of p.saves) await saveRecord(s.list, { ...s.record, confirmedAt }, p.email);
    if (await dropPending(token)) for (const t of p.tally) await addToTally(t).catch(() => {});
  } catch (e) {
    console.error("confirm failed:", e instanceof Error ? e.message : "unknown");
    return Response.json({ ok: false }, { status: 500 });
  }
  return Response.json({ ok: true });
}
