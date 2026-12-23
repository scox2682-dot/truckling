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

// The home page sends people to the right page by the question they came with.
// Order: what gets searched and asked most goes first (docs/guide-topics.md).
const groups: { id: string; button: string; title: string; questions: { q: string; hint: string; href: string }[] }[] = [
  {
    id: "starting",
    button: "I'm just starting",
    title: "Just starting out",
    questions: [
      { q: "How do I start a trucking company?", hint: "The whole list, one step at a time.", href: "/start" },
      { q: "Do I need a USDOT number?", hint: "It depends on weight and where you drive. It's free.", href: "/guides/usdot-number" },
      { q: "How do I get an MC number?", hint: "Who needs one, what it costs and how long it takes.", href: "/start/operating-authority" },
      { q: "What do I need for hotshot?", hint: "CDL or not, plus insurance and what to carry.", href: "/guides/hotshot-trucking" },
      { q: "How much insurance do I need?", hint: "The federal minimums, and who files the proof.", href: "/start/insurance-filings" },
      { q: "Which brokers will take me?", hint: "Enter how long you've had authority and see where you stand.", href: "/which-brokers" },
      { q: "How do I get set up with brokers?", hint: "What they ask for, and what to read before you sign.", href: "/guides/set-up-with-brokers" },
    ],
  },
  {
    id: "running",
    button: "I'm already running",
    title: "Already running",
    questions: [
      { q: "What do I have due, and when?", hint: "Enter your details and see your own dates.", href: "/tracker" },
      { q: "How does IFTA work?", hint: "Who needs it, when to file and what to save.", href: "/guides/ifta-for-first-timers" },
      { q: "Do I have to pay UCR?", hint: "Who needs it, and the 2027 fees.", href: "/guides/ucr-explained" },
      { q: "When is my MCS-150 due?", hint: "Your USDOT number tells you.", href: "/guides/mcs-150" },
      { q: "Do I need to file Form 2290?", hint: "It starts at 55,000 pounds.", href: "/start/form-2290" },
      { q: "Is this company's authority active?", hint: "Look up a carrier or broker by USDOT or MC number.", href: "/lookup" },
    ],
  },
  {
    id: "turbo",
    button: "Turbo or low power",
    title: "Turbo or low power",
    questions: [
      { q: "Is my turbo going bad?", hint: "Five signs, and the cheap things to check first.", href: "/turbo-health" },
      { q: "Need a turbo? Get a quote", hint: "From Melange Turbo, our own turbo business.", href: "/turbo-health#quote" },
    ],
  },
  {
    id: "check",
    button: "Scam calls or Motus trouble",
    title: "Scam calls or Motus trouble",
    questions: [
      { q: "Why is everyone calling me?", hint: "Who they are, and the one call to answer.", href: "/guides/dot-number-calls" },
      { q: "Is this FMCSA email a scam?", hint: "How to tell, and what to do next.", href: "/guides/fmcsa-scam-emails" },
      { q: "How do I get into Motus?", hint: "FMCSA's new registration system, step by step.", href: "/guides/motus-step-by-step" },
      { q: "Why is Motus stuck?", hint: "Can't claim, paid and nothing happened, or inactive.", href: "/guides/motus-stuck" },
      { q: "Is this company's authority active?", hint: "Look up a carrier or broker by USDOT or MC number.", href: "/lookup" },
    ],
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
            <h1>Got a trucking question? Start here.</h1>
            <p className="hero-lede">
              USDOT numbers, authority, IFTA, deadlines. Find your question, get a clear answer, and go straight
              to the official page when it&apos;s time to file. Free to use.
            </p>
            <nav className="hero-actions" aria-label="Where are you at?">
              {groups.map((g) => <a key={g.id} href={`#${g.id}`} className="btn">{g.button}</a>)}
            </nav>
          </div>
          <div className="hero-art">
            <Mascot pose="badgeTruck" size={220} />
            <p className="speech">&ldquo;Tell me where you&apos;re at. I&apos;ll point you the right way.&rdquo;</p>
          </div>
        </div>
      </section>

      <div className="container">
        <Link href="/rocco" className="rocco-strip">
          <Image src={episodes[0].cover} alt="" width={56} height={100} />
          <span><strong>Here from Rocco?</strong> Watch episode {rocco.number} →</span>
        </Link>
      </div>

      <section className="section">
        <div className="container question-groups">
          {groups.map((g) => (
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
        <div className="container">
          <p className="question-more">
            Don&apos;t see yours? <Link href="/guides">Look through all the guides</Link> or <Link href="/about#feedback">send us your question</Link>.
          </p>
        </div>
      </section>

      <div className="container"><FirstYearSignup from="home-page" /></div>

      <div className="container"><VideoSlot placement="home" /></div>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container"><div className="prose">
          <h2>The ground rules</h2>
          <ul>
            <li><strong>Free core tools.</strong> Our checklist, deadline tracker and lookup are free to use.</li>
            <li><strong>Independent.</strong> We&apos;re not the government. You file directly with the agencies.</li>
            <li><strong>Private.</strong> We never ask for your SSN, USDOT PIN or passwords.</li>
            <li><strong>Honest.</strong> Every rule links back to the official source, so you can check us.</li>
          </ul>
          <p><Link href="/about">Why we built this</Link></p>
        </div></div>
      </section>
    </>
  );
}
