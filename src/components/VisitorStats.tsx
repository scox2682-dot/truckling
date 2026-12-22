"use client";

import { Analytics } from "@vercel/analytics/next";
import { statsUrl } from "@/lib/stats-url";

// Counts page views without cookies. Everything after "?" is dropped except our own link tags (like which email
// a visit came from), so USDOT and MC numbers from lookup and tracker links never reach the stats.
export default function VisitorStats() {
  return <Analytics beforeSend={(e) => ({ ...e, url: statsUrl(e.url) })} />;
}
