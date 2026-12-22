import type { Metadata } from "next";
import Link from "next/link";
import { StepTick } from "@/components/StepDone";
import AccountHint from "@/components/AccountHint";
import FirstYearSignup from "@/components/FirstYearSignup";
import PageHead from "@/components/PageHead";
import IndependenceNotice from "@/components/IndependenceNotice";
import { steps } from "@/content/checklist";

export const metadata: Metadata = {
  title: "Start your trucking company: step-by-step checklist",
  description:
    "A clear, step-by-step checklist for starting a small U.S. trucking company: USDOT number, Motus account, MC authority, BOC-3, insurance, UCR, IFTA and Form 2290.",
};

export default function StartIndex() {
  return (
    <>
      <PageHead
        title="Start your trucking company"
        intro="One step per page, in a sensible order. Each step links to the official site where you actually file."
      />
      <div className="container page-body">
        <div className="prose">
          <IndependenceNotice />
        </div>
        <ol className="step-list">
          {steps.map((s, i) => (
            <li key={s.slug}>
              <Link href={`/start/${s.slug}`} className="step-link">
                <StepTick slug={s.slug} number={i + 1} />
                <span>
                  <strong>{s.title}</strong>
                  <span className="step-short">{s.short}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <AccountHint />
        <p className="fine-muted">Your situation may skip some steps. Every step says who it applies to.</p>
        <FirstYearSignup from="start-page" />
      </div>
    </>
  );
}
