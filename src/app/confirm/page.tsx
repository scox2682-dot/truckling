import type { Metadata } from "next";
import ConfirmSignup from "@/components/ConfirmSignup";
import PageHead from "@/components/PageHead";

export const metadata: Metadata = { title: "Confirm your email", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default function Page() {
  return (
    <>
      <PageHead title="One last step" intro="Press the button so we know this address is yours." />
      <div className="container page-body prose"><ConfirmSignup /></div>
    </>
  );
}
