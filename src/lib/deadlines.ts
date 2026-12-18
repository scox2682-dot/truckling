// Deadline math for the tracker. Pure functions, no imports, so they can be unit-tested with `node --test`.
// Every rule here is logged with its official source in docs/verification-log.md.

export type Status = "green" | "amber" | "brick" | "info";

export type TrackerInput = {
  usdot?: string; // digits; any letter suffix is ignored
  interstate: boolean; // UCR
  ifta: boolean; // qualified vehicles in 2+ jurisdictions
  hvut: boolean; // vehicles 55,000 lb taxable gross weight or more
  hvutFirstUseMonth?: number; // 1-12; month the vehicle was first used in the current tax period
  cdlDrivers: boolean; // employs CDL drivers (including yourself)
  lastQueryDate?: string; // YYYY-MM-DD of last Clearinghouse query
  done?: Record<string, boolean>; // key: `${id}:${YYYY-MM-DD}`
};

export type DeadlineCard = {
  id: "biennial" | "ucr" | "ifta" | "hvut" | "clearinghouse";
  title: string;
  due: string | null; // YYYY-MM-DD
  label: string; // human description of what's due
  status: Status;
  days: number | null; // days until due (negative = past)
  canMarkDone: boolean;
  doneKey: string | null;
  note?: string;
  link: { label: string; url: string };
};

// ---------- date helpers (calendar dates, no time zones) ----------
type D = { y: number; m: number; d: number }; // m is 1-12

export const lastDay = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();
const eom = (y: number, m: number): D => ({ y, m, d: lastDay(y, m) });
const toNum = (x: D) => Date.UTC(x.y, x.m - 1, x.d);
const cmp = (a: D, b: D) => toNum(a) - toNum(b);
export const iso = (x: D) => `${x.y}-${String(x.m).padStart(2, "0")}-${String(x.d).padStart(2, "0")}`;
export const parseIso = (s: string): D | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const x = { y: +m[1], m: +m[2], d: +m[3] };
  if (x.m < 1 || x.m > 12 || x.d < 1 || x.d > lastDay(x.y, x.m)) return null;
  return x;
};
export const daysBetween = (from: D, to: D) => Math.round((toNum(to) - toNum(from)) / 86400000);
const addDays = (x: D, n: number): D => {
  const t = new Date(toNum(x) + n * 86400000);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
};
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
export const monthName = (m: number) => MONTHS[m - 1];
export const pretty = (x: D) => `${monthName(x.m)} ${x.d}, ${x.y}`;

// ---------- the rules ----------

/** MCS-150 biennial update: last digit = month (0 = October), next-to-last digit odd/even = odd/even years. */
export function biennialSchedule(usdot: string) {
  const digits = (usdot || "").replace(/\D/g, "");
  if (digits.length < 2) return null;
  const last = +digits[digits.length - 1];
  const nextToLast = +digits[digits.length - 2];
  return { month: last === 0 ? 10 : last, oddYears: nextToLast % 2 === 1, digits };
}

export function biennialDates(usdot: string, today: D) {
  const s = biennialSchedule(usdot);
  if (!s) return null;
  let y = today.y;
  if ((y % 2 === 1) !== s.oddYears) y += 1;
  let next = eom(y, s.month);
  if (cmp(next, today) < 0) next = eom(y + 2, s.month);
  const prev = eom(next.y - 2, s.month);
  return { prev, next, schedule: s };
}

/** UCR: register and pay before January 1 of the registration year. */
export function ucrDates(today: D) {
  return { prev: eom(today.y - 1, 12), next: eom(today.y, 12) };
}

/** IFTA quarterly returns: Apr 30, Jul 31, Oct 31, Jan 31. */
export function iftaDates(today: D) {
  const list: { due: D; quarter: string }[] = [];
  for (const y of [today.y - 1, today.y, today.y + 1]) {
    list.push({ due: eom(y, 1), quarter: `Q4 ${y - 1}` });
    list.push({ due: eom(y, 4), quarter: `Q1 ${y}` });
    list.push({ due: eom(y, 7), quarter: `Q2 ${y}` });
    list.push({ due: eom(y, 10), quarter: `Q3 ${y}` });
  }
  const i = list.findIndex((q) => cmp(q.due, today) >= 0);
  return { prev: list[i - 1], next: list[i] };
}

/** Form 2290: tax period July 1–June 30. First used in July → due Aug 31. Otherwise last day of the following month. */
export function hvutDates(today: D, firstUseMonth = 7) {
  const periodStart = today.m >= 7 ? today.y : today.y - 1;
  const fm = firstUseMonth >= 1 && firstUseMonth <= 12 ? firstUseMonth : 7;
  const useYear = fm >= 7 ? periodStart : periodStart + 1;
  const thisPeriod = fm === 7 ? eom(periodStart, 8) : fm === 12 ? eom(useYear + 1, 1) : eom(useYear, fm + 1);
  const nextPeriod = eom(periodStart + 1, 8);
  return { thisPeriod, nextPeriod, periodStart };
}

