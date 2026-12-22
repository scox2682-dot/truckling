"use client";

import { useState } from "react";
import { track } from "@/lib/ga";
import { FIRST_YEAR_LABEL, type FirstYearPlace } from "@/lib/news";
import Mascot from "./Mascot";

/** One email a month for people in their first year. Goes on the same list as "new guides and updates". */
export default function FirstYearSignup({ from }: { from: FirstYearPlace }) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ list: "first-year", email, consent: true, website, from }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setState("done");
        track("email_signup", { list: "first-year" });
      } else {
        setState("error");
        setMessage(data.error || "Something went wrong. Try again?");
      }
    } catch {
      setState("error");
      setMessage("Couldn't reach us. Check your connection and try again.");
    }
  }

  if (state === "done") {
    return (
      <div className="signup first-year card signup-done" role="status">
        <Mascot pose="thumbsUp" size={96} decorative />
        <div>
          <h2>10-4, you&apos;re on the list.</h2>
          <p>We&apos;ll email you when the next one is ready. Changed your mind? <a href="/unsubscribe">Unsubscribe</a> anytime.</p>
        </div>
      </div>
    );
  }

  return (
    <form className="signup first-year card" onSubmit={submit}>
      <h2>One email a month for your first year</h2>
      <p>Deadlines coming up, a real question from a trucker with the full answer, and scams to watch for.</p>
      <div className="first-year-row">
        <label className="field">
          <span>Email</span>
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={254} />
        </label>
        <button className="btn" type="submit" disabled={state === "sending"}>{state === "sending" ? "Saving…" : "Sign me up"}</button>
      </div>
      <label className="hp" aria-hidden="true">
        Website
        <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </label>
      {state === "error" && <p className="form-error" role="alert">{message}</p>}
      <p className="fine-muted">{FIRST_YEAR_LABEL} See our <a href="/privacy">privacy page</a>.</p>
    </form>
  );
}
