"use client";

import { useEffect, useRef } from "react";

export default function AdUnit({ client, unit }: { client: string; unit: string }) {
  const asked = useRef(false);
  useEffect(() => {
    if (asked.current) return; // one request per spot
    asked.current = true;
    const w = window as unknown as { adsbygoogle?: object[] };
    (w.adsbygoogle ??= []).push({});
  }, []);
  return <ins className="adsbygoogle" style={{ display: "block", width: "100%" }} data-ad-client={client} data-ad-slot={unit} data-ad-format="auto" data-full-width-responsive="false" />;
}
