"use client";

import { useState, useSyncExternalStore } from "react";
import { site } from "@/lib/site";

const LISTS = { reminders: "deadline reminders", news: "new guides and updates" };
type List = keyof typeof LISTS;
const never = () => () => {};

// Buttons, not automatic: some mail apps open every link to check it, and that shouldn't take anyone off a list.
export default function Unsubscribe() {
  // The private code from an email link. Without one, we ask for the email address.
  const token = useSyncExternalStore(never, () => new URLSearchParams(location.search).get("t") ?? "", () => null);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [done, setDone] = useState<List[]>([]);

  async function stop(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const list = ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value as List;
    setBusy(true);
    setError(false);
    const ok = await fetch(`/api/unsubscribe?list=${list}${token ? `&t=${encodeURIComponent(token)}` : ""}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: token ? undefined : JSON.stringify({ email }),
    }).then((r) => r.ok, () => false);
    setBusy(false);
    if (ok) setDone((d) => [...d, list]);
    else setError(true);
  }

  if (token === null) return null;
  return (
    <form onSubmit={stop}>
      {token ? (
        <p>Pick what you want to stop.</p>
      ) : (
        <label className="field">
          <span>Your email</span>
          <input type="email" required autoComplete="email" value={email} maxLength={254} onChange={(e) => { setEmail(e.target.value); setDone([]); }} />
        </label>
      )}
      {(Object.keys(LISTS) as List[]).map((list) =>
        done.includes(list) ? (
          <p key={list} role="status"><strong>10-4.</strong> No more {LISTS[list]}. Your email is off that list.</p>
        ) : (
          <p key={list}><button type="submit" className="btn" value={list} disabled={busy}>Stop {LISTS[list]}</button></p>
        ),
      )}
      {error && <p className="form-error" role="alert">That didn&apos;t work. Email <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a> and we&apos;ll take you off.</p>}
    </form>
  );
}
