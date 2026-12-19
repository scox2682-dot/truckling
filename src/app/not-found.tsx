import type { Metadata } from "next";
import Link from "next/link";
import Mascot from "@/components/Mascot";
import PageHead from "@/components/PageHead";

export const metadata: Metadata = { title: "Wrong turn" };

export default function NotFound() {
  return (
    <>
      <PageHead title="Wrong turn, driver." intro="That page isn't on our map. Let's get you back on the road." />
      <div className="container page-body prose">
        <Mascot pose="wink" size={180} />
        <p><Link href="/" className="btn">Back to home</Link></p>
        <p>Or try the <Link href="/start">startup checklist</Link>, the <Link href="/tracker">deadline tracker</Link> or the <Link href="/lookup">DOT / MC lookup</Link>.</p>
      </div>
    </>
  );
}
