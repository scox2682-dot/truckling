// The copy of a visitor's details kept in their own browser. Works with or without an account.
import { cleanCompany, type Company } from "./company.ts";

const STEPS = "truckling-steps-v1";
const TRACKER = "truckling-tracker-v1";
const ACCOUNT = "truckling-account"; // which account this browser is linked to, if any

/** Fired after someone changes something here. */
export const CHANGED = "truckling-changed";
/** Fired after details arrive from their account. */
export const SYNCED = "truckling-synced";

const read = (key: string) => {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
};
const parse = (text: string) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

export const linkedAccount = () => read(ACCOUNT);
export const signedInHere = () => Boolean(linkedAccount());
export const linkAccount = (id: string) => localStorage.setItem(ACCOUNT, id);
export const unlinkAccount = () => localStorage.removeItem(ACCOUNT);

export const readSteps = () => read(STEPS);
export const stepsFrom = (text: string): string[] => cleanCompany({ steps: parse(text) }).steps;
export function setStep(slug: string, done: boolean) {
  const now = stepsFrom(readSteps()).filter((s) => s !== slug);
  localStorage.setItem(STEPS, JSON.stringify(done ? [...now, slug] : now));
  window.dispatchEvent(new Event(CHANGED));
}

export function readCompany(): Company {
  const t = parse(read(TRACKER)) ?? {};
  return cleanCompany({
    usdot: t.usdot,
    steps: parse(readSteps()),
    reminders: [t.interstate !== false && "ucr", t.ifta && "ifta", t.hvut && "hvut", t.cdlDrivers && "clearinghouse"],
  });
}

export function writeCompany(c: Company) {
  const t = parse(read(TRACKER)) ?? {};
  const has = (id: string) => c.reminders.includes(id);
  const sameNumber = String(t.usdot ?? "").replace(/\D/g, "") === c.usdot;
  localStorage.setItem(
    TRACKER,
    JSON.stringify({
      ...t,
      usdot: sameNumber ? (t.usdot ?? "") : c.usdot,
      done: sameNumber ? (t.done ?? {}) : {}, // "filed" marks belong to the old number
      interstate: has("ucr"),
      ifta: has("ifta"),
      hvut: has("hvut"),
      cdlDrivers: has("clearinghouse"),
    }),
  );
  localStorage.setItem(STEPS, JSON.stringify(c.steps));
  window.dispatchEvent(new Event(SYNCED));
}

export function clearCompany() {
  for (const k of [STEPS, TRACKER, ACCOUNT]) localStorage.removeItem(k);
  window.dispatchEvent(new Event(SYNCED));
}
