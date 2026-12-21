"use client";

import { useEffect, useRef, useState } from "react";
import { count } from "@/lib/count";
import { track } from "@/lib/ga";
import { FOUND, MAX_QUANTITY, MAX_TEXT, STATES, URGENCY } from "@/lib/quote";
import { readArrival } from "./ArrivalNote";
import Mascot from "./Mascot";

export default function QuoteForm() {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const done = useRef<HTMLDivElement>(null);
  const opened = useRef(0); // when the form appeared, for the too-fast check
  useEffect(() => {
    opened.current = Date.now();
  }, []);
  useEffect(() => {
    if (state === "done") done.current?.scrollIntoView({ block: "center" });
  }, [state]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    const body = JSON.stringify({ ...fields, source: readArrival() ?? {}, t: Date.now() - opened.current });
    setState("sending");
    try {
      const res = await fetch("/api/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        count("quote_request");
        // Only the "how did you find us" choice goes to analytics. Never anything typed.
        track("quote_request", { found: typeof fields.found === "string" && fields.found ? fields.found : "not_said" });
        return setState("done");
      }
      setError(data.error || "Something went wrong. Try again?");
    } catch {
      setError("Couldn't reach us. Check your connection and try again.");
    }
    setState("error");
  }

  if (state === "done") {
    return (
      <div className="signup card signup-done" role="status" ref={done}>
        <Mascot pose="thumbsUp" size={110} decorative />
        <div>
          <h3>10-4, request sent.</h3>
          <p>Thanks. We&apos;ll get back to you with a quote. Keep an eye on your phone or email.</p>
        </div>
      </div>
    );
  }

  return (
    <form className="signup card quote-form" onSubmit={submit}>
      <label className="field">
        <span>Your name</span>
        <input name="name" required maxLength={100} autoComplete="name" />
      </label>
      <div className="field-pair">
        <label className="field">
          <span>Phone</span>
          <input type="tel" name="phone" maxLength={30} autoComplete="tel" />
        </label>
        <label className="field">
          <span>Email</span>
          <input type="email" name="email" maxLength={254} autoComplete="email" />
        </label>
      </div>
      <p className="fine-muted field-note">Add at least one, so we can reach you.</p>
      <label className="field">
        <span>Engine make, model and year</span>
        <input name="engine" required maxLength={120} placeholder="For example: Cummins X15, 2019" />
      </label>
      <label className="field">
        <span>Turbo part number (if you have it)</span>
        <input name="partNumber" maxLength={60} />
        <small>
          Look for a metal tag riveted to the turbo housing. The part number is usually printed on it. If you can&apos;t find
          it, leave this blank.
        </small>
      </label>
      <label className="field">
        <span>What&apos;s going wrong?</span>
        <textarea name="problem" required rows={3} maxLength={MAX_TEXT} placeholder="Smoke, whine, low power, oil leak…" />
      </label>
      <label className="field">
        <span>Is the turbo bad, or is the truck down?</span>
        <select name="urgency" required defaultValue="">
          <option value="" disabled>Choose one</option>
          {Object.entries(URGENCY).map(([v, label]) => <option key={v} value={v}>{label}</option>)}
        </select>
      </label>
      <div className="field-pair">
        <label className="field">
          <span>How many</span>
          <input type="number" name="quantity" min={1} max={MAX_QUANTITY} defaultValue={1} required />
        </label>
        <label className="field">
          <span>Ship-to state</span>
          <select name="state" required defaultValue="">
            <option value="" disabled>Choose</option>
            {STATES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Ship-to ZIP</span>
          <input name="zip" required inputMode="numeric" pattern="\d{5}(-\d{4})?" maxLength={10} autoComplete="postal-code" />
        </label>
      </div>
      <label className="field">
        <span>Notes (optional)</span>
        <textarea name="notes" rows={2} maxLength={MAX_TEXT} />
      </label>
      <label className="field">
        <span>How did you find us?</span>
        <select name="found" defaultValue="">
          <option value="">Choose one (optional)</option>
          {FOUND.map((f) => <option key={f}>{f}</option>)}
        </select>
      </label>
      <label className="hp" aria-hidden="true">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <p className="fine-muted">Please don&apos;t include card numbers, Social Security numbers or passwords. We never take payment on this site.</p>
      <button className="btn" type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Ask for a quote"}</button>
      {state === "error" && <p className="form-error" role="alert">{error}</p>}
      <p className="fine-muted">
        We get what you type here by email, plus which site sent you to Truckling and the first page you opened. See our{" "}
        <a href="/privacy#quotes">privacy page</a>.
      </p>
    </form>
  );
}
