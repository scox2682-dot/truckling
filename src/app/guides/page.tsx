import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import { guides } from "@/content/guides";
import { groups } from "@/content/questions";

export const metadata: Metadata = {
  title: "Trucking guides",
  description: "Short answers to the questions truckers ask most: who needs a USDOT number, MCS-150 due dates, UCR fees, IFTA, Motus, fake FMCSA emails, and the signs of a failing turbo.",
};

// A new guide shows up under "More guides" until it's added to a group in content/questions.ts.
const grouped = new Set(groups.flatMap((g) => g.questions.map((x) => x.href)));
const rest = guides
  .filter((g) => !g.mergedInto && !grouped.has(`/guides/${g.slug}`))
  .map((g) => ({ q: g.title, hint: g.short, href: `/guides/${g.slug}` }));
const all = rest.length ? [...groups, { id: "more", title: "More guides", questions: rest }] : groups;

export default function Guides() {
  return (
    <>
      <PageHead title="Guides" intro="One question per page, checked against the official source." />
      <div className="container page-body question-groups">
        {all.map((g) => (
          <section key={g.id} id={g.id} className="question-group" aria-labelledby={`${g.id}-title`}>
            <h2 id={`${g.id}-title`}>{g.title}</h2>
            <ul>
              {g.questions.map((x) => (
                <li key={x.href}>
                  <Link href={x.href} className="step-link">
                    <span>
                      <strong>{x.q}</strong>
                      <span className="step-short">{x.hint}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
