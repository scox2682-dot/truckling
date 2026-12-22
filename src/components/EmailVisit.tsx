"use client";

import { useEffect } from "react";
import { emailVisit } from "@/lib/email-visit";

// Adds one to a plain total when someone arrives from a link in our monthly email. Sends only the email's tag, like "jan-2027".
// The browser tab remembers it was counted, so reloading the page doesn't count twice.
export default function EmailVisit() {
  useEffect(() => {
    try {
      const tag = emailVisit(location.search);
      if (!tag || sessionStorage.getItem("truckling:email-visit") === tag) return;
      sessionStorage.setItem("truckling:email-visit", tag);
      navigator.sendBeacon("/api/count/email", tag);
    } catch {}
  }, []);
  return null;
}
