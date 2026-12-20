import type { Metadata } from "next";
import Link from "next/link";
import BrokerMatch from "@/components/BrokerMatch";
import IndependenceNotice from "@/components/IndependenceNotice";
import Mascot from "@/components/Mascot";
import { brokers, brokersVerified } from "@/content/brokers";

export const metadata: Metadata = {
  title: "Which brokers work with new authority?",
  description: `Enter how long you've had your authority and what insurance you carry. See how you line up with what ${brokers.length} freight companies ask for, and when you'll have enough time in.`,
};

export default function WhichBrokersPage() {
  return (
    <>
      <section className="page-head">
        <div className="container head-with-art">
          <div>
            <h1>Which brokers will take me?</h1>
            <p>Some brokers work with you after a week. Others want a full year. See where you stand today, and the date that changes.</p>
            <p className="verified">Last checked against each company&apos;s website: {brokersVerified}</p>
          </div>
          <Mascot pose="laptop" size={150} className="head-art" decorative />
        </div>
      </section>
      <div className="container page-body">
        <div className="prose"><IndependenceNotice /></div>
        <BrokerMatch />
        <div className="prose">
          <h2>Before you call</h2>
          <p>
            Get your papers together first. <Link href="/guides/set-up-with-brokers">Here&apos;s what brokers ask for</Link>, and
            what to read before you sign. You can also <Link href="/lookup">look up any broker</Link> to make sure its authority is active.
          </p>
          <p className="fine-muted">
            Companies change their rules, and some look at things that aren&apos;t listed here. Go by what they tell you.
            Company names belong to their owners. They don&apos;t sponsor or endorse Truckling, and we aren&apos;t recommending any of them.
          </p>
        </div>
      </div>
    </>
  );
}
