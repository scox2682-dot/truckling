import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import Unsubscribe from "@/components/Unsubscribe";

export const metadata: Metadata = { title: "Stop reminders", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <>
      <PageHead title="Stop reminders" intro="No hard feelings. The tracker is here whenever you need it." />
      <div className="container page-body prose"><Unsubscribe /></div>
    </>
  );
}
