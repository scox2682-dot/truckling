import type { Metadata } from "next";
import AdSlot from "@/components/AdSlot";
import JsonLd from "@/components/JsonLd";
import Mascot from "@/components/Mascot";
import MelangeQuoteButton from "@/components/MelangeQuoteButton";
import VideoSlot from "@/components/VideoSlot";
import { causes, lastVerified, options, signs, sources } from "@/content/turbo";
import { getGuide } from "@/content/guides";
import { articleData } from "@/lib/seo";

const mechanic = getGuide("turbo-warning-signs")!.sections.find((s) => s.heading === "What to tell your mechanic")!;

export const metadata: Metadata = {
  title: "Turbo Health: signs of a failing truck turbo",
  description:
    "Five signs a diesel truck turbo may be failing, what to check first, and how to choose between a rebuild, a remanufactured turbo and a new one.",
};

export default function TurboHealth() {
  return (
    <div className="turbo">
      <JsonLd data={articleData({ title: "Turbo Health: signs of a failing truck turbo", description: metadata.description!, path: "/turbo-health", lastVerified })} />
      <section className="page-head">
        <div className="container head-with-art">
          <div>
            <h1>Signs of a failing truck turbo</h1>
            <p>Your truck sounds different, or it&apos;s lost its pull. Let&apos;s figure out if it&apos;s the turbo before you spend money on one.</p>
            <p><MelangeQuoteButton /></p>
            <p className="fine-muted">Opens Melange Turbo, which has the same owner as Truckling.</p>
            <p className="verified">Last verified against manufacturer sources: {lastVerified}</p>
          </div>
          <Mascot pose="wink" size={170} className="head-art" decorative />
        </div>
      </section>

      <div className="container page-body">
        <div className="prose">
          <p className="notice notice-error">
            <strong>Noisy or damaged turbo? Park it.</strong> Cummins warns that running an engine with a suspect or
            noisy turbo can end in total engine failure. Get a mechanic to look at it first.
          </p>

          <h2>Five signs to watch for</h2>
          <p>Here&apos;s the catch: other parts can cause every one of these. Check the cheap stuff first.</p>
        </div>
        <div className="cards">
          {signs.map((s) => (
            <div className="card" key={s.title}>
              <h3>{s.title}</h3>
              <p>{s.notice}</p>
              <p className="check-first">Check first</p>
              <ul>{s.checkFirst.map((c) => <li key={c}>{c}</li>)}</ul>
            </div>
          ))}
        </div>

        <VideoSlot placement="turbo" />
        <AdSlot placement="article" />

        <div className="prose">
          <h2>What kills a turbo</h2>
          <p>Usually oil. Garrett says more than 90% of turbo failures are oil-related.</p>
          <ul>{causes.map((c) => <li key={c.name}><strong>{c.name}.</strong> {c.text}</li>)}</ul>
          <p>
            <strong>Fix the cause before you fit another turbo.</strong> Otherwise the next one can go the same way.
          </p>

          <h2>Three habits that help</h2>
          <ul>
            <li><strong>Cool it down.</strong> Cummins recommends two to three minutes at idle before shutdown.</li>
            <li><strong>Stay on top of oil and filters.</strong> Use what your engine maker recommends, on their schedule.</li>
            <li><strong>Go easy when it&apos;s cold.</strong> Give the oil time to reach the turbo before you get on it.</li>
          </ul>
          <p>Your engine manual wins if it says something different.</p>

          <h2>{mechanic.heading}</h2>
          <ul>{mechanic.bullets!.map((b) => <li key={b}>{b}</li>)}</ul>

          <h2>Rebuild or replace?</h2>
          <p>First, be sure it&apos;s the turbo. Then you&apos;ve got three choices.</p>
          <div className="table-wrap">
            <table>
              <thead><tr>{options.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>{options.rows.map((r) => <tr key={r[0]}>{r.map((c, i) => (i === 0 ? <th scope="row" key={i}>{c}</th> : <td key={i}>{c}</td>))}</tr>)}</tbody>
            </table>
          </div>
          <p>
            <strong>Not everyone agrees on this.</strong> Garrett, which makes new turbos, warns against reconditioned
            units built with non-original parts. Cummins sells its own remanufactured ones. So ask any seller the same
            three things: whose parts, how was it tested, and what&apos;s the warranty?
          </p>
          <p>
            <strong>&ldquo;Remanufactured&rdquo; has a meaning.</strong> Under Federal Trade Commission guides, it means
            a part was taken apart, cleaned, and had its worn pieces restored or replaced, at a factory that does that
            work regularly.
          </p>
        </div>

        <section id="quote" className="prose">
          <span id="turbo-list" />
          <span className="tag">From Truckling&apos;s founder</span>
          <h2>Need a turbo? Ask us for a quote.</h2>
          <p>
            Melange Turbo is a turbo business owned by Truckling&apos;s founder. Tell us what you&apos;re running and
            we&apos;ll get back to you with a price. The guides on this site stay free whether you buy or not.
          </p>
          <p>Prices come by quote only. We don&apos;t take payment on this site.</p>
          <p><MelangeQuoteButton /></p>
          <p className="fine-muted">The button opens melangeturbo.com. Melange Turbo has the same owner as Truckling.</p>
        </section>

        <div className="prose sources">
          <h2>Where this comes from</h2>
          <ul>{sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a></li>)}</ul>
          <p className="fine-muted">
            Last verified {lastVerified}. General information, not a diagnosis. Cummins, Holset and Garrett are
            trademarks of their owners. They don&apos;t sponsor
            or endorse Truckling. Truckling&apos;s founder also owns Melange Turbo, a turbo business.
          </p>
        </div>
      </div>
    </div>
  );
}
