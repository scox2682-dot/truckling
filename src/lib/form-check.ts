// The daily form test: what it sends, and how the answers are read. Pure functions, unit-tested in tests/form-check.test.mts.

export type CheckState = "ok" | "broken" | "unknown";
export type CheckResult = { name: string; state: CheckState; note: string };

/** Resend's own test inbox: it accepts mail and nobody reads it. */
export const TEST_INBOX = "delivered@resend.dev";

export const SAMPLES = [
  {
    name: "Turbo quote form",
    path: "/api/quote",
    body: { name: "Form Test", phone: "555-010-0100", email: "", engine: "Daily form test", partNumber: "", problem: "Automatic test. Not a real request.", urgency: "unsure", quantity: 1, state: "AZ", zip: "85001", notes: "", found: "", website: "", t: 60_000 },
  },
  {
    name: "Monthly email signup",
    path: "/api/subscribe",
    body: { list: "first-year", email: "form-test@example.com", consent: true, from: "home-page", website: "" },
  },
  {
    name: "Deadline reminder signup",
    path: "/api/subscribe",
    body: { list: "reminders", email: "form-test@example.com", consent: true, news: false, items: ["ucr"], website: "" },
  },
] as const;

/** Reads one answer. If we were kept from asking (no answer, or turned away at the door), that's "unknown", never "ok". */
export function readAnswer(name: string, status: number | null, body: unknown): CheckResult {
  const b = body && typeof body === "object" ? (body as Record<string, unknown>) : null;
  if (status === null) return { name, state: "unknown", note: "The test couldn't reach the site." };
  if (!b && (status === 401 || status === 403 || status === 429)) return { name, state: "unknown", note: `The test was turned away before it reached the form (${status}).` };
  if (status !== 200 || !b || b.ok !== true) return { name, state: "broken", note: `The form answered with an error (${status}${typeof b?.error === "string" ? ": " + b.error : ""}).` };
  if (b.check !== true) return { name, state: "unknown", note: "The site didn't treat this as a test, so the result can't be trusted." };
  if (b.saved !== true) return { name, state: "broken", note: "The form said OK, but nothing was saved." };
  if (b.emailed === false) return { name, state: "broken", note: "The request saves, but the email about it couldn't be sent." };
  return { name, state: "ok", note: "" };
}

export const overall = (r: CheckResult[]): CheckState =>
  r.some((x) => x.state === "broken") ? "broken" : !r.length || r.some((x) => x.state === "unknown") ? "unknown" : "ok";
