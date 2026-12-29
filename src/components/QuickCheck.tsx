"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { TruckAnswerDetail } from "@/components/TruckCheck";
import TruckPicture from "@/components/TruckPicture";
import { count } from "@/lib/count";
import { checkTruck, EMPTY, type TruckInput } from "@/lib/truck-check";

const questions = [
  { key: "cross", ask: "Will you cross state lines?", options: [["yes", "Yes"], ["no", "No"], ["unsure", "Not sure"]] },
  { key: "haul", ask: "Whose stuff are you hauling?", options: [["pay", "Theirs, for pay"], ["own", "My own"], ["unsure", "Not sure"]] },
  { key: "hazmat", ask: "Anything that needs hazmat placards?", options: [["yes", "Yes"], ["no", "No"], ["unsure", "Not sure"]] },
] as const;

/** The quick truck check (home page and hotshot guide): two numbers, an answer right away, then one question at a time. Nothing is stored or sent. */
export default function QuickCheck({ home = false }: { home?: boolean }) {
  const [input, setInput] = useState<TruckInput>(EMPTY);
  const [step, setStep] = useState(0);
  const [example, setExample] = useState(false);
  const set = (part: Partial<TruckInput>) => setInput((now) => ({ ...now, ...part }));
  const type = (part: Partial<TruckInput>) => {
    setExample(false);
    set(part);
  };
  const result = checkTruck(input);
  const [settled, setSettled] = useState(input);
  useEffect(() => {
    const wait = setTimeout(() => setSettled(input), 900);
    return () => clearTimeout(wait);
  }, [input]);
  const used = result.kind === "answer" && !example;
  useEffect(() => {
    if (used) count("truck_check");
  }, [used]);
  const q = questions[step];
  // The general hazmat line waits for its question; "close to the line" goes right under the answer.
  const notes =
    result.kind === "answer"
      ? result.notes
          .filter((note) => step >= 2 || input.hazmat !== "unsure" || !/hazmat/i.test(note))
          .sort((a, b) => Number(/close to the line/i.test(b)) - Number(/close to the line/i.test(a)))
      : [];
  return (
    <div className={home ? "quick" : "quick plain"}>
      {home && <TruckPicture truck={input.truck} trailer={input.noTrailer ? null : input.trailer} />}
      <div className="quick-panel">
        <div className="quick-numbers">
          <label>
            Truck GVWR (lb)
            <input type="text" inputMode="numeric" autoComplete="off" maxLength={12} value={input.truck} onChange={(e) => type({ truck: e.target.value })} />
          </label>
          <label>
            Trailer GVWR (lb)
            <input type="text" inputMode="numeric" autoComplete="off" maxLength={12} value={input.noTrailer ? "" : input.trailer} disabled={input.noTrailer} onChange={(e) => type({ trailer: e.target.value })} />
          </label>
        </div>
        <div className="quick-row">
          <button type="button" className="quick-tap" aria-pressed={input.noTrailer} onClick={() => set({ noTrailer: !input.noTrailer })}>No trailer</button>
          <button
            type="button"
            className="quick-tap"
            aria-pressed={example}
            onClick={() => {
              setExample(true);
              set({ truck: "11,500", trailer: "14,000", noTrailer: false });
            }}
          >
            Try an example
          </button>
        </div>
        <p className="quick-help">
          {example ? "Example numbers, not yours. " : ""}Truck: sticker inside the driver&apos;s door. Trailer: plate near the front.
        </p>
      </div>

      <div className={result.kind === "answer" || result.kind === "error" ? "quick-panel quick-result" : "quick-result"}>
        <div role="status">
          {result.kind === "error" && settled === input && <p className="notice notice-error">{result.message}</p>}
          {result.kind === "answer" && (
            <div className="quick-answer">
              <p className="truck-headline">{example ? result.headline.replace(/^Your setup:/, "Example setup:") : result.headline}</p>
              {notes.map((note) => <p key={note} className="notice">{note}</p>)}
            </div>
          )}
        </div>

        {result.kind === "answer" && (
          <>
            {q ? (
              <div className="quick-ask" key={q.key}>
                <p>{q.ask}</p>
                <div className="quick-row">
                  {q.options.map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      className="quick-tap big"
                      onClick={() => {
                        set({ [q.key]: id });
                        setStep(step + 1);
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="quick-row">
                <button type="button" className="quick-tap" onClick={() => setStep(0)}>Change my answers</button>
              </div>
            )}
            <details className="quick-ask">
              <summary>The rules that likely apply</summary>
              <TruckAnswerDetail result={result} />
            </details>
            <p className="quick-help">Federal rules only. This doesn&apos;t check what your truck can safely tow.</p>
            <Link className="btn" href="/start" onClick={() => home && count("home_checklist")}>Start my checklist</Link>
          </>
        )}
      </div>
    </div>
  );
}
