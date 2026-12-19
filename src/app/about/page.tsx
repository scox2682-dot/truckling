import type { Metadata } from "next";
import Mascot from "@/components/Mascot";
import PageHead from "@/components/PageHead";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Truckling turns federal trucking rules into plain-English checklists, reminders and free tools. Built by Sam Cox in Mesa, Arizona.",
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
          Truckling exists to fix that. We turn federal trucking rules into plain-English checklists, reminders and
          free tools, so new truckers can get up to speed fast and experienced ones can stay on top of their deadlines
          without the headache.
        </p>

        <h2>Who&apos;s behind it</h2>
        <p>
          I&apos;m Sam Cox, a business developer in Mesa, Arizona. I&apos;ve spent nearly a decade in B2B sales and
          technology, and I work with heavy-duty turbo rebuilders through my parts business, Melange Turbo. Talking
          with people in the industry, I kept hearing the same thing: the rules keep changing, and the tools
          haven&apos;t caught up. So I built Truckling.
        </p>

        <h2>What we promise</h2>
        <ul>
          <li>Plain English, no jargon</li>
          <li>Every rule linked to its official source, with a &ldquo;last verified&rdquo; date</li>
          <li>Free core tools, always</li>
          <li>We never ask for your SSN, USDOT PIN or passwords</li>
        </ul>

        <p className="notice">
          Truckling is an independent guide. We are not affiliated with FMCSA, USDOT or any government agency, and
          nothing here is legal advice. Always file directly with FMCSA at{" "}
          <a href="https://motus.dot.gov/" target="_blank" rel="noopener noreferrer">motus.dot.gov</a>.
        </p>

        <p>
          Questions or ideas? Our dispatcher raccoon is listening:{" "}
          <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
        </p>
      </div>
    </>
  );
}
