import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import StepDone from "@/components/StepDone";
import Sections from "@/components/Sections";
import JsonLd from "@/components/JsonLd";
import Mascot from "@/components/Mascot";
import IndependenceNotice from "@/components/IndependenceNotice";
import VideoSlot from "@/components/VideoSlot";
import { getStep, steps } from "@/content/checklist";
import { articleData } from "@/lib/seo";

// Every step page is prerendered at build time, so a blocking route is fine here.
export const instant = false;

export function generateStaticParams() {
  return steps.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/start/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const found = getStep(slug);
  if (!found) return {};
  return { title: found.step.searchTitle ?? found.step.title, description: found.step.searchDescription ?? found.step.short };
}

export default async function StepPage({ params }: PageProps<"/start/[slug]">) {
  const { slug } = await params;
  const found = getStep(slug);
  if (!found) notFound();
  const { step, index, prev, next } = found;

  return (
    <>
      <JsonLd
        data={articleData({
          title: step.title,
          description: step.short,
          path: `/start/${step.slug}`,
          lastVerified: step.lastVerified,
          parent: { name: "Checklist", path: "/start" },
        })}
      />
      <section className="page-head">
        <div className="container">
          <p className="eyebrow">
            <Link href="/start">Checklist</Link> · Step {index + 1} of {steps.length}
          </p>
          <h1>{step.title}</h1>
          <p>{step.short}</p>
          <p className="verified">Last verified against official sources: {step.lastVerified}</p>
        </div>
      </section>
      <div className="container page-body">
        <div className="prose">
          <IndependenceNotice />

          <div className="radio">
            <Mascot pose="wink" size={72} decorative />
            <p>{step.radio}</p>
          </div>

          <VideoSlot placement={`step:${step.slug}`} />

          <Sections sections={step.sections} />


          {step.action && (
            <p className="action">
              <a className="btn" href={step.action.url} target="_blank" rel="noopener noreferrer">
                {step.action.label} ↗
              </a>
            </p>
          )}

          {step.related && (
            <section>
              <h2>Next on Truckling</h2>
              <ul>{step.related.map((r) => <li key={r.url}><Link href={r.url}>{r.label}</Link></li>)}</ul>
            </section>
          )}

          <section className="sources">
            <h2>Official sources</h2>
            <ul>
              {step.sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>
                </li>
              ))}
            </ul>
            <p className="fine-muted">
              Last verified {step.lastVerified}. Rules change. If the official page says something different, the
              official page wins.
            </p>
          </section>

          <StepDone slug={step.slug} />

          <nav className="step-nav" aria-label="Checklist steps">
            {prev ? <Link href={`/start/${prev.slug}`}>← {prev.title}</Link> : <Link href="/start">← All steps</Link>}
            {next ? <Link href={`/start/${next.slug}`}>{next.title} →</Link> : <Link href="/start">Back to all steps →</Link>}
          </nav>
        </div>
      </div>
    </>
  );
}
