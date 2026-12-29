import type { Metadata } from "next";
import Link from "next/link";
import FirstYearSignup from "@/components/FirstYearSignup";
import JsonLd from "@/components/JsonLd";
import Mascot from "@/components/Mascot";
import CountedLink from "@/components/CountedLink";
import QuickCheck from "@/components/QuickCheck";
import VideoSlot from "@/components/VideoSlot";
import { homeData } from "@/lib/seo";

// Google Search Console's ownership tag. Shows up only when the code is set.
export const metadata: Metadata = { verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined } };

// The top of the page sends new truckers to the checklist. These cards cover the other reasons people come.
// Every other question is on /guides (content/questions.ts).
const cards: { id: string; title: string; main: [string, string]; links: [string, string][]; note?: string }[] = [
  {
    id: "running",
    title: "I'm already running",
    main: ["See my due dates", "/tracker"],
    links: [["Look up a company", "/lookup"], ["UCR, IFTA, MCS-150, 2290", "/guides#running"]],
  },
  {
    id: "turbo",
    title: "Turbo or low power",
    main: ["Check the signs", "/turbo-health"],
    links: [["Need a turbo? Get a quote", "/turbo-health#quote"]],
    note: "Melange Turbo has the same owner as Truckling.",
  },
  {
    id: "check",
    title: "Scam calls or Motus trouble",
    main: ["Is it a scam?", "/guides/fmcsa-scam-emails"],
    links: [["Why is everyone calling me?", "/guides/dot-number-calls"], ["Motus is stuck", "/guides/motus-stuck"]],
  },
];

export default function Home() {
  return (
    <>
      <JsonLd data={homeData} />
      <section className="start-hero">
        <div className="container">
          <div className="quick-head">
            <Mascot pose="badge" size={56} decorative />
            <h1>Will your truck work?</h1>
          </div>
          <p className="quick-lede">
            Start your trucking company, one step at a time. No truck yet? <CountedLink event="home_checklist" href="/start">Start my checklist</CountedLink>
          </p>
          <QuickCheck home />
          <p className="start-note">
            Independent, not the government. <CountedLink event="home_due_dates" href="/tracker">Already running? See my due dates</CountedLink>
          </p>
        </div>
      </section>

      <section className="section">
        <ul className="container start-questions">
          <li><Link href="/start/do-i-need-a-usdot-number">Do I need a USDOT number?</Link></li>
          <li><Link href="/which-brokers">Which brokers will take me?</Link></li>
        </ul>
        <div className="container tool-grid">
            <form className="card lookup-mini" action="/lookup">
              <h2>Look up a company</h2>
              <p>Type a USDOT number to see the public record.</p>
              <div>
                <input name="q" inputMode="numeric" maxLength={30} autoComplete="off" required aria-label="USDOT number" placeholder="USDOT number" />
                <input type="hidden" name="type" value="dot" />
                <button className="btn" type="submit">Look it up</button>
              </div>
            </form>
        </div>
        <div className="container task-cards quiet-cards">
          {cards.map((c) => (
            <section key={c.id} id={c.id} className="task-card" aria-labelledby={`${c.id}-title`}>
              <h2 id={`${c.id}-title`}>{c.title}</h2>
              {c.id === "running" ? <CountedLink event="home_due_dates" href={c.main[1]} className="btn btn-ghost">{c.main[0]}</CountedLink> : <Link href={c.main[1]} className="btn btn-ghost">{c.main[0]}</Link>}
              <ul>
                {c.links.map(([label, href]) => <li key={href}><Link href={href}>{label}</Link></li>)}
              </ul>
              {c.note && <p className="fine-muted">{c.note}</p>}
            </section>
          ))}
        </div>
        <div className="container">
          <p className="question-more">
            <Link href="/guides">All questions and guides</Link> · <Link href="/about#feedback">Send us your question</Link>
          </p>
        </div>
      </section>

      <div className="container"><FirstYearSignup from="home-page" /></div>

      <div className="container"><VideoSlot placement="home" /></div>

      <div className="container">
        <p className="fine-muted home-rules">
          Independent, not the government. We never ask for your SSN, USDOT PIN or passwords. Every rule links to its
          official source. <Link href="/about">Why we built this</Link>
        </p>
      </div>
    </>
  );
}
