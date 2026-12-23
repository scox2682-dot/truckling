// "Click to confirm" for email signups, so nobody can be added by someone else typing their address.
// Pure pieces only; unit-tested in tests/confirm.test.mts.

export const CONFIRM_DAYS = 7;
export const isToken = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f]{64}$/.test(v);

export type ListName = "subscribers" | "turbo-interest" | "news";
export type Pending = { email: string; saves: { list: ListName; record: Record<string, unknown> }[]; tally: string[] };

const WHAT: Record<ListName, string> = {
  subscribers: "deadline reminders",
  "turbo-interest": "news about Melange Turbo, a turbo business owned by Truckling's founder",
  news: "new guides and trucking updates",
};

export function confirmEmail(p: Pending, link: string) {
  return {
    subject: "Confirm your email for Truckling",
    text: [
      "Someone, hopefully you, asked Truckling to email this address about:",
      "",
      ...p.saves.map((s) => `- ${WHAT[s.list]}`),
      "",
      "To say yes, open this link and press the button:",
      link,
      "",
      `Didn't ask? Ignore this email. You won't be added, and we delete the request after ${CONFIRM_DAYS} days.`,
    ].join("\n"),
  };
}
