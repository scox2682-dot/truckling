import type { Metadata } from "next";
import AccountHint from "@/components/AccountHint";
import Mascot from "@/components/Mascot";
import IndependenceNotice from "@/components/IndependenceNotice";
import Tracker from "@/components/Tracker";
import VideoSlot from "@/components/VideoSlot";

export const metadata: Metadata = {
  title: "Trucking deadline tracker: MCS-150, UCR, IFTA, Form 2290",
  description:
    "Enter your USDOT number and get your own calendar of trucking deadlines: MCS-150 biennial update, UCR, IFTA quarterly returns, Form 2290 and Clearinghouse queries.",
};

export default function TrackerPage() {
  return (
    <>
      <section className="page-head">
        <div className="container head-with-art">
          <div>
            <h1>Deadline tracker</h1>
            <p>
              Tell the dispatcher what you run. You&apos;ll get your own deadline calendar. Green means on track.
              Amber means due within 30 days. Red means it&apos;s past due.
            </p>
            <p className="verified">Rules last verified against official sources: December 18, 2026</p>
          </div>
          <Mascot pose="laptop" size={170} className="head-art" />
        </div>
      </section>
      <div className="container page-body">
        <div className="prose">
          <IndependenceNotice />
          <p className="fine-muted">
            This tracker shows dates based on the official rules. It can&apos;t tell whether you&apos;ve filed, or
            whether you meet every rule that applies to you. Your Motus account, your base state and the IRS have the
            final word.
          </p>
        </div>
        <AccountHint />
        <Tracker />
        <VideoSlot placement="tracker" />
      </div>
    </>
  );
}
