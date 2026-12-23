import "server-only";
import { createHash, randomBytes } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { CONFIRM_DAYS, type Pending } from "@/lib/confirm";
import { redis, redisConfig } from "@/lib/storage";

// Signups waiting for their click. Stored under a fingerprint of the link's code, and gone after a week.
const id = (token: string) => createHash("sha256").update(token).digest("hex");
const key = (token: string) => `truckling:pending:${id(token)}`;
const file = () => path.join(process.cwd(), ".data", "pending.json"); // only without a database, on your own computer

async function local(): Promise<Record<string, Pending & { until: number }>> {
  if (process.env.NODE_ENV === "production") throw new Error("Storage is not connected");
  try {
    return JSON.parse(await fs.readFile(file(), "utf8"));
  } catch {
    return {};
  }
}
async function write(data: object) {
  await fs.mkdir(path.dirname(file()), { recursive: true });
  await fs.writeFile(file(), JSON.stringify(data, null, 2));
}

export async function savePending(p: Pending): Promise<string> {
  const token = randomBytes(32).toString("hex");
  if (redisConfig()) await redis(["SET", key(token), JSON.stringify(p), "EX", CONFIRM_DAYS * 86400]);
  else await write({ ...(await local()), [id(token)]: { ...p, until: Date.now() + CONFIRM_DAYS * 86400e3 } });
  return token;
}

export async function readPending(token: string): Promise<Pending | null> {
  if (redisConfig()) {
    const { result } = await redis(["GET", key(token)]);
    return result ? (JSON.parse(result as string) as Pending) : null;
  }
  const p = (await local())[id(token)];
  return p && p.until > Date.now() ? p : null;
}

/** True if this call was the one that removed it, so a double press counts once. */
export async function dropPending(token: string): Promise<boolean> {
  if (redisConfig()) return Number((await redis(["DEL", key(token)])).result) === 1;
  const data = await local();
  const had = id(token) in data;
  delete data[id(token)];
  await write(data);
  return had;
}
