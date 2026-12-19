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
      <PageHead title="Privacy" intro={`Short version: we collect very little, and we tell you exactly what. Last updated ${LAST_UPDATED}.`} />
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
            <strong>Details you type into our tools</strong>, like a USDOT number for a lookup. We use
            it to fetch public records and show you results. We leave out owner names, phone numbers, emails and street
            addresses, even when the public files include them. What you enter in the deadline tracker stays in your
            browser.
          </li>
          <li>
            <strong>Basic visit counts.</strong> We use Vercel&apos;s analytics to count visits, without cookies
            and without tracking you across other sites. We also keep a plain tally of how often each tool gets used,
            never who used it or what they typed.
          </li>
        </ul>

        <h2 id="chat">Ask the Dispatcher</h2>
        <p>
          When you ask a question, we save the words you typed and the month, so we know which guides to write next. We
          don&apos;t save who asked. We automatically remove email addresses, links and long numbers first, and delete
          the log after about 13 months. Please don&apos;t type private details. If we spot a Social Security number,
          PIN, password or card number, we don&apos;t save that question at all.
        </p>
        <p>
          There&apos;s a limit of 10 questions a day. To count them, we keep a scrambled version of your internet
          address for one day. It isn&apos;t linked to your questions.
        </p>

        <h2>What we don&apos;t do</h2>
        <ul>
          <li>We don&apos;t sell or rent your email address or questions.</li>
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
          The site is hosted by Vercel. Email signups and chat questions are stored with Upstash, a database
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
