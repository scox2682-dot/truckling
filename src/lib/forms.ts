// Checks for what people type into our forms. Pure functions, unit-tested in tests/forms.test.mts.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const cleanEmail = (v: unknown): string | null => {
  const s = typeof v === "string" ? v.trim().toLowerCase() : "";
  return s && s.length <= 254 && EMAIL.test(s) ? s : null;
};

/** Hidden field that real people never see. If it's filled in, it's a bot. */
export const isBot = (body: Record<string, unknown>) => typeof body.website === "string" && body.website.trim() !== "";
