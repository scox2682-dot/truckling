import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import FirstYearSignup from "@/components/FirstYearSignup";
import JsonLd from "@/components/JsonLd";
import Mascot from "@/components/Mascot";
import VideoSlot from "@/components/VideoSlot";
import { episodes } from "@/content/rocco";
import { homeData } from "@/lib/seo";

// Google Search Console's ownership tag. Shows up only when the code is set.
export const metadata: Metadata = { verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined } };

// Four cards, one for each reason people come. Each has one main button and two quick links.
// Every other question is on /guides (content/questions.ts).
const cards: { id: string; title: string; main: [string, string]; links: [string, string][]; note?: string }[] = [
  {
    id: "starting",
    title: "I'm just starting",
    main: ["Follow the checklist", "/start"],
    links: [["Do I need a USDOT number?", "/start/do-i-need-a-usdot-number"], ["Which brokers will take me?", "/which-brokers"]],
  },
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
  const rocco = episodes[episodes.length - 1];
  return (
    <>
      <JsonLd data={homeData} />
      <section className="hero">
        <div className="container">
          <div>
            <h1>What do you need to do?</h1>
            <p className="hero-lede">Free help for truckers. Pick one.</p>
          </div>
          <div className="hero-art">
            <Mascot pose="badgeTruck" size={180} />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container task-cards">
          {cards.map((c) => (
            <section key={c.id} id={c.id} className="task-card" aria-labelledby={`${c.id}-title`}>
              <h2 id={`${c.id}-title`}>{c.title}</h2>
              <Link href={c.main[1]} className="btn">{c.main[0]}</Link>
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

      <div className="container">
        <Link href="/rocco" className="rocco-strip">
          <Image src={episodes[0].cover} alt="" width={56} height={100} />
          <span><strong>Here from Rocco?</strong> Watch episode {rocco.number} →</span>
        </Link>
      </div>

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
