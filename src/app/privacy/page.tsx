import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Truckling collects, why, and what we never ask for.",
};

const LAST_UPDATED = "December 18, 2026";

export default function Privacy() {
  return (
    <>
      <PageHead title="Privacy" intro={`Short version: we collect very little, and we never sell it. Last updated ${LAST_UPDATED}.`} />
      <div className="container page-body prose">
        <h2>What we never ask for</h2>
        <p>
          We never ask for your Social Security number, your USDOT PIN, or any password. If someone claiming to
          be Truckling asks for one, it isn&apos;t us.
        </p>

        <h2>What we collect</h2>
        <ul>
          <li>
            <strong>Your email address</strong>, only if you sign up for deadline reminders. We use it to send
            those reminders and nothing else.
          </li>
          <li>
            <strong>Quote requests</strong>, only if you fill out a &ldquo;Request a quote&rdquo; form. We keep
            what you type so we can reply.
          </li>
          <li>
            <strong>Details you type into our tools</strong>, like a USDOT number for a lookup. We use
            it to fetch public records and show you results. We leave out owner names, phone numbers, emails and street
            addresses, even when the public files include them. What you enter in the deadline tracker stays in your
            browser.
          </li>
          <li>
            <strong>Basic visit counts.</strong> We use privacy-friendly analytics that count visits without
            cookies and without tracking you across other sites.
          </li>
        </ul>

        <h2>What we don&apos;t do</h2>
        <ul>
          <li>We don&apos;t sell or rent your information.</li>
          <li>We don&apos;t use advertising cookies or tracking pixels.</li>
          <li>We don&apos;t file anything with any agency on your behalf.</li>
        </ul>

        <h2>Videos</h2>
        <p>
          Some pages may have short videos hosted by YouTube. Nothing loads from YouTube until you press play. After
          that, YouTube&apos;s own privacy terms apply.
        </p>

        <h2>Who helps us run the site</h2>
        <p>
          The site is hosted by Vercel. Email signups and quote requests are stored with a third-party database
          service. These companies process data for us under their own privacy terms.
        </p>

        <h2>Your choices</h2>
        <p>
          Want your email removed, or want to see what we have? Email{" "}
          <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a> and we&apos;ll take care of it.
        </p>

        <h2>Changes</h2>
        <p>If this policy changes, we&apos;ll update this page and the date at the top.</p>
      </div>
    </>
  );
}
