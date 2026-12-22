"use client";

import { useEffect } from "react";
import { UTM, type QuoteSource } from "@/lib/quote";

// Remembers, for this browser tab only, where the visitor came from when they first opened Truckling.
// The turbo quote form sends it along so the owner knows which Facebook post or video brought the request.
// Nothing is sent anywhere unless the visitor sends that form.
export const ARRIVAL_KEY = "truckling:arrival";

const bare = (url: string) => {
  try {
    const u = new URL(url);
    return u.origin + u.pathname;
  } catch {
    return "";
  }
};

export function readArrival(): QuoteSource | null {
  try {
    return JSON.parse(sessionStorage.getItem(ARRIVAL_KEY) ?? "null");
  } catch {
    return null;
  }
}

export default function ArrivalNote() {
  useEffect(() => {
    try {
      if (sessionStorage.getItem(ARRIVAL_KEY)) return;
      const params = new URLSearchParams(location.search);
      const utm: QuoteSource["utm"] = {};
      for (const k of UTM) {
        const v = params.get(k);
        if (v) utm[k] = v.slice(0, 100);
      }
      const ref = document.referrer && new URL(document.referrer).host !== location.host ? bare(document.referrer) : "";
      const note: QuoteSource = { referrer: ref, landing: location.pathname, utm };
      sessionStorage.setItem(ARRIVAL_KEY, JSON.stringify(note));
    } catch {}
  }, []);
  return null;
}