/** Clearinghouse: query current drivers at least once within 365 days of the last query. */
export function clearinghouseDue(lastQuery: D) {
  return addDays(lastQuery, 365);
}

// ---------- status ----------
export function statusFor(days: number): Status {
  if (days < 0) return "brick";
  if (days <= 30) return "amber";
  return "green";
}

const BIENNIAL_PAUSE_START: D = { y: 2026, m: 6, d: 1 };

export function buildCards(input: TrackerInput, today: D): DeadlineCard[] {
  const cards: DeadlineCard[] = [];
  const done = input.done ?? {};

  // Shows the previous deadline if it was recent and not marked done; otherwise the next one.
  const pick = (id: DeadlineCard["id"], prev: D | undefined, next: D, lookbackDays: number) => {
    if (prev && cmp(prev, today) < 0 && daysBetween(prev, today) <= lookbackDays && !done[`${id}:${iso(prev)}`]) {
      return prev;
    }
    return next;
  };
  const card = (c: Omit<DeadlineCard, "days" | "status" | "doneKey" | "due"> & { dueD: D | null; status?: Status }): DeadlineCard => {
    const days = c.dueD ? daysBetween(today, c.dueD) : null;
    const { dueD, ...rest } = c;
    return {
      ...rest,
      due: dueD ? iso(dueD) : null,
      days,
      status: c.status ?? (days === null ? "info" : statusFor(days)),
      doneKey: dueD && c.canMarkDone ? `${c.id}:${iso(dueD)}` : null,
    };
  };

  // 1. MCS-150 biennial update
  const motus = { label: "Do it in Motus", url: "https://motus.dot.gov/" };
  if (input.usdot && biennialSchedule(input.usdot)) {
    const b = biennialDates(input.usdot, today)!;
    const due = pick("biennial", b.prev, b.next, 365);
    const paused = cmp(due, today) < 0 && cmp(due, BIENNIAL_PAUSE_START) >= 0;
    cards.push(
      card({
        id: "biennial",
        title: "MCS-150 biennial update",
        dueD: due,
        label: `Your schedule: every ${b.schedule.oddYears ? "odd" : "even"}-numbered year, by the end of ${monthName(b.schedule.month)}.`,
        canMarkDone: true,
        note: [
          "Required even if nothing changed. An update made in the 12 months before the due date counts.",
          paused
            ? "FMCSA has temporarily paused enforcement for biennial updates due on or after June 1, 2026. You can still file in Motus."
            : "",
          "Your Motus company account shows your official due date. If it's different, trust Motus.",
        ].filter(Boolean).join(" "),
        link: motus,
      }),
    );
  } else {
    cards.push(
      card({
        id: "biennial",
        title: "MCS-150 biennial update",
        dueD: null,
        label: "Enter your USDOT number to see your month and year.",
        canMarkDone: false,
        link: motus,
      }),
    );
  }

  // 2. UCR
  if (input.interstate) {
    const u = ucrDates(today);
    const due = pick("ucr", u.prev, u.next, 60);
    cards.push(
      card({
        id: "ucr",
        title: `UCR registration for ${due.y + 1}`,
        dueD: due,
        label: `Register and pay before January 1, ${due.y + 1}.`,
        canMarkDone: true,
        link: { label: "Register at ucr.gov", url: "https://www.ucr.gov/" },
      }),
    );
  }

  // 3. IFTA
  if (input.ifta) {
    const f = iftaDates(today);
    const prevDone = f.prev && done[`ifta:${iso(f.prev.due)}`];
    const usePrev = f.prev && !prevDone && cmp(f.prev.due, today) < 0 && daysBetween(f.prev.due, today) <= 60;
    const q = usePrev ? f.prev : f.next;
    cards.push(
      card({
        id: "ifta",
        title: `IFTA return, ${q.quarter}`,
        dueD: q.due,
        label: "File with your base state, even if you didn't drive that quarter.",
        note: "If the due date falls on a weekend or holiday, it moves to the next business day.",
        canMarkDone: true,
        link: { label: "Find your base state", url: "https://www.iftach.org/Carriers/" },
      }),
    );
  }

  // 4. Form 2290
  if (input.hvut) {
    const h = hvutDates(today, input.hvutFirstUseMonth);
    const thisDone = done[`hvut:${iso(h.thisPeriod)}`];
    const useThis = !thisDone && (cmp(h.thisPeriod, today) >= 0 || daysBetween(h.thisPeriod, today) <= 60);
    const due = useThis ? h.thisPeriod : h.nextPeriod;
    const period = due === h.nextPeriod ? h.periodStart + 1 : h.periodStart;
    cards.push(
      card({
        id: "hvut",
        title: `Form 2290, July ${period}–June ${period + 1}`,
        dueD: due,
        label: "Heavy vehicle use tax for trucks 55,000 lb or more.",
        note: "Based on the month your truck was first used on public highways in this tax year.",
        canMarkDone: true,
        link: { label: "IRS Trucking Tax Center", url: "https://www.irs.gov/businesses/small-businesses-self-employed/trucking-tax-center" },
      }),
    );
  }

  // 5. Clearinghouse
  if (input.cdlDrivers) {
    const lq = input.lastQueryDate ? parseIso(input.lastQueryDate) : null;
    cards.push(
      card({
        id: "clearinghouse",
        title: "Clearinghouse annual query",
        dueD: lq ? clearinghouseDue(lq) : null,
        label: lq
          ? "Query each current CDL driver at least once within 365 days of the last query."
          : "Enter the date of your last query to see when the next one is due.",
        note: "New hires need a pre-employment query before driving. Owner-operators query themselves through their C/TPA.",
        canMarkDone: false,
        link: { label: "Clearinghouse", url: "https://clearinghouse.fmcsa.dot.gov/" },
      }),
    );
  }

  return cards;
}

