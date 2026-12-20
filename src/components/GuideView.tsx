"use client";

import { useEffect } from "react";
import { track } from "@/lib/ga";

/** Counts a guide being opened. */
export default function GuideView({ slug }: { slug: string }) {
  useEffect(() => {
    const t = setTimeout(() => track("guide_view", { guide: slug }), 100);
    return () => clearTimeout(t);
  }, [slug]);
  return null;
}
