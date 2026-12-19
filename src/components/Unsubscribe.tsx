"use client";

import { useState } from "react";
import { site } from "@/lib/site";

// A button, not automatic: some mail apps open every link to check it, and that shouldn't take anyone off the list.
export default function Unsubscribe() {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  async function stop() {
    setState("busy");
    const t = new URLSearchParams(location.search).get("t") ?? "";
    const ok = await fetch(`/api/unsubscribe?t=${encodeURIComponent(t)}`, { method: "POST" }).then((r) => r.ok, () => false);
    setState(ok ? "done" : "error");
  }
  if (state === "done") return <p role="status"><strong>10-4, you&apos;re off the list.</strong> We won&apos;t send any more reminders, and your email is deleted from it.</p>;
  return (
    <>
      <p>One tap and the deadline reminders stop.</p>
      <button type="button" className="btn" onClick={stop} disabled={state === "busy"}>{state === "busy" ? "One second…" : "Stop my reminders"}</button>
      {state === "error" && <p className="form-error" role="alert">That didn&apos;t work. Email <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a> and we&apos;ll take you off.</p>}
    </>
  );
}
