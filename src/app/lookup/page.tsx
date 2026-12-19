import type { Metadata } from "next";
import CarrierLookup from "@/components/CarrierLookup";
import IndependenceNotice from "@/components/IndependenceNotice";
import Mascot from "@/components/Mascot";
import VideoSlot from "@/components/VideoSlot";

export const metadata: Metadata = {
  title: "Free USDOT and MC number lookup",
  description:
    "Look up a trucking company by USDOT or MC number. See its status, operating authority, insurance on file and fleet size from FMCSA's public data, in plain English.",
};

export default function LookupPage() {
  return (
    <>
      <section className="page-head">
        <div className="container head-with-art">
          <div>
            <h1>DOT / MC lookup</h1>
            <p>Got a number? Let&apos;s run it. See who they are, whether their authority is active, and what insurance is on file.</p>
            <p className="verified">Data definitions last verified against official sources: December 18, 2026</p>
          </div>
          <Mascot pose="laptop" size={150} className="head-art" decorative />
        </div>
      </section>
      <div className="container page-body">
        <div className="prose"><IndependenceNotice /></div>
        <CarrierLookup />
        <VideoSlot placement="lookup" />
      </div>
    </>
  );
}
