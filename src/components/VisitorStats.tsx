"use client";

import { Analytics } from "@vercel/analytics/next";

// Counts page views without cookies. Everything after "?" is dropped, so USDOT and MC numbers
// from lookup and tracker links never reach the stats.
export default function VisitorStats() {
  return <Analytics beforeSend={(e) => ({ ...e, url: e.url.split(/[?#]/)[0] })} />;
}
