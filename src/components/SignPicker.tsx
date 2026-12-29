"use client";

import { useState } from "react";

/** Tap the signs you're seeing to narrow the list. Every sign stays in the page until one is tapped. */
export default function SignPicker({ signs }: { signs: { title: string; notice: string; checkFirst: string[] }[] }) {
  const [picked, setPicked] = useState<string[]>([]);
  const flip = (title: string) => setPicked((now) => (now.includes(title) ? now.filter((t) => t !== title) : [...now, title]));
  return (
    <>
      <div className="sign-chips" role="group" aria-label="What are you seeing?">
        {signs.map((s) => (
          <button key={s.title} type="button" aria-pressed={picked.includes(s.title)} onClick={() => flip(s.title)}>
            {s.title}
          </button>
        ))}
      </div>
      <p className="sign-hint">{picked.length === 0 ? "Tap one above to see what to check first." : ""}</p>
      <div className={picked.length === 0 ? "cards sign-cards none-picked" : "cards sign-cards"}>
        {signs.map((s) => (
          <div className={picked.includes(s.title) ? "card on" : "card"} key={s.title} hidden={picked.length > 0 && !picked.includes(s.title)}>
            <h3>{s.title}</h3>
            <p>{s.notice}</p>
            <p className="check-first">Check first</p>
            <ul>
              {s.checkFirst.map((c) => <li key={c}>{c}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}
