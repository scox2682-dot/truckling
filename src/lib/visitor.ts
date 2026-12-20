import "server-only";
import { auth } from "@clerk/nextjs/server";
import { accountsOn } from "@/lib/accounts";
import { redisConfig } from "@/lib/storage";

export const reply = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** The signed-in visitor's ID, or a reply saying why not. Only works on addresses listed in src/proxy.ts. */
export async function visitor(req: Request) {
  if (!accountsOn || !redisConfig()) return reply({ ok: false }, 503);
  const from = req.headers.get("sec-fetch-site");
  if (from && from !== "same-origin") return reply({ ok: false }, 403);
  const { userId } = await auth();
  return userId ?? reply({ ok: false }, 401);
}
