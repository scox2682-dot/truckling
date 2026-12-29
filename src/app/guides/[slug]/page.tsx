import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AdSlot from "@/components/AdSlot";
import FirstYearSignup from "@/components/FirstYearSignup";
import GuideView from "@/components/GuideView";
import IndependenceNotice from "@/components/IndependenceNotice";
import JsonLd from "@/components/JsonLd";
import Mascot from "@/components/Mascot";
import Sections from "@/components/Sections";
import QuickCheck from "@/components/QuickCheck";
import VideoPlayer from "@/components/VideoPlayer";
import { getGuide, guides, guideVideo } from "@/content/guides";
import { articleData, videoData } from "@/lib/seo";

// Every guide is prerendered at build time, so a blocking route is fine here.
export const instant = false;

export const generateStaticParams = () => guides.filter((g) => !g.mergedInto).map((g) => ({ slug: g.slug }));

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const g = getGuide((await params).slug);
  return g ? { title: g.searchTitle ?? g.title, description: g.short } : {};
}

export default async function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  const g = getGuide((await params).slug);
  if (!g) notFound();
  const video = guideVideo(g.slug);
  const kind = g.sourceKind ?? "official";
  return (
    <>
      <GuideView slug={g.slug} />
      <JsonLd data={articleData({ title: g.title, description: g.short, path: `/guides/${g.slug}`, lastVerified: g.lastVerified, parent: { name: "Guides", path: "/guides" } })} />
      {video?.uploaded && <JsonLd data={videoData({ ...video, uploaded: video.uploaded, title: g.title, description: g.short })} />}
      <section className="page-head">
        <div className="container">
          <p className="eyebrow"><Link href="/guides">Guides</Link></p>
          <h1>{g.title}</h1>
          <p>{g.short}</p>
          <p className="verified">Last verified against {kind === "broker" ? "official and company" : kind} sources: {g.lastVerified}</p>
        </div>
      </section>
      <div className="container page-body">
        <div className="prose">
          {video && (
            <section className="videos" aria-label="Video">
              <VideoPlayer id={video.id} title={g.title} wide={!video.short} />
            </section>
          )}
          <IndependenceNotice />
          {/* The hotshot guide opens with its tool; the full text follows. */}
          {g.slug === "hotshot-trucking" && (
            <section className="guide-check" aria-labelledby="guide-check-title">
              <h2 id="guide-check-title">Will my truck work?</h2>
              <QuickCheck />
            </section>
          )}
          <div className="radio">
            <Mascot pose="wink" size={72} decorative />
            <p>{g.radio}</p>
          </div>
          <Sections sections={g.sections} />
          {g.action && (
            <p className="action">
              <a className="btn" href={g.action.url} target="_blank" rel="noopener noreferrer">{g.action.label} ↗</a>
            </p>
          )}
          {g.callout && (
            <aside className="notice">
              <strong>{g.callout.title}</strong> {g.callout.text} <Link href={g.callout.url}>{g.callout.label} →</Link>
            </aside>
          )}
          {g.related && (
            <section>
              <h2>Next on Truckling</h2>
              <ul>{g.related.map((r) => <li key={r.url}><Link href={r.url}>{r.label}</Link></li>)}</ul>
            </section>
          )}
          {/* Not on turbo guides: those send people to the quote form instead. */}
          {kind !== "manufacturer" && <FirstYearSignup from={`guide:${g.slug}`} />}
          <section className="sources">
            <h2>{kind === "official" ? "Official sources" : "Where this comes from"}</h2>
            <ul>{g.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a></li>)}</ul>
            <p className="fine-muted">
              Last verified {g.lastVerified}.{" "}
              {kind === "official"
                ? "Rules change. If the official page says something different, the official page wins."
                : kind === "broker"
                ? "General information, not legal or financial advice. Brokers change their rules, so go by what the broker tells you. Company names belong to their owners. They don't sponsor or endorse Truckling, and we aren't recommending any of them."
                : "General information, not a diagnosis. Cummins, Holset and Garrett are trademarks of their owners. They don't sponsor or endorse Truckling."}
            </p>
          </section>
          {/* Below the sources on purpose, so an ad never sits next to official links or steps. */}
          <AdSlot placement="article" />
        </div>
        <AdSlot placement="sidebar" />
      </div>
    </>
  );
}