export function prettyIso(s: string) {
  const x = parseIso(s);
  return x ? pretty(x) : s;
}

/** All deadlines in the next `months` months, for the calendar download. */
export function upcomingEvents(input: TrackerInput, today: D, months = 12) {
  const end = { y: today.y + Math.floor((today.m - 1 + months) / 12), m: ((today.m - 1 + months) % 12) + 1, d: today.d };
  const inRange = (x: D) => cmp(x, today) >= 0 && cmp(x, end) <= 0;
  const ev: { date: D; title: string }[] = [];
  if (input.usdot && biennialSchedule(input.usdot)) {
    const b = biennialDates(input.usdot, today)!;
    if (inRange(b.next)) ev.push({ date: b.next, title: "MCS-150 biennial update due (Motus)" });
  }
  for (let y = today.y; y <= end.y; y++) {
    if (input.interstate && inRange(eom(y, 12))) ev.push({ date: eom(y, 12), title: `UCR ${y + 1} registration due before Jan 1` });
    if (input.hvut && inRange(eom(y, 8))) ev.push({ date: eom(y, 8), title: `Form 2290 due (tax year starting July ${y})` });
    if (input.ifta) {
      for (const [m, q] of [[1, `Q4 ${y - 1}`], [4, `Q1 ${y}`], [7, `Q2 ${y}`], [10, `Q3 ${y}`]] as const) {
        if (inRange(eom(y, m))) ev.push({ date: eom(y, m), title: `IFTA return due, ${q}` });
      }
    }
  }
  if (input.hvut && input.hvutFirstUseMonth && input.hvutFirstUseMonth !== 7) {
    const h = hvutDates(today, input.hvutFirstUseMonth);
    if (inRange(h.thisPeriod)) ev.push({ date: h.thisPeriod, title: "Form 2290 due (new truck this tax year)" });
  }
  if (input.cdlDrivers && input.lastQueryDate) {
    const lq = parseIso(input.lastQueryDate);
    if (lq && inRange(clearinghouseDue(lq))) ev.push({ date: clearinghouseDue(lq), title: "Clearinghouse annual query due" });
  }
  return ev.sort((a, b) => cmp(a.date, b.date));
}

/** A simple .ics calendar file (all-day events). */
export function toIcs(events: { date: D; title: string }[], stamp: string) {
  const fmt = (x: D) => `${x.y}${String(x.m).padStart(2, "0")}${String(x.d).padStart(2, "0")}`;
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Truckling//Deadline Tracker//EN", "CALSCALE:GREGORIAN"];
  events.forEach((e, i) => {
    const next = addDays(e.date, 1);
    lines.push(
      "BEGIN:VEVENT",
      `UID:${fmt(e.date)}-${i}@trucklinghq.com`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${fmt(e.date)}`,
      `DTEND;VALUE=DATE:${fmt(next)}`,
      `SUMMARY:${e.title.replace(/[,;]/g, " ")}`,
      "DESCRIPTION:Reminder from Truckling (independent guide). Check the official source before you file.",
      "BEGIN:VALARM", "TRIGGER:-P7D", "ACTION:DISPLAY", "DESCRIPTION:Due in 7 days", "END:VALARM",
      "END:VEVENT",
    );
  });
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

export function todayLocal(): D {
  const n = new Date();
  return { y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate() };
}
