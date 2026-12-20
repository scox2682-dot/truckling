"use client";

import { useSyncExternalStore } from "react";
import { track } from "@/lib/ga";
import { CHANGED, SYNCED, readSteps, setStep, stepsFrom } from "@/lib/company-local";

const EVENTS = [CHANGED, SYNCED, "storage"];
const subscribe = (fn: () => void) => {
  EVENTS.forEach((e) => window.addEventListener(e, fn));
  return () => EVENTS.forEach((e) => window.removeEventListener(e, fn));
};
export const useSteps = () => stepsFrom(useSyncExternalStore(subscribe, readSteps, () => ""));

/** The round step number, which turns into a tick when the step is done. */
export function StepTick({ slug, number }: { slug: string; number: number }) {
  return useSteps().includes(slug) ? <span className="step-num step-ticked" role="img" aria-label="Done">✓</span> : <span className="step-num">{number}</span>;
}

/** The tick box on a checklist step. */
export default function StepDone({ slug, label = "I've done this step" }: { slug: string; label?: string }) {
  const done = useSteps().includes(slug);
  return (
    <label className="check step-done">
      <input type="checkbox" checked={done} onChange={(e) => { setStep(slug, e.target.checked); track("checklist_save", { step: slug, done: e.target.checked }); }} />
      <span>{label}</span>
    </label>
  );
}
