import { aiReply, logQuestion } from "@/lib/chat/ai";
import { fixedReply, hasPrivateInfo, privateReply, searchReply, type Reply } from "@/lib/chat/logic";
import { DAILY_LIMIT, MAX_QUESTION } from "@/lib/chat/settings";
import { underDailyLimit } from "@/lib/limit";

export const maxDuration = 30;

const send = (body: Reply & { ai?: boolean; note?: string }) => Response.json({ ok: true, ...body }, { headers: { "Cache-Control": "no-store" } });

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const question = typeof body?.question === "string" ? body.question.trim() : "";
  if (question.length < 2 || question.length > MAX_QUESTION) {
    return Response.json({ ok: false, error: `Keep it between 2 and ${MAX_QUESTION} characters, and try again.` }, { status: 400 });
  }
  // Checked before anything is counted, saved or sent on.
  if (hasPrivateInfo(question)) return send(privateReply);

  const allowed = await underDailyLimit(req, "chat", DAILY_LIMIT).catch(() => null);
  if (allowed === false) {
    return send({ ...searchReply(question), note: `That's your ${DAILY_LIMIT} questions for today. You can still use this box to find pages.` });
  }

  let reply = fixedReply(question);
  let ai = false;
  if (!reply && allowed) {
    reply = await aiReply(question, req).catch((e) => {
      console.error("chat failed:", e instanceof Error ? e.message : "unknown");
      return null;
    });
    ai = Boolean(reply);
  }
  reply ??= searchReply(question);
  if (allowed) await logQuestion(question, reply.kind).catch(() => console.error("chat log failed"));
  return send({ ...reply, ai });
}
