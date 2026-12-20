"use client";

import { useEffect, useState } from "react";
import { track } from "@/lib/ga";
import { NEWS_LABEL } from "@/lib/news";

const API = "/api/company/news";
const WAITING = "truckling-news"; // ticked before signing in. This tab only, so it can't sign up the next person.

const put = async (on: boolean) => {
  const res = await fetch(API, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ on }) });
  if (!res.ok) throw new Error();
  if (on) track("email_signup", { list: "news" });
};

/** Shown above the sign-in form. Nothing is saved to the list until they finish signing in. */
export function NewsBeforeSignIn() {
  const [on, setOn] = useState(() => sessionStorage.getItem(WAITING) === "1");
  return (
    <label className="check">
      <input
        type="checkbox"
        checked={on}
        onChange={(e) => {
          setOn(e.target.checked);
          if (e.target.checked) sessionStorage.setItem(WAITING, "1");
          else sessionStorage.removeItem(WAITING);
        }}
      />
      <span>{NEWS_LABEL}</span>
    </label>
  );
}

/** Shown in My Company once they're signed in. Unticking it unsubscribes them. */
export default function NewsOptIn() {
  const [on, setOn] = useState(false);
  const [state, setState] = useState<"loading" | "idle" | "busy" | "error">("loading");

  useEffect(() => {
    let stopped = false;
    (async () => {
      try {
        const waiting = sessionStorage.getItem(WAITING) === "1";
        sessionStorage.removeItem(WAITING);
        if (waiting) await put(true);
        const res = await fetch(API, { cache: "no-store" });
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (stopped) return;
        setOn(data.on);
        setState("idle");
      } catch {
        if (!stopped) setState("error");
      }
    })();
    return () => { stopped = true; };
  }, []);

  async function change(next: boolean) {
    setState("busy");
    try {
      await put(next);
      setOn(next);
      setState("idle");
    } catch {
      setState("error");
    }
  }

  return (
    <>
      <label className="check">
        <input type="checkbox" checked={on} disabled={state === "loading" || state === "busy"} onChange={(e) => change(e.target.checked)} />
        <span>{NEWS_LABEL}</span>
      </label>
      {state === "error" && <p className="form-error" role="alert">That didn&apos;t go through. Please try again.</p>}
    </>
  );
}
