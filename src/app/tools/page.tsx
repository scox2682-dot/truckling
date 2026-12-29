import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/PageHead";

export const metadata: Metadata = {
  title: "Free tools for truckers",
  description: "See your trucking due dates, look up a company's authority and check which brokers will take you. Free to use.",
};

const tools = [
  { href: "/", title: "Will my truck work?", short: "Type your weights and see which federal rules likely apply." },
  { href: "/tracker", title: "My due dates", short: "Enter your details and see what's due, and when." },
  { href: "/lookup", title: "Look up a company", short: "Check a carrier or broker by USDOT or MC number." },
  { href: "/which-brokers", title: "Which brokers will take me?", short: "Enter how long you've had authority and see where you stand." },
];

export default function Tools() {
  return (
    <>
      <PageHead title="Tools" intro="Free to use. No sign-up." />
      <div className="container page-body">
        <ul className="tool-tiles">
          {tools.map((t) => (
            <li key={t.href}>
              <Link href={t.href}>
                <strong>{t.title}</strong>
                <span>{t.short}</span>
                <br />
                <em>Open it →</em>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
