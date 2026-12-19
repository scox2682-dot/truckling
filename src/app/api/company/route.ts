import { auth, clerkClient } from "@clerk/nextjs/server";
import { accountsOn } from "@/lib/accounts";
import { cleanCompany } from "@/lib/company";
import { redis, redisConfig } from "@/lib/storage";

const key = (id: string) => `truckling:company:${id}`;
const gone = (id: string) => `truckling:deleted:${id}`;
const reply = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** The signed-in visitor's ID, or a reply saying why not. */
async function visitor(req: Request) {
  if (!accountsOn || !redisConfig()) return reply({ ok: false }, 503);
  const from = req.headers.get("sec-fetch-site");
  if (from && from !== "same-origin") return reply({ ok: false }, 403);
  const { userId } = await auth();
  return userId ?? reply({ ok: false }, 401);
}

export async function GET(req: Request) {
  const id = await visitor(req);
  if (typeof id !== "string") return id;
  const { result } = await redis(["GET", key(id)]);
  return reply({ ok: true, company: result ? cleanCompany(JSON.parse(result)) : null });
}

export async function PUT(req: Request) {
  const id = await visitor(req);
  if (typeof id !== "string") return id;
  const text = await req.text();
  let body: unknown;
  try {
    body = text.length <= 5000 ? JSON.parse(text) : null;
  } catch {}
  if (!body) return reply({ ok: false }, 400);
  // Another open tab mustn't bring data back just after the account was deleted.
  if ((await redis(["EXISTS", gone(id)])).result) return reply({ ok: false }, 410);
  await redis(["SET", key(id), JSON.stringify(cleanCompany(body))]);
  return reply({ ok: true });
}

export async function DELETE(req: Request) {
  const id = await visitor(req);
  if (typeof id !== "string") return id;
  try {
    const { users } = await clerkClient();
    const emails = (await users.getUser(id)).emailAddresses
      .filter((e) => e.verification?.status === "verified")
      .map((e) => e.emailAddress.toLowerCase());
    await redis(["SET", gone(id), 1, "EX", 300]); // forgets itself in five minutes
    await redis(["DEL", key(id)]);
    if (emails.length) {
      await redis(["HDEL", "truckling:subscribers", ...emails]);
      await redis(["HDEL", "truckling:turbo-interest", ...emails]);
    }
    await users.deleteUser(id); // last, so a failure before this can be retried
    return reply({ ok: true });
  } catch (e) {
    console.error("account delete failed:", e instanceof Error ? e.name : "unknown");
    return reply({ ok: false }, 500);
  }
}
