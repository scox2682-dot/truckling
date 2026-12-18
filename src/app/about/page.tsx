import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import Mascot from "@/components/Mascot";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "Why Sam Cox built Truckling, a free and independent guide for small trucking companies.",
};

// DRAFT. Sam: please read this and tell me what to change. It's your voice, so it should sound like you.
export default function About() {
  return (
    <>
      <PageHead title="Hi, I'm Sam." intro={`I built Truckling from ${site.location}.`} />
      <div className="container page-body prose">
        <Mascot pose="sunglasses" size={200} />
        <p>
          Starting a trucking company should be about trucks, loads and customers. Instead, a lot of it is
          paperwork: forms, numbers, filings and deadlines, spread across a bunch of different websites.
        </p>
        <p>
          I watched people lose days to it. Some paid middlemen for things they could do themselves for free.
          Others missed a date they didn&apos;t know existed. That bugged me.
        </p>
        <p>
          So I built Truckling. It&apos;s the guide I wish existed: short steps, plain English, and a link to the
          official page every time, so you never have to take my word for it.
        </p>
        <h2>How Truckling works</h2>
        <ul>
          <li>It&apos;s free. I don&apos;t charge fees, and I don&apos;t file anything for you.</li>
          <li>It&apos;s independent. Truckling is not part of any government agency.</li>
          <li>It points you to the source. You always file directly with the official agency.</li>
          <li>It keeps your info private. I never ask for SSNs, USDOT PINs or passwords.</li>
        </ul>
        <h2>Meet the dispatcher</h2>
        <p>
          The raccoon in the headset is our dispatcher. Calm on the radio, a little bit of a smart mouth, and
          always thinking about what&apos;s next. That&apos;s the spirit of the whole site.
        </p>
        <p>
          Got a question, or spot something wrong? Email me at{" "}
          <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>.
        </p>
      </div>
    </>
  );
}
