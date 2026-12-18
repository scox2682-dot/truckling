"use client";

import { useState } from "react";
import Mascot from "./Mascot";

export default function SignupForm({ items }: { items: string[] }) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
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
        body: JSON.stringify({ email, consent, items, website }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setState("done");
        (window as unknown as { plausible?: (e: string) => void }).plausible?.("Email Signup");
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
      <div className="signup card signup-done">
        <Mascot pose="thumbsUp" size={110} decorative />
        <div>
          <h3>10-4, you&apos;re on the list.</h3>
          <p>We&apos;ll email you before your deadlines once reminders start. Want off the list? Just email us.</p>
        </div>
      </div>
    );
  }

  return (
    <form className="signup card" onSubmit={submit}>
      <h3>Get deadline reminders</h3>
      <p>We&apos;ll send a heads-up before the dates above. Email only. No spam, no sales calls.</p>
      <label className="field">
        <span>Email</span>
        <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={254} />
      </label>
      <label className="hp" aria-hidden="true">
        Website
        <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </label>
      <label className="check">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required />
        <span>Yes, email me deadline reminders. I can ask to be removed anytime.</span>
      </label>
      <button className="btn" type="submit" disabled={state === "sending"}>
        {state === "sending" ? "Saving…" : "Remind me"}
      </button>
      {state === "error" && <p className="form-error" role="alert">{message}</p>}
      <p className="fine-muted">We store your email and which reminders you want. Nothing else. See our <a href="/privacy">privacy page</a>.</p>
    </form>
  );
}
