"use client";

import { useState } from "react";
import { MAX_FEEDBACK, ROLES } from "@/lib/forms";
import Mascot from "./Mascot";

export default function FeedbackForm() {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)));
    setState("sending");
    try {
      const res = await fetch("/api/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) return setState("done");
      setError(data.error || "Something went wrong. Try again?");
    } catch {
      setError("Couldn't reach us. Check your connection and try again.");
    }
    setState("error");
  }

  if (state === "done") {
    return (
      <div className="signup card signup-done" role="status">
        <Mascot pose="thumbsUp" size={110} decorative />
        <div>
          <h3>10-4, message received.</h3>
          <p>Thanks for helping shape Truckling. If you left your email and asked a question, Sam can write back.</p>
        </div>
      </div>
    );
  }

  return (
    <form className="signup card" onSubmit={submit}>
      <label className="field">
        <span>What best describes you?</span>
        <select name="role" defaultValue="">
          <option value="">Choose one (optional)</option>
          {ROLES.map((r) => <option key={r}>{r}</option>)}
        </select>
      </label>
      <label className="field">
        <span>Your message</span>
        <textarea name="message" required rows={5} maxLength={MAX_FEEDBACK} />
        <small>Please don&apos;t include Social Security numbers, PINs or passwords.</small>
      </label>
      <label className="field">
        <span>Email (optional)</span>
        <input type="email" name="email" autoComplete="email" maxLength={254} />
        <small>Only if you&apos;d like a reply.</small>
      </label>
      <label className="hp" aria-hidden="true">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <button className="btn" type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send it"}</button>
      {state === "error" && <p className="form-error" role="alert">{error}</p>}
      <p className="fine-muted">We save what you type here and when you sent it. See our <a href="/privacy">privacy page</a>.</p>
    </form>
  );
}
