// Compares a carrier's answers with what brokers publish. Pure functions, so they can be unit-tested.
import type { Broker } from "../content/brokers.ts";
import { daysBetween, iso, lastDay, parseIso } from "./deadlines.ts";

type Day = NonNullable<ReturnType<typeof parseIso>>;

export type Answers = {
  activeSince: string; // YYYY-MM-DD, the day authority last became active. "" if it isn't active yet
  auto: number; // dollars of auto liability
  cargo: number; // dollars of cargo insurance
  general: boolean; // $1 million general liability
  rating: "none" | "satisfactory" | "conditional" | "unsatisfactory";
};

export type Match = {
  broker: Broker;
  status: "meets" | "ask" | "wait" | "fix";
  readyOn: string | null; // the day the wait is over, if that's still ahead
  daysLeft: number | null;
  needs: string[]; // what to change, besides waiting
};

/** The first day the wait is met. Month counts that don't exist (like February 31) use the month's last day. */
export function waitOver(since: Day, wait: NonNullable<Broker["wait"]>): Day {
  if ("days" in wait) {
    const t = new Date(Date.UTC(since.y, since.m - 1, since.d + wait.days));
    return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
  }
  const months = since.m - 1 + wait.months;
  const y = since.y + Math.floor(months / 12);
  const m = (months % 12) + 1;
  return { y, m, d: Math.min(since.d, lastDay(y, m)) };
}

const money = (n: number) => (n >= 1_000_000 ? `$${n / 1_000_000} million` : `$${n.toLocaleString("en-US")}`);

export function matchBroker(b: Broker, a: Answers, today: Day): Match {
  const needs: string[] = [];
  if (b.auto && a.auto < b.auto) needs.push(`${money(b.auto)} in auto liability`);
  if (b.cargo && a.cargo < b.cargo) needs.push(`${money(b.cargo)} in cargo insurance`);
  if (b.general && !a.general) needs.push("$1 million in general liability");
  if (b.noConditional && (a.rating === "conditional" || a.rating === "unsatisfactory")) needs.push("A better safety rating");

  const since = parseIso(a.activeSince);
  if (!since || daysBetween(today, since) > 0) needs.unshift("Active authority");
  let readyOn: string | null = null;
  let daysLeft: number | null = null;
  if (since && b.wait) {
    const over = waitOver(since, b.wait);
    const left = daysBetween(today, over);
    if (left > 0) [readyOn, daysLeft] = [iso(over), left];
  }
  const status = needs.length ? "fix" : readyOn ? "wait" : b.askFirst ? "ask" : "meets";
  return { broker: b, status, readyOn, daysLeft, needs };
}

const ORDER = { meets: 0, ask: 1, wait: 2, fix: 3 } as const;

/** Best matches first. Waits are sorted by which one ends soonest. */
export const matchAll = (list: Broker[], a: Answers, today: Day): Match[] =>
  list
    .map((b) => matchBroker(b, a, today))
    .sort((x, y) => ORDER[x.status] - ORDER[y.status] || (x.daysLeft ?? 0) - (y.daysLeft ?? 0));
