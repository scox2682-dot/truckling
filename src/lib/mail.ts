import "server-only";
import { createHmac } from "crypto";
import { nextReminders, reminderEmail, type Reminder } from "@/lib/reminders";
import { site } from "@/lib/site";
import { today } from "@/lib/storage";

/** The main switch. Until this is "on" in Vercel, nobody but the owner can be emailed. */
export const remindersOn = process.env.NEXT_PUBLIC_REMINDERS === "on";
export const mailReady = () => Boolean(process.env.RESEND_API_KEY && process.env.CRON_SECRET);

/** A scrambled stand-in for an email address, so addresses never go in links or in the record of what was sent. */
export const scramble = (email: string, use: "unsubscribe" | "sent") =>
  createHmac("sha256", process.env.CRON_SECRET!).update(`${use}|${email}`).digest("hex").slice(0, 40);

/** Sends one reminder through Resend. `once` stops the same email going out twice within a day. */
export async function sendReminder(to: string, r: Reminder, opts: { once?: string; test?: boolean } = {}) {
  const token = scramble(to, "unsubscribe");
  const mail = reminderEmail(r, today(), `${site.url}/unsubscribe?t=${token}`);
  const res = await fetch(`${process.env.RESEND_BASE_URL ?? "https://api.resend.com"}/emails`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      ...(opts.once ? { "Idempotency-Key": opts.once } : {}),
    },
    body: JSON.stringify({
      from: `${site.name} <reminders@${site.domain}>`,
      to,
      reply_to: site.contactEmail,
      ...mail,
      subject: (opts.test ? "Test: " : "") + mail.subject,
      headers: {
        "List-Unsubscribe": `<${site.url}/api/unsubscribe?t=${token}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Email error ${res.status}`);
}

/** The "click to confirm" email. Without an email key on your own computer, the link is printed instead. */
export async function sendConfirm(to: string, mail: { subject: string; text: string }) {
  if (!process.env.RESEND_API_KEY) {
    if (process.env.NODE_ENV === "production") throw new Error("Email is not set up");
    console.log(mail.text);
    return;
  }
  const res = await fetch(`${process.env.RESEND_BASE_URL ?? "https://api.resend.com"}/emails`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: `${site.name} <signup@${site.domain}>`, to, reply_to: site.contactEmail, ...mail }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Email error ${res.status}`);
}

/** The soonest real deadline, for the owner's test email. */
export const sampleReminder = () => nextReminders(today()).reduce((a, b) => (b.days < a.days ? b : a));
