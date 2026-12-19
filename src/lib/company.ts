// What a signed-in visitor can save. Nothing else is accepted. Tested in tests/company.test.mts.
import { steps as checklist } from "../content/checklist.ts";

export const REMINDERS = ["ucr", "ifta", "hvut", "clearinghouse"] as const;
export type Company = { usdot: string; steps: string[]; reminders: string[] };

const SLUGS = checklist.map((s) => s.slug);
/** Keep only known values, once each, always in the same order. */
const pick = (allowed: readonly string[], v: unknown) => (Array.isArray(v) ? allowed.filter((a) => v.includes(a)) : []);

export function cleanCompany(v: unknown): Company {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  return {
    usdot: typeof o.usdot === "string" ? o.usdot.replace(/\D/g, "").slice(0, 8) : "",
    steps: pick(SLUGS, o.steps),
    reminders: pick(REMINDERS, o.reminders),
  };
}

/** First sign-in on a device: the account wins, but no finished step from either place is lost. */
export const mergeCompany = (local: Company, saved: Company): Company =>
  cleanCompany({ usdot: saved.usdot || local.usdot, steps: [...saved.steps, ...local.steps], reminders: saved.reminders });
