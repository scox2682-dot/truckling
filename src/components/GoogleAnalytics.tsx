"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect, useState } from "react";
import { GA_ID, start, track, unmute } from "@/lib/ga";

/** Loads Google Analytics on every page, and counts page views and clicks on YouTube links. */
export default function GoogleAnalytics() {
  const path = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    start();
    const t = setTimeout(() => setReady(true)); // only now may Google's script load
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => track("page_view", { page_title: document.title }), 100); // lets the new page's title arrive
    return () => clearTimeout(t);
  }, [path]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest("a") : null;
      if (link && /(^|\.)(youtube\.com|youtu\.be)$/.test(link.hostname)) track("youtube_click", { action: "link", link_path: link.pathname });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return ready && <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} onLoad={() => setTimeout(unmute, 1000)} />;
}
