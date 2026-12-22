// Counts visits that come from links in our monthly email. Pure function, unit-tested in tests/email-visit.test.mts.

// One tag per monthly email, like "jan-2027". Nothing else is accepted, so nobody can fill the count with made-up names.
const TAG = /^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)-20\d\d$/;

export const emailTag = (v: string | null) => (v && TAG.test(v) ? v : null);

/** The email's tag, when the address belongs to a link in one of our emails. */
export function emailVisit(search: string): string | null {
  const q = new URLSearchParams(search);
  return q.get("utm_medium") === "email" ? emailTag(q.get("utm_campaign")) : null;
}
