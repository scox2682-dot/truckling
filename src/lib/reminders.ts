// Which reminder emails are due, and what they say. Pure functions, unit-tested in tests/reminders.test.mts.
// Only deadlines with a fixed date are emailed. The MCS-150 and Clearinghouse dates depend on details we don't store.
import { daysBetween, hvutDates, iftaDates, iso, parseIso, pretty, ucrDates } from "./deadlines.ts";
import { site } from "./site.ts";

export const EMAILED = ["ucr", "ifta", "hvut"] as const;
export type Emailed = (typeof EMAILED)[number];
export const emailedOnly = (items: unknown): Emailed[] => (Array.isArray(items) ? EMAILED.filter((e) => items.includes(e)) : []);

/** Days before a deadline when we write: about two weeks out, then once more in the last three days. */
export const STAGES = [14, 3] as const;

export type Reminder = { item: Emailed; due: string; days: number; stage: number | null };

/** The next date for each deadline. `stage` is null when it's too early to write. Ranges, not exact days, so a missed day catches up. */
export function nextReminders(todayIso: string): Reminder[] {
  const today = parseIso(todayIso)!;
  const h = hvutDates(today);
  const due = {
    ucr: ucrDates(today).next,
    ifta: iftaDates(today).next.due,
    hvut: daysBetween(today, h.thisPeriod) >= 0 ? h.thisPeriod : h.nextPeriod,
  };
  return EMAILED.map((item) => {
    const days = daysBetween(today, due[item]);
    return { item, due: iso(due[item]), days, stage: days <= STAGES[1] ? STAGES[1] : days <= STAGES[0] ? STAGES[0] : null };
  });
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function reminderEmail(r: Reminder, todayIso: string, unsubscribe: string) {
  const d = parseIso(r.due)!;
  const date = pretty(d);
  const weekday = new Date(Date.UTC(d.y, d.m - 1, d.d)).getUTCDay();
  const left = r.days === 0 ? "today" : r.days === 1 ? "tomorrow" : `in ${r.days} days`;
  const about = {
    ucr: {
      name: `UCR registration for ${d.y + 1}`,
      lines: [`Register and pay before January 1, ${d.y + 1}.`],
      file: { label: "Register at ucr.gov", url: "https://www.ucr.gov/" },
      read: { label: "UCR explained", url: `${site.url}/guides/ucr-explained` },
    },
    ifta: {
      name: `IFTA return, ${iftaDates(parseIso(todayIso)!).next.quarter}`,
      lines: [
        "File with your base state, even if you didn't drive that quarter.",
        ...(weekday === 0 || weekday === 6 ? [`${date} falls on a weekend, so the due date moves to the next business day. Filing early is still the safe move.`] : []),
      ],
      file: { label: "Find your base state", url: "https://www.iftach.org/Carriers/" },
      read: { label: "IFTA for first-timers", url: `${site.url}/guides/ifta-for-first-timers` },
    },
    hvut: {
      name: `Form 2290, July ${d.y}–June ${d.y + 1}`,
      lines: ["This is the heavy vehicle use tax for trucks 55,000 lb or more.", "This date is for trucks first used on public highways in July. Trucks first used in a later month have a later date."],
      file: { label: "IRS Trucking Tax Center", url: "https://www.irs.gov/businesses/small-businesses-self-employed/trucking-tax-center" },
      read: { label: "Check your date in the tracker", url: `${site.url}/tracker` },
    },
  }[r.item];
  const subject = `${about.name}: due ${left}`;
  const body = [`Dispatch here. Your ${about.name} is due ${left}, on ${date}.`, ...about.lines, "Already filed? Nice work. You can ignore this one."];
  const foot = [
    "Truckling is an independent guide. Not affiliated with FMCSA, USDOT or any government agency. We never file anything for you, and we never ask for your Social Security number, USDOT PIN or passwords.",
    "You're getting this because you asked for deadline reminders at trucklinghq.com.",
  ];
  return {
    subject,
    text: [...body, `${about.file.label}: ${about.file.url}`, `${about.read.label}: ${about.read.url}`, "--", ...foot, `Stop these reminders: ${unsubscribe}`].join("\n\n"),
    html: `<!doctype html><html lang="en"><body style="margin:0;background:#fbf5e9;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:#2b2b2b;font-size:16px;line-height:1.55">
<div style="max-width:560px;margin:0 auto;background:#fff;border-top:5px solid #e8682a;border-radius:12px;padding:24px">
<p style="margin:0 0 16px;font-size:20px;font-weight:bold;color:#0f5c5e">Truck<span style="color:#e8682a">ling</span></p>
${body.map((p) => `<p style="margin:0 0 14px">${esc(p)}</p>`).join("\n")}
<p style="margin:20px 0"><a href="${esc(about.file.url)}" style="display:inline-block;background:#0f5c5e;color:#fff;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:24px">${esc(about.file.label)}</a></p>
<p style="margin:0"><a href="${esc(about.read.url)}" style="color:#0f5c5e">${esc(about.read.label)}</a></p>
</div>
<div style="max-width:560px;margin:16px auto 0;font-size:13px;color:#5c5c5c">
${foot.map((p) => `<p style="margin:0 0 10px">${esc(p)}</p>`).join("\n")}
<p style="margin:0"><a href="${esc(unsubscribe)}" style="color:#5c5c5c">Stop these reminders</a></p>
</div></body></html>`,
  };
}
