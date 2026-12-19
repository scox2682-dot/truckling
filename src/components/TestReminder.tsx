"use client";

import { useActionState } from "react";
import { sendTest } from "@/app/dispatch-log/actions";

export default function TestReminder() {
  const [result, send, busy] = useActionState(sendTest, "");
  return (
    <form action={send}>
      <button className="btn" disabled={busy}>{busy ? "Sending…" : "Send me a test reminder"}</button>
      {result && <p role="status">{result}</p>}
    </form>
  );
}
