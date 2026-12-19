import type { Metadata } from "next";
import FeedbackForm from "@/components/FeedbackForm";
import Mascot from "@/components/Mascot";
import PageHead from "@/components/PageHead";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Truckling turns federal trucking rules into step-by-step checklists, reminders and free tools. Built by Sam Cox in Mesa, Arizona.",
};

// Sam's own words.
export default function About() {
  return (
    <>
      <PageHead title="About Truckling" />
      <div className="container page-body prose">
        <Mascot pose="sunglasses" size={200} />
        <p>
          Trucking keeps this country moving, but the paperwork behind it hasn&apos;t moved much in decades. New
          carriers get buried in acronyms like USDOT, MC, BOC-3, UCR and IFTA, and veteran owner-operators lose sleep
          over deadlines that can park a truck overnight.
        </p>
        <p>
          Truckling exists to fix that. We turn federal trucking rules into step-by-step checklists, reminders and
          free tools, so new truckers can get up to speed fast and experienced ones can stay on top of their deadlines
          without the headache.
        </p>

        <h2>Who&apos;s behind it</h2>
        <p>
          I&apos;m Sam Cox, a business developer in Mesa, Arizona. I&apos;ve spent nearly a decade in B2B sales and
          technology, and I&apos;m getting a heavy-duty turbo business, Melange Turbo, off the ground. Talking
          with people in the industry, I kept hearing the same thing: the rules keep changing, and the tools
          haven&apos;t caught up. So I built Truckling.
        </p>

        <h2>What we promise</h2>
        <ul>
          <li>Clear, step-by-step guidance</li>
          <li>Every rule linked to its official source, with a &ldquo;last verified&rdquo; date</li>
          <li>Free core tools: our checklist, deadline tracker and lookup</li>
          <li>We never ask for your SSN, USDOT PIN or passwords</li>
        </ul>

        <p>
          Truckling may feature partners and promotions we think are useful to truckers. They&apos;ll always be clearly
          labeled.
        </p>

        <p className="notice">
          Truckling is an independent guide. We are not affiliated with FMCSA, USDOT or any government agency, and
          nothing here is legal advice. Always file directly with FMCSA at{" "}
          <a href="https://motus.dot.gov/" target="_blank" rel="noopener noreferrer">motus.dot.gov</a>.
        </p>

        <p>
          Questions or ideas? Our dispatcher raccoon is listening:{" "}
          <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
        </p>

        <section id="feedback">
          <h2>Help shape Truckling</h2>
          <p>
            Truckling is new, and it&apos;s being built with input from truckers like you. Spot something wrong? Wish a
            tool existed? Have a question we haven&apos;t covered? Tell the dispatcher. I read every message. — Sam
          </p>
          <FeedbackForm />
        </section>
      </div>
    </>
  );
}
