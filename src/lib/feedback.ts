import "server-only";
import { redis, redisConfig } from "@/lib/storage";
import type { Feedback } from "./forms.ts";

// Newest first. Only the owner's private page reads this.
const LIST = "truckling:feedback";
const SEEN = "truckling:feedback:seen"; // when the newest message on the owner's last visit was sent

export type SavedFeedback = Feedback & { at: string };

export async function saveFeedback(f: Feedback) {
  if (!redisConfig()) throw new Error("Storage is not connected");
  await redis(["LPUSH", LIST, JSON.stringify({ ...f, at: new Date().toISOString() })]);
}

export async function readFeedback() {
  const [list, seen] = await Promise.all([redis(["LRANGE", LIST, 0, -1]), redis(["GET", SEEN])]);
  const messages = ((list.result ?? []) as string[]).map((m) => JSON.parse(m) as SavedFeedback);
  const last = (seen.result as string | null) ?? "";
  return { messages, last, fresh: messages.filter((m) => m.at > last).length };
}

/** Remembers the newest message shown, so anything that arrives later counts as new. */
export async function markSeen(newest: string) {
  await redis(["SET", SEEN, newest]);
}
