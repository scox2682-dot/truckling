"use client";

import { useEffect, useMemo, useState } from "react";
import {
  buildCards, monthName, prettyIso, toIcs, todayLocal, upcomingEvents, biennialSchedule,
  type DeadlineCard, type TrackerInput,
} from "@/lib/deadlines";
import { CHANGED, SYNCED, signedInHere } from "@/lib/company-local";
import { count } from "@/lib/count";
import SignupForm from "./SignupForm";
import { emailedOnly } from "@/lib/reminders";

const STORE_KEY = "truckling-tracker-v1";

const DEFAULTS: TrackerInput = {
  usdot: "",
  interstate: true,
  ifta: false,
  hvut: false,
  hvutFirstUseMonth: 7,
  cdlDrivers: false,
  lastQueryDate: "",
  done: {},
};

const STATUS_TEXT = { green: "On track", amber: "Due soon", brick: "Past due", info: "Needs info" } as const;

function daysText(c: DeadlineCard) {
  if (c.days === null) return "";
  if (c.days === 0) return "Due today";
  if (c.days > 0) return `${c.days} day${c.days === 1 ? "" : "s"} left`;
  return `${-c.days} day${c.days === -1 ? "" : "s"} past`;
}

export default function Tracker() {
  const [input, setInput] = useState<TrackerInput>(DEFAULTS);
  const [loaded, setLoaded] = useState(false);

  const [synced, setSynced] = useState(false);

  // Everything stays in this browser, unless the visitor signs in. Then their USDOT number and
  // reminder choices are also saved to their account (see CompanySync).
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY) ?? "{}");
      // The lookup page links here with ?usdot=. "Filed" marks belong to the old number, so drop them if it changed.
      const linked = new URLSearchParams(window.location.search).get("usdot")?.replace(/\D/g, "").slice(0, 8);
      const fromLink = linked && linked !== saved.usdot ? { usdot: linked, done: {} } : {};
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reading saved browser data on first load
      setInput({ ...DEFAULTS, ...saved, ...fromLink });
    } catch {}
    setSynced(signedInHere());
    setLoaded(true);
  }, []);
  useEffect(() => {
    const reload = () => {
      try {
        setInput({ ...DEFAULTS, ...JSON.parse(localStorage.getItem(STORE_KEY) ?? "{}") });
      } catch {}
      setSynced(signedInHere());
    };
    window.addEventListener(SYNCED, reload);
    return () => window.removeEventListener(SYNCED, reload);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(STORE_KEY, JSON.stringify(input));
    window.dispatchEvent(new Event(CHANGED));
  }, [input, loaded]);

  const today = useMemo(() => (loaded ? todayLocal() : null), [loaded]);
  const cards = useMemo(() => {
    if (!today) return [];
    return buildCards(input, today).sort((a, b) => {
      if (a.due === null) return 1;
      if (b.due === null) return -1;
      return a.due.localeCompare(b.due);
    });
  }, [input, today]);

  const set = <K extends keyof TrackerInput>(k: K, v: TrackerInput[K]) => {
    count("tracker_used"); // just "someone used it", never what they typed
    setInput((s) => ({ ...s, [k]: v }));
  };
  const markDone = (key: string) => setInput((s) => ({ ...s, done: { ...s.done, [key]: true } }));
  const usdotSchedule = input.usdot ? biennialSchedule(input.usdot) : null;

  const downloadIcs = () => {
    if (!today) return;
    count("calendar_download");
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
    const blob = new Blob([toIcs(upcomingEvents(input, today), stamp)], { type: "text/calendar" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "truckling-deadlines.ics";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="tracker">
      <form className="tracker-form card" onSubmit={(e) => e.preventDefault()} aria-label="Your details">
        <h2>Your details</h2>
        <label className="field">
          <span>USDOT number</span>
          <input
            inputMode="numeric"
            autoComplete="off"
            placeholder="e.g. 1234567"
            value={input.usdot}
            maxLength={20}
            onChange={(e) => set("usdot", e.target.value)}
          />
          <small>
            {usdotSchedule
              ? `Biennial update: ${usdotSchedule.oddYears ? "odd" : "even"} years, by the end of ${monthName(usdotSchedule.month)}.`
              : "Letters at the end (like BCF) are fine. We only use the digits."}
          </small>
        </label>

        <fieldset>
          <legend>What applies to you?</legend>
          <label className="check">
            <input type="checkbox" checked={input.interstate} onChange={(e) => set("interstate", e.target.checked)} />
            <span>I haul across state lines (interstate)</span>
          </label>
          <label className="check">
            <input type="checkbox" checked={input.ifta} onChange={(e) => set("ifta", e.target.checked)} />
            <span>I run IFTA trucks in 2+ states <small>(over 26,000 lb, or 3+ axles)</small></span>
          </label>
          <label className="check">
            <input type="checkbox" checked={input.hvut} onChange={(e) => set("hvut", e.target.checked)} />
            <span>I have a truck at 55,000 lb or more <small>(Form 2290)</small></span>
          </label>
          {input.hvut && (
            <label className="field sub">
              <span>Month it first hit the road this tax year</span>
              <select value={input.hvutFirstUseMonth} onChange={(e) => set("hvutFirstUseMonth", Number(e.target.value))}>
                {[7, 8, 9, 10, 11, 12, 1, 2, 3, 4, 5, 6].map((m) => (
                  <option key={m} value={m}>
                    {monthName(m)}
                    {m === 7 ? " (or running since before July)" : ""}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="check">
            <input type="checkbox" checked={input.cdlDrivers} onChange={(e) => set("cdlDrivers", e.target.checked)} />
            <span>I employ CDL drivers <small>(including myself)</small></span>
          </label>
          {input.cdlDrivers && (
            <label className="field sub">
              <span>Date of your last Clearinghouse query</span>
              <input type="date" value={input.lastQueryDate} onChange={(e) => set("lastQueryDate", e.target.value)} />
            </label>
          )}
        </fieldset>
        <p className="fine-muted">{synced
            ? "Your USDOT number and choices save to your account. Dates and \u201cfiled\u201d marks stay in this browser."
            : "Saved only in this browser."}{" "}
          We never ask for your PIN or passwords.</p>
      </form>

      <div className="tracker-results" aria-live="polite">
        {!loaded && <p className="fine-muted">Loading your calendar…</p>}
        {cards.map((c) => (
          <article key={c.id} className={`status-card status-${c.status}`}>
            <div className="status-top">
              <span className={`chip chip-${c.status}`}>{STATUS_TEXT[c.status]}</span>
              <span className="days">{daysText(c)}</span>
            </div>
            <h3>{c.title}</h3>
            {c.due && <p className="due">Due {prettyIso(c.due)}</p>}
            <p>{c.label}</p>
            {c.note && <p className="fine-muted">{c.note}</p>}
            <div className="card-actions">
              <a href={c.link.url} target="_blank" rel="noopener noreferrer">{c.link.label} ↗</a>
              {c.doneKey && (c.status === "brick" || c.status === "amber") && (
                <button type="button" className="link-btn" onClick={() => markDone(c.doneKey!)}>
                  I&apos;ve filed this one
                </button>
              )}
            </div>
          </article>
        ))}
        {loaded && (
          <div className="tracker-tools">
            <button type="button" className="btn btn-ghost" onClick={downloadIcs}>
              Add the next 12 months to my calendar
            </button>
            {Object.keys(input.done ?? {}).length > 0 && (
              <button type="button" className="link-btn" onClick={() => set("done", {})}>
                Reset &ldquo;filed&rdquo; marks
              </button>
            )}
          </div>
        )}
        {loaded && emailedOnly(cards.map((c) => c.id)).length > 0 && <SignupForm items={emailedOnly(cards.map((c) => c.id))} />}
      </div>
    </div>
  );
}
