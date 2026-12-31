"use client";

import { useEffect } from "react";
import { aiVisit } from "@/lib/ai-visit";
import { emailVisit } from "@/lib/email-visit";
import { socialVisit } from "@/lib/social";

// Adds one to a plain total when someone arrives from a link in our monthly email or one of our social links, or from an AI app.
// Sends only the tag, like "jan-2027" or "tiktok-bio". The browser tab remembers, so reloading doesn't count twice.
export default function EmailVisit() {
  useEffect(() => {
    try {
      for (const [kind, tag] of [["email", emailVisit(location.search)], ["social", socialVisit(location.search)], ["ai", aiVisit(location.search, document.referrer)]]) {
        if (!tag || sessionStorage.getItem(`truckling:${kind}-visit`) === tag) continue;
        sessionStorage.setItem(`truckling:${kind}-visit`, tag);
        navigator.sendBeacon(`/api/count/${kind}`, tag);
      }
    } catch {}
  }, []);
  return null;
}
