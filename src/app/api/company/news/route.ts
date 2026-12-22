import { clerkClient } from "@clerk/nextjs/server";
import { newsRecord } from "@/lib/news";
import { addToTally, redis, saveRecord } from "@/lib/storage";
import { reply, visitor } from "@/lib/visitor";

/** The signed-in visitor's own confirmed email. Never one sent by the browser. */
async function emailOf(id: string) {
  const { users } = await clerkClient();
  const e = (await users.getUser(id)).primaryEmailAddress;
  return e?.verification?.status === "verified" ? e.emailAddress.toLowerCase() : null;
}
const isOn = async (email: string) => Boolean((await redis(["HEXISTS", "truckling:news", email])).result);

export async function GET(req: Request) {
  const id = await visitor(req);
  if (typeof id !== "string") return id;
  const email = await emailOf(id);
  return reply({ ok: true, on: email ? await isOn(email) : false });
}

export async function PUT(req: Request) {
  const id = await visitor(req);
  if (typeof id !== "string") return id;
  const body = await req.json().catch(() => null);
  const email = await emailOf(id);
  if (typeof body?.on !== "boolean" || !email) return reply({ ok: false }, 400);
  if (!body.on) {
    if (Number((await redis(["HDEL", "truckling:news", email])).result)) await addToTally("news_left").catch(() => {});
  } else if (!(await isOn(email))) {
    await saveRecord("news", newsRecord(email, "my-company"), email);
    await addToTally("news_signup").catch(() => {});
  }
  return reply({ ok: true });
}
