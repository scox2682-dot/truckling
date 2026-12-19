"use server";

import { mailReady, sampleReminder, sendReminder } from "@/lib/mail";
import { ownerOnly } from "@/lib/owner";

/** Emails the next real reminder to the owner, and nobody else. */
export async function sendTest(): Promise<string> {
  const owner = await ownerOnly();
  if (!mailReady()) return "Email isn't connected yet.";
  try {
    await sendReminder(owner, sampleReminder(), { test: true });
    return "Sent. Check your inbox, and your spam folder.";
  } catch (e) {
    return `That didn't send. ${e instanceof Error ? e.message : ""}`;
  }
}
