import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Disclaimer",
  description: "Truckling is an independent guide, not a government agency, and not legal or tax advice.",
};

export default function Disclaimer() {
  return (
    <>
      <PageHead title="Disclaimer" intro="The fine print, kept short." />
      <div className="container page-body prose">
        <p className="notice">{site.independenceNotice}</p>

        <h2>We&apos;re a guide, not the government</h2>
        <p>
          Truckling is an independent website. We are not part of, endorsed by, or affiliated with the Federal
          Motor Carrier Safety Administration (FMCSA), the U.S. Department of Transportation (USDOT), the IRS,
          the UCR Plan, IFTA, or any other government agency or official program.
        </p>

        <h2>We don&apos;t file anything for you</h2>
        <p>
          We never file forms, pay fees, or submit anything on your behalf. We never charge fees to file anything.
          You always file directly with the agencies. We just give you the links.
        </p>

        <h2>This isn&apos;t legal, tax or financial advice</h2>
        <p>
          Truckling explains things in general terms. Your situation may be different. Rules change. Talk to a
          qualified professional before you make a decision that matters.
        </p>

        <h2>We can&apos;t promise you&apos;re all set</h2>
        <p>
          Our tools can help you keep track of dates and steps. They can&apos;t tell you whether you meet every
          rule that applies to you. Only the agencies can decide that.
        </p>

        <h2>Turbo tips</h2>
        <p>
          Our Turbo Health tips are general information, not a diagnosis. Have a qualified mechanic check your truck.
        </p>

        <h2>Check the source</h2>
        <p>
          We work hard to keep information accurate and show the date we last checked it. But mistakes happen,
          and rules change. The official source always wins. If you spot an error, tell us at{" "}
          <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>.
        </p>

        <h2>Links to other sites</h2>
        <p>We link to official and third-party websites. We don&apos;t control them and aren&apos;t responsible for them.</p>
      </div>
    </>
  );
}
