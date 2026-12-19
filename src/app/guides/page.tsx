import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import { guides } from "@/content/guides";

export const metadata: Metadata = {
  title: "Trucking guides",
  description: "Short answers to the questions truckers ask most: who needs a USDOT number, MCS-150 due dates, UCR fees, IFTA, Motus, fake FMCSA emails, and the signs of a failing turbo.",
};

const all = [
  ...guides.map((g) => ({ href: `/guides/${g.slug}`, title: g.title, short: g.short })),
  { href: "/turbo-health", title: "Turbo Health", short: "What kills a turbo, and how to choose between a rebuild and a replacement." },
];

export default function Guides() {
  return (
    <>
      <PageHead title="Guides" intro="One question per page, checked against the official source." />
      <div className="container page-body">
        <ul className="step-list">
          {all.map((g) => (
            <li key={g.href}>
              <Link href={g.href} className="step-link">
                <span>
                  <strong>{g.title}</strong>
                  <span className="step-short">{g.short}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p>Starting from scratch? <Link href="/start">Use the checklist</Link>.</p>
      </div>
    </>
  );
}
