import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/PageHead";

export const metadata: Metadata = {
  title: "Free tools for truckers",
  description: "See your trucking due dates, look up a company's authority and check which brokers will take you. Free to use.",
};

const tools = [
  { href: "/tracker", title: "My due dates", short: "Enter your details and see what's due, and when." },
  { href: "/lookup", title: "Look up a company", short: "Check a carrier or broker by USDOT or MC number." },
  { href: "/which-brokers", title: "Which brokers will take me?", short: "Enter how long you've had authority and see where you stand." },
];

export default function Tools() {
  return (
    <>
      <PageHead title="Tools" intro="Free to use." />
      <div className="container page-body">
        <ul className="step-list">
          {tools.map((t) => (
            <li key={t.href}>
              <Link href={t.href} className="step-link">
                <span>
                  <strong>{t.title}</strong>
                  <span className="step-short">{t.short}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
