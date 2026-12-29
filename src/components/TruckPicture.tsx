"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import TruckDrawing from "@/components/TruckDrawing";
import type { mountPickup } from "@/rig/pickup-scene";

type Live = Awaited<ReturnType<typeof mountPickup>>;

/** A still picture of our pickup first. The 3D one downloads only if someone taps for it. */
export default function TruckPicture({ truck, trailer }: { truck: string; trailer: string | null }) {
  const holder = useRef<HTMLDivElement>(null);
  const live = useRef<Live | null>(null);
  const [state, setState] = useState<"still" | "loading" | "live" | "failed">("still");
  const towing = trailer !== null;
  const towingNow = useRef(towing);
  // 26,001 lb and up isn't a pickup, so use the plain drawing of a big truck.
  const big = Number(truck.replace(/[,\s]/g, "")) >= 26001;

  useEffect(() => {
    towingNow.current = towing;
    live.current?.setTrailer(towing);
  }, [towing]);
  useEffect(() => () => live.current?.dispose(), []);
  useEffect(() => {
    if (!big || !live.current) return;
    live.current.dispose();
    live.current = null;
    setState("still");
  }, [big]);

  if (big) return <TruckDrawing truck={truck} trailer={trailer} />;

  async function spin() {
    setState("loading");
    try {
      const { mountPickup } = await import("@/rig/pickup-scene");
      if (!holder.current) return;
      live.current = await mountPickup(holder.current);
      live.current.setTrailer(towingNow.current);
      setState("live");
    } catch {
      setState("failed");
    }
  }

  return (
    <figure className="truck-art photo">
      <div className="truck-stage">
        {state !== "live" && (
          <Image
            src={`/rig-models/pickup-${towing ? "trailer" : "alone"}.webp`}
            alt={towing ? "A pickup pulling a gooseneck flatbed trailer" : "A pickup with no trailer"}
            width={1000}
            height={563}
            priority
          />
        )}
        <div ref={holder} className="truck-live" />
        {(state === "still" || state === "loading") && (
          <button type="button" className="truck-spin" onClick={spin} disabled={state === "loading"}>
            {state === "loading" ? "Loading…" : "Spin it in 3D"}
          </button>
        )}
      </div>
      <figcaption>
        Example picture, not your exact truck{state === "live" && ". Drag to spin."}
        {state === "failed" && ". 3D isn't working on this device."}
      </figcaption>
    </figure>
  );
}
