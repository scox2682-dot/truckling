"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

type Item = { question: string; answer?: string; links?: { label: string; url: string }[]; note?: string; ai?: boolean; error?: boolean };

export default function ChatWidget({ starters, disclaimer, maxLength, avatar }: { starters: string[]; disclaimer: string; maxLength: number; avatar: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const last = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);
  useEffect(() => {
    last.current?.scrollIntoView({ block: "nearest" });
  }, [items]);

  const close = () => {
    setOpen(false);
    opener.current?.focus();
  };

  async function ask(question: string) {
    question = question.trim();
    if (!question || busy) return;
    setText("");
    setBusy(true);
    setItems((all) => [...all, { question }]);
    let result: Partial<Item>;
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question }) });
      const data = await res.json();
      result = data.ok ? data : { answer: data.error, error: true };
    } catch {
      result = { answer: "I lost the signal. Check your connection and try again.", error: true };
    }
    setItems((all) => all.map((x, i) => (i === all.length - 1 ? { ...x, ...result } : x)));
    setBusy(false);
  }

  return (
    <div className="chat">
      {open && (
        <div className="chat-panel" role="dialog" aria-label="Ask the Dispatcher" onKeyDown={(e) => e.key === "Escape" && close()}>
          <div className="chat-head">
            {avatar}
            <strong>Ask the Dispatcher</strong>
            <button type="button" onClick={close} aria-label="Close">×</button>
          </div>
          <div className="chat-body" aria-live="polite">
            <p>Hey there. What&apos;s on your mind? Tap one of these, or type your own.</p>
            <div className="chat-starters">
              {starters.map((s) => <button key={s} type="button" disabled={busy} onClick={() => ask(s)}>{s}</button>)}
            </div>
            {items.map((x, i) => (
              <div key={i} ref={i === items.length - 1 ? last : undefined}>
                <p className="chat-q">{x.question}</p>
                {!x.answer ? (
                  <p className="fine-muted">Checking…</p>
                ) : (
                  <div className="chat-a">
                    {x.note && <p>{x.note}</p>}
                    <p>{x.answer}</p>
                    {!!x.links?.length && (
                      <ul>
                        {x.links.map((l) => (
                          <li key={l.url}>
                            {l.url.startsWith("/") ? <Link href={l.url}>{l.label}</Link> : <a href={l.url} target="_blank" rel="noopener noreferrer">{l.label} ↗</a>}
                          </li>
                        ))}
                      </ul>
                    )}
                    {!x.error && <p className="fine-muted">{x.ai && "Written by AI from the pages above. "}{disclaimer}</p>}
                  </div>
                )}
              </div>
            ))}
          </div>
          <form className="chat-form" onSubmit={(e) => { e.preventDefault(); ask(text); }}>
            <label className="sr-only" htmlFor="chat-question">Your question</label>
            <input id="chat-question" ref={input} value={text} maxLength={maxLength} autoComplete="off" placeholder="Type a trucking question" onChange={(e) => setText(e.target.value)} />
            <button className="btn" type="submit" disabled={busy || !text.trim()}>Ask</button>
          </form>
          <p className="chat-foot">Please don&apos;t share SSNs, PINs or passwords. We save questions without your name. <Link href="/privacy#chat">Privacy</Link></p>
        </div>
      )}
      {!open && (
        <button ref={opener} type="button" className="chat-open" aria-label="Ask the Dispatcher" onClick={() => setOpen(true)} aria-haspopup="dialog">
          {avatar}
          <span>Ask the Dispatcher</span>
        </button>
      )}
    </div>
  );
}
