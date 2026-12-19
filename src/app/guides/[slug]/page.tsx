import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AdSlot from "@/components/AdSlot";
import IndependenceNotice from "@/components/IndependenceNotice";
import JsonLd from "@/components/JsonLd";
import Mascot from "@/components/Mascot";
import Sections from "@/components/Sections";
import { getGuide, guides } from "@/content/guides";
import { articleData } from "@/lib/seo";

// Every guide is prerendered at build time, so a blocking route is fine here.
export const instant = false;

export const generateStaticParams = () => guides.map((g) => ({ slug: g.slug }));

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const g = getGuide((await params).slug);
  return g ? { title: g.title, description: g.short } : {};
}

export default async function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  const g = getGuide((await params).slug);
  if (!g) notFound();
  return (
    <>
      <JsonLd data={articleData({ title: g.title, description: g.short, path: `/guides/${g.slug}`, lastVerified: g.lastVerified, parent: { name: "Guides", path: "/guides" } })} />
      <section className="page-head">
        <div className="container">
          <p className="eyebrow"><Link href="/guides">Guides</Link></p>
          <h1>{g.title}</h1>
          <p>{g.short}</p>
          <p className="verified">Last verified against official sources: {g.lastVerified}</p>
        </div>
      </section>
      <div className="container page-body">
        <div className="prose">
          <IndependenceNotice />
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
          <section className="sources">
            <h2>Official sources</h2>
            <ul>{g.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a></li>)}</ul>
            <p className="fine-muted">
              Last verified {g.lastVerified}. Rules change. If the official page says something different, the official page wins.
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
