import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import Mascot from "@/components/Mascot";
import VideoSlot from "@/components/VideoSlot";
import { homeData } from "@/lib/seo";

const tools: { tag: string; title: string; body: string; href?: string }[] = [
  {
    tag: "Ready",
    title: "Start your trucking company",
    body: "A step-by-step checklist. One step per page, in the right order. Each step links to the official page where you actually file.",
    href: "/start",
  },
  {
    tag: "Ready",
    title: "Deadline tracker",
    body: "Enter your details and get your own calendar of the dates that matter. Green means on track. Amber means soon. Red means go now.",
    href: "/tracker",
  },
  {
    tag: "Ready",
    title: "DOT / MC lookup",
    href: "/lookup",
    body: "Check what public records show for a carrier. Handy before you book a load or sign with a broker.",
  },
  {
    tag: "Ready",
    title: "Guides",
    href: "/guides",
    body: "Learn one thing at a time: UCR, IFTA, Motus, spotting fake FMCSA emails and more. Every answer links to its source.",
  },
  {
    tag: "Ready",
    title: "Turbo Health",
    href: "/turbo-health",
    body: "Is it the turbo, or something cheaper? Five signs to watch for, and what to check first.",
  },
];

export default function Home() {
  return (
    <>
      <JsonLd data={homeData} />
      <section className="hero">
        <div className="container">
          <div>
            <h1>Starting a trucking company? Grab a coffee. We&apos;ve got the radio.</h1>
            <p className="hero-lede">
              Truckling is a free, friendly guide for small U.S. trucking companies. You get clear, step-by-step
              guidance and a calm dispatcher in your corner.
            </p>
            <div className="hero-actions">
              <Link href="/start" className="btn">Start the checklist</Link>
              <Link href="/about" className="btn btn-ghost">Why I built this</Link>
            </div>
          </div>
          <div className="hero-art">
            <Mascot pose="badgeTruck" size={280} />
            <p className="speech">&ldquo;Breathe. One step at a time. I&apos;ll tell you what&apos;s next.&rdquo;</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2>What&apos;s on the board</h2>
          <div className="cards">
            {tools.map((t) => (
              <div className="card" key={t.title}>
                <span className="tag">{t.tag}</span>
                <h3>{t.href ? <Link href={t.href}>{t.title}</Link> : t.title}</h3>
                <p>{t.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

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
        </div></div>
      </section>
    </>
  );
}
