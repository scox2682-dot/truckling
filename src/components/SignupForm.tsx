"use client";

import { useState } from "react";
import { track } from "@/lib/ga";
import { NEWS_LABEL } from "@/lib/news";
import Mascot from "./Mascot";

const LIVE = process.env.NEXT_PUBLIC_REMINDERS === "on";

const COPY = {
  reminders: {
    title: "Get deadline reminders",
    intro: "We'll email you about two weeks before, and again in the last three days. This covers any UCR, IFTA and Form 2290 dates above. MCS-150 and Clearinghouse dates depend on your own details, so add those to your calendar with the button above.",
    consent: "Yes, email me deadline reminders. I can ask to be removed anytime.",
    button: "Remind me",
    done: (LIVE ? "We'll email you before your deadlines." : "We'll email you before your deadlines once reminders start.") + " Every reminder has a link to stop them.",
    stored: "We store your email, which reminders you want and when you signed up.",
  },
  turbo: {
    title: "Want to know more?",
    intro: "Leave your email and we'll get in touch. Signing up doesn't commit you to anything.",
    consent: "Yes, email me about Melange Turbo. I can ask to be removed anytime.",
    button: "Keep me posted",
    done: "We'll email you about the turbos. Want off the list? Just email us.",
    stored: "We store your email for this list only. It's separate from deadline reminders.",
  },
};

export default function SignupForm({ items = [], list = "reminders" }: { items?: string[]; list?: keyof typeof COPY }) {
  const copy = COPY[list];
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [news, setNews] = useState(false);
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
        body: JSON.stringify({ email, consent, news, items, website, list }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setState("done");
        track("email_signup", { list });
        if (news) track("email_signup", { list: "news" });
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
          <h3>Almost done. Check your email.</h3>
          <p>We sent you a link. Press it to finish, or you won&apos;t be added. Look in spam if you don&apos;t see it.</p>
          <p>{copy.done}</p>
          {news && <p>We&apos;ll send you new guides and updates, too. You can <a href="/unsubscribe">unsubscribe</a> anytime.</p>}
        </div>
      </div>
    );
  }

  return (
    <form className="signup card" onSubmit={submit}>
      <h3>{copy.title}</h3>
      <p>{copy.intro}</p>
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
        <span>{copy.consent}</span>
      </label>
      {list === "reminders" && (
        <label className="check">
          <input type="checkbox" checked={news} onChange={(e) => setNews(e.target.checked)} />
          <span>{NEWS_LABEL}</span>
        </label>
      )}
      <button className="btn" type="submit" disabled={state === "sending"}>
        {state === "sending" ? "Saving…" : copy.button}
      </button>
      {state === "error" && <p className="form-error" role="alert">{message}</p>}
      <p className="fine-muted">{copy.stored} See our <a href="/privacy">privacy page</a>.</p>
    </form>
  );
}
