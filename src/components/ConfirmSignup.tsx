"use client";

import { useState, useSyncExternalStore } from "react";
import { site } from "@/lib/site";

const never = () => () => {};

// A button, not automatic: some mail apps open every link to check it, and that shouldn't sign anyone up.
export default function ConfirmSignup() {
  const token = useSyncExternalStore(never, () => new URLSearchParams(location.search).get("t") ?? "", () => null);
  const [state, setState] = useState<"idle" | "sending" | "done" | "gone" | "error">("idle");

  async function confirm() {
    setState("sending");
    try {
      const res = await fetch("/api/confirm", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) });
      const data = await res.json().catch(() => ({}));
      setState(res.ok && data.ok ? "done" : data.gone ? "gone" : "error");
    } catch {
      setState("error");
    }
  }

  if (token === null) return null;
  if (state === "done") return <p role="status"><strong>10-4, you&apos;re on the list.</strong> You can <a href="/unsubscribe">unsubscribe</a> anytime.</p>;
  if (!token || state === "gone") return <p role="status">That link has expired or was already used. If you still want our emails, just sign up again.</p>;
  return (
    <>
      <p><button type="button" className="btn" onClick={confirm} disabled={state === "sending"}>Yes, add me</button></p>
      {state === "error" && <p className="form-error" role="alert">That didn&apos;t work. Try again, or email <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>.</p>}
    </>
  );
}
