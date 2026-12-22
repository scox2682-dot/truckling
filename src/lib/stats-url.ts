// What page address our visit counter may see. Pure function, unit-tested in tests/stats-url.test.mts.

const KEEP = ["utm_source", "utm_medium", "utm_campaign"];
// A short, plain word like "jan-2027". Five or more digits in a row could be a USDOT, MC or phone number, so those are dropped.
const PLAIN = /^(?!.*\d{5})(?=.*[a-z])[a-z0-9_-]{1,32}$/i;

/** Drops everything after "?" except our own link tags, so USDOT numbers and unsubscribe codes never reach the stats. */
export function statsUrl(url: string): string {
  const [page, ...rest] = url.split("#")[0].split("?");
  const given = new URLSearchParams(rest.join("?"));
  const kept = new URLSearchParams();
  for (const k of KEEP) {
    const v = given.get(k);
    if (v && PLAIN.test(v)) kept.set(k, v);
  }
  const tags = kept.toString();
  return tags ? `${page}?${tags}` : page;
}
