"use client";

import { useEffect, useRef, useState } from "react";
import { brokers } from "@/content/brokers";
import { matchAll, type Answers, type Match } from "@/lib/broker-match";
import { count } from "@/lib/count";
import { daysBetween, parseIso, prettyIso, todayLocal } from "@/lib/deadlines";

const CHIP = {
  meets: { color: "green", text: "You meet their list" },
  ask: { color: "info", text: "Ask first" },
  wait: { color: "amber", text: "Not yet" },
  fix: { color: "brick", text: "Something's missing" },
} as const;

const START: Answers = { activeSince: "", auto: 0, cargo: 0, general: false, rating: "none" };

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

function Card({ m }: { m: Match }) {
  const b = m.broker;
  const chip = CHIP[m.status];
  return (
    <article className={`status-card status-${chip.color}`}>
      <div className="status-top">
        <span className={`chip chip-${chip.color}`}>{chip.text}</span>
        {m.daysLeft !== null && <span className="days">{plural(m.daysLeft, "day")} to go</span>}
      </div>
      <h3>{b.name}</h3>
      {m.readyOn && <p className="due">You&apos;ll have enough time in on {prettyIso(m.readyOn)}</p>}
      {m.needs.length > 0 && (
        <>
          <p>What they want that you don&apos;t have yet:</p>
          <ul>{m.needs.map((n) => <li key={n}>{n}</li>)}</ul>
        </>
      )}
      {b.askFirst && <p>{b.askFirst}</p>}
      <p className="fine-muted">Time they want: {b.waitText}.{b.note && ` ${b.note}`}</p>
      <div className="card-actions">
        <a href={b.url} target="_blank" rel="noopener noreferrer">See {b.name}&apos;s page ↗</a>
      </div>
    </article>
  );
}

export default function BrokerMatch() {
  const [a, setA] = useState<Answers>(START);
  const [notYet, setNotYet] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState<Match[] | null>(null);
  const top = useRef<HTMLDivElement>(null);

  // On a phone the results sit below the form, so bring them into view.
  useEffect(() => {
    if (results && top.current && top.current.getBoundingClientRect().top > window.innerHeight / 2) top.current.scrollIntoView();
  }, [results]);

  // Changing an answer clears the old results, so they never show for the wrong answers.
  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => {
    setA((s) => ({ ...s, [k]: v }));
    setResults(null);
    setError("");
  };

  const check = (e: React.FormEvent) => {
    e.preventDefault();
    const today = todayLocal();
    const since = parseIso(a.activeSince);
    if (!notYet && (!since || since.y < 1935)) return setError("Enter the date your authority became active, or check the box if it isn't active yet.");
    if (!notYet && since && daysBetween(today, since) > 0) return setError("That date hasn't happened yet. If your authority isn't active, check the box instead.");
    count("broker_check"); // just "someone used it", never what they picked
    setResults(matchAll(brokers, notYet ? { ...a, activeSince: "" } : a, today));
  };

  const n = (s: Match["status"]) => results?.filter((m) => m.status === s).length ?? 0;

  return (
    <div className="tracker">
      <form className="tracker-form card" onSubmit={check} noValidate aria-label="Your company">
        <h2>Your company</h2>
        <label className="field">
          <span>When did your authority become active?</span>
          <input type="date" value={a.activeSince} disabled={notYet} aria-describedby="since-help" onChange={(e) => set("activeSince", e.target.value)} />
          <small id="since-help">If you lost it and got it back, use the date it came back.</small>
        </label>
        <label className="check">
          <input type="checkbox" checked={notYet} onChange={(e) => { setNotYet(e.target.checked); setResults(null); setError(""); }} />
          <span>It isn&apos;t active yet</span>
        </label>
        <label className="field">
          <span>Auto liability insurance</span>
          <select value={a.auto} onChange={(e) => set("auto", Number(e.target.value))}>
            <option value={0}>None yet, or not sure</option>
            <option value={300000}>Less than $750,000</option>
            <option value={750000}>$750,000 or more, but under $1 million</option>
            <option value={1000000}>$1 million or more</option>
          </select>
        </label>
        <label className="field">
          <span>Cargo insurance</span>
          <select value={a.cargo} onChange={(e) => set("cargo", Number(e.target.value))}>
            <option value={0}>None yet, or not sure</option>
            <option value={50000}>Less than $100,000</option>
            <option value={100000}>$100,000 or more</option>
          </select>
        </label>
        <label className="check">
          <input type="checkbox" checked={a.general} onChange={(e) => set("general", e.target.checked)} />
          <span>I have $1 million in general liability <small>(separate from auto liability)</small></span>
        </label>
        <label className="field">
          <span>FMCSA safety rating</span>
          <select value={a.rating} onChange={(e) => set("rating", e.target.value as Answers["rating"])}>
            <option value="none">No rating yet</option>
            <option value="satisfactory">Satisfactory</option>
            <option value="conditional">Conditional</option>
            <option value="unsatisfactory">Unsatisfactory</option>
          </select>
          <small>Most new companies don&apos;t have one.</small>
        </label>
        <button type="submit" className="btn">Check the brokers</button>
        {error && <p className="form-error" role="alert">{error}</p>}
        <p className="fine-muted">We don&apos;t save your answers or ask who you are.</p>
      </form>

      <div className="tracker-results" aria-live="polite" ref={top} style={{ scrollMarginTop: 110 }}>
        {!results && <p>Fill in your details and we&apos;ll compare them with what {brokers.length} companies list on their websites.</p>}
        {results && (
          <div className="notice">
            <strong>
              {n("meets") ? `You meet what ${plural(n("meets"), "company lists", "companies list")}.` : notYet ? "First, get your authority active. Here's what else you'll need." : "You don't meet a full list yet."}
            </strong>{" "}
            {n("ask") > 0 && `${plural(n("ask"), "more is", "more are")} worth a call. `}
            {n("wait") > 0 && `${plural(n("wait"), "other just needs", "others just need")} more time. `}
            {!notYet && "This doesn't mean you're approved. Each one still does its own checks."}
          </div>
        )}
        {results?.map((m) => <Card key={m.broker.name} m={m} />)}
      </div>
    </div>
  );
}
