// Checks for what people type into our forms. Pure functions, unit-tested in tests/forms.test.mts.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const cleanEmail = (v: unknown): string | null => {
  const s = typeof v === "string" ? v.trim().toLowerCase() : "";
  return s && s.length <= 254 && EMAIL.test(s) ? s : null;
};

/** Hidden field that real people never see. If it's filled in, it's a bot. */
export const isBot = (body: Record<string, unknown>) => typeof body.website === "string" && body.website.trim() !== "";

export const ROLES = ["Starting a trucking company", "Owner-operator", "Small fleet", "Dispatcher", "Other"] as const;
export const MAX_FEEDBACK = 2000;
export type Feedback = { role: string; message: string; email: string };

/** Tidies the feedback form, or says what to fix. Keeps only these three things. */
export function cleanFeedback(body: Record<string, unknown>): Feedback | { error: string } {
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (message.length < 2) return { error: "Please write a message first." };
  if (message.length > MAX_FEEDBACK) return { error: `That's a long one. Please keep it under ${MAX_FEEDBACK} characters.` };
  const typed = typeof body.email === "string" && body.email.trim() !== "";
  const email = cleanEmail(body.email);
  if (typed && !email) return { error: "That email doesn't look right. Fix it, or leave it blank." };
  return { message, email: email ?? "", role: ROLES.find((r) => r === body.role) ?? "" };
}
