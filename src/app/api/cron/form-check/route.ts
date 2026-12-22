import { fromCron } from "@/lib/cron";
import { overall, readAnswer, SAMPLES, type CheckResult } from "@/lib/form-check";
import { CHECK_HEADER, checkPass } from "@/lib/form-check-server";
import { emailOwner } from "@/lib/quote-store";
import { site } from "@/lib/site";
import { redis } from "@/lib/storage";

export const maxDuration = 60;

/**
 * Runs once a day (see vercel.json). Sends a made-up quote and signups through the real forms, up to the point of saving.
 * Doesn't cover: how the forms look or behave in a browser, or whether email reaches the owner's inbox.
 */
export async function GET(req: Request) {
  if (!fromCron(req)) return Response.json({ ok: false }, { status: 401 });
  const home = process.env.NODE_ENV === "production" ? site.url : new URL(req.url).origin;

  const results: CheckResult[] = await Promise.all(
    SAMPLES.map(async (s) => {
      try {
        const res = await fetch(home + s.path, {
          method: "POST",
          headers: { "Content-Type": "application/json", [CHECK_HEADER]: checkPass() ?? "" },
          body: JSON.stringify(s.body),
          cache: "no-store",
          signal: AbortSignal.timeout(20_000),
        });
        return readAnswer(s.name, res.status, await res.json().catch(() => null));
      } catch {
        return readAnswer(s.name, null, null);
      }
    }),
  );

  const state = overall(results);
  let told: boolean | null = null; // null = there was nothing to tell
  if (state === "broken") {
    const lines = results.filter((r) => r.state !== "ok").map((r) => `- ${r.name}: ${r.note}`);
    told = await emailOwner("A form on Truckling isn't working", ["The daily test found a problem. People may be trying to reach you and can't.", "", ...lines, "", "Open your website chat and say: the form test failed."].join("\n")).then(
      () => true,
      () => false,
    );
  }
  const saved = await redis(["SET", "truckling:form-check", JSON.stringify({ at: new Date().toISOString(), state, told, results })]).then(() => true, () => false);
  if (state !== "ok") console.error("form check:", state, JSON.stringify(results));
  return Response.json({ ok: state === "ok", state, told, saved, results });
}
