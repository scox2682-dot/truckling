import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import { accountsOn } from "@/lib/accounts";
import { ADS_ON } from "@/lib/ads";
import { GA_ID } from "@/lib/ga";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Truckling collects, why, and what we never ask for.",
};

const LAST_UPDATED = "December 23, 2026";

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
            <strong>Signing up takes one more click.</strong> We email you a link, and you&apos;re only added when you press the
            button it opens. Until then we hold what you typed for up to 7 days, then it&apos;s deleted.
          </li>
          <li>
            <strong>Your email address</strong>, only if you sign up for deadline reminders. We use it to send
            those reminders, and nothing else unless you also ask for new guides and updates. Every reminder has a link that takes you off the list and deletes your email
            from it. To avoid sending one twice, we keep a scrambled record of what we sent for about two months.
          </li>
          <li>
            <strong>Your email address for new guides and updates</strong>, only if you tick that box or use the
            &ldquo;One email a month&rdquo; form. It&apos;s a separate
            list. We save your email, where you signed up, when, and the words you agreed to. You can{" "}
            <a href="/unsubscribe">unsubscribe</a> anytime, which deletes your email from the list.
          </li>
          <li id="quotes">
            <strong>Turbo quote requests</strong>, only if you send the quote form on the Turbo Health page. Melange Turbo
            is a turbo business owned by Truckling&apos;s founder. We save what you type and email it to ourselves: your name, phone and/or email, engine,
            turbo part number, what&apos;s going wrong, whether the truck is down, how many, the state and ZIP code it ships to, your notes, and how you
            found us. The form also sends where you came from: the website that sent you to Truckling (just the site and
            page, like facebook.com), the first Truckling page you opened, and any campaign tags in the link you clicked. Your
            browser keeps that note only until you close the tab, and it isn&apos;t sent unless you send the form. We use
            all this only to answer your request and to see which posts and videos bring people in. We keep it until
            it&apos;s no longer needed, or until you ask us to delete it. We never take payment on the site, and never ask for
            card numbers.
          </li>
          <li>
            <strong>Your email address for turbo news</strong>, if you joined that list on the Turbo Health page before it
            closed. We use it only to contact you about Melange Turbo. It&apos;s a separate list, so joining one never
            adds you to another.
          </li>
          <li>
            <strong>Feedback you send</strong> from the About page: your message, when you sent it, and your email and what
            describes you if you choose to add them. Only we read it, to improve Truckling and to write back if you
            left an email. We keep it until it&apos;s no longer useful, or until you ask us to delete it. Please don&apos;t
            include Social Security numbers, PINs or passwords. If we spot one, we don&apos;t save the message.
          </li>
          <li>
            <strong>Details you type into our tools</strong>, like a USDOT number for a lookup. We use
            it to fetch public records and show you results. We leave out owner names, phone numbers, emails and street
            addresses, even when the public files include them. What you enter in the deadline tracker, and the
            checklist steps you tick, stay in your browser{accountsOn && <> unless you sign in</>}.
          </li>
          <li>
            <strong>Basic visit counts.</strong> We use Vercel&apos;s analytics to count visits, without cookies
            and without tracking you across other sites. Links we share can carry a tag, like which email or post it was in, so
            we can count visits from each one. The tag never says who you are. For our own emails, we keep a
            total of visits for each email, and for each of the short links on our social accounts and in our videos. We also keep a plain tally of how often each tool gets used,
            never who used it or what they typed. When someone leaves an email list, we add one to a daily count and keep no address.
          </li>
          {GA_ID && (
            <li>
              <strong>Google Analytics.</strong> It uses cookies to count visits and see which pages, guides, videos and
              checklist steps people use, plus your device type and general area. We turned off its advertising features. We
              remove USDOT numbers and anything else you type from what we send. For visitors in the EU, UK, Norway, Iceland,
              Liechtenstein and Switzerland, it runs without cookies. See{" "}
              <a href="https://policies.google.com/technologies/partner-sites">how Google uses this information</a>, or block it
              with <a href="https://tools.google.com/dlpage/gaoptout">Google&apos;s opt-out add-on</a>.
            </li>
          )}
        </ul>

        {accountsOn && (
          <>
            <h2 id="accounts">If you sign in</h2>
            <p>Signing in is optional. Everything on Truckling works without it. If you do, we save these so they follow you between devices:</p>
            <ul>
              <li>Your USDOT number</li>
              <li>Which checklist steps you&apos;ve ticked</li>
              <li>Which deadline reminders you picked</li>
            </ul>
            <p>
              Sign-in is handled by a company called <a href="https://clerk.com/legal/privacy">Clerk</a>. Clerk keeps
              your email address and sign-in records, such as your device and when you signed in. If you use Google,
              Clerk also gets your name and profile photo from Google. There&apos;s no password to store. Clerk uses
              cookies to keep you signed in, and they only load once you open My Company.
            </p>
            <p>
              To erase it all, open My Company and choose &ldquo;Delete my account and data.&rdquo; That deletes what we
              saved, your sign-in, and any email signup under the same email address. It happens right away and
              can&apos;t be undone.
            </p>
          </>
        )}

        <h2 id="chat">Ask the Dispatcher</h2>
        <p>
          When you ask a question, we save the words you typed and the month, so we know which guides to write next. We
          don&apos;t save who asked. We automatically remove email addresses, links and long numbers first, and delete
          the log after about 13 months. Please don&apos;t type private details. If we spot a Social Security number,
          PIN, password or card number, we don&apos;t save that question at all.
        </p>
        <p>
          There&apos;s a limit of 10 questions a day. To count them, we keep a scrambled version of your internet
          address for one day. It isn&apos;t linked to your questions. The feedback, email signup and turbo quote forms
          have daily limits that work the same way.
        </p>
        {process.env.CHAT_AI === "on" && (
          <p>
            Some answers are written by AI, and we label those. For them, your question goes through Vercel to the U.S.
            company that runs the AI model. We don&apos;t send your name, email or account details with it.
          </p>
        )}

        <h2 id="ads">Advertising</h2>
        {ADS_ON ? (
          <>
            <p>
              Our guide pages show ads from Google AdSense, always labeled &ldquo;Advertisement.&rdquo; The checklist,
              deadline tracker and lookup don&apos;t have ads.
            </p>
            <p>
              Third-party vendors, including Google, use cookies to show ads based on your earlier visits to this site
              and others. Google&apos;s advertising cookies let Google and its partners do that. Google&apos;s{" "}
              <a href="https://policies.google.com/technologies/partner-sites">partner sites page</a> explains how it
              uses this information. You can turn off personalized ads in{" "}
              <a href="https://adssettings.google.com">Google&apos;s Ads Settings</a>, or opt out of many other
              companies&apos; at <a href="https://www.aboutads.info/choices">aboutads.info</a>.
            </p>
            <p>Where the law requires it, you&apos;ll be asked for your choice before any advertising cookies are used.</p>
          </>
        ) : (
          <p>
            There are no ads on Truckling today, and no advertising cookies. If that changes, this page will say which
            companies are involved, the cookies they use, and how to opt out.
          </p>
        )}

        <h2>What we don&apos;t do</h2>
        <ul>
          <li>We don&apos;t sell or rent your email address or questions.</li>
          {!ADS_ON && <li>We don&apos;t use advertising cookies.</li>}
          <li>We don&apos;t file anything with any agency on your behalf.</li>
        </ul>

        <h2>Videos</h2>
        <p>
          Some pages may have short videos hosted by YouTube. Nothing loads from YouTube until you press play. After
          that, YouTube&apos;s own privacy terms apply.
        </p>

        <h2>Who helps us run the site</h2>
        <p>
          The site is hosted by Vercel. Email signups, feedback, turbo quote requests, chat questions{accountsOn && <> and saved company details</>} are stored with Upstash, a database
          service. When you email us at {site.contactEmail}, a service called{" "}
          <a href="https://improvmx.com/privacy-policy/">ImprovMX</a> forwards your message to our Gmail inbox. Reminder emails, and the email we get for each turbo quote request, are
          sent through <a href="https://resend.com/legal/privacy-policy">Resend</a>. These companies process data for us under their own privacy terms.
        </p>

        <h2>Your choices</h2>
        <p>
          Want to stop our emails? Use the <a href="/unsubscribe">stop emails page</a>. Want to see what we have, or have it
          deleted? Email{" "}
          <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a> and we&apos;ll take care of it.
        </p>

        <h2>Changes</h2>
        <p>If this policy changes, we&apos;ll update this page and the date at the top.</p>
      </div>
    </>
  );
}
