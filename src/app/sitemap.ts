import type { MetadataRoute } from "next";
import { steps } from "@/content/checklist";
import { guides } from "@/content/guides";
import { lastVerified as turboVerified } from "@/content/turbo";
import { site } from "@/lib/site";
import { isoDay } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...["", "/start", "/tracker", "/lookup", "/which-brokers", "/tools", "/guides", "/rocco", "/about", "/privacy", "/disclaimer"].map((p) => ({ url: `${site.url}${p}` })),
    { url: `${site.url}/turbo-health`, lastModified: isoDay(turboVerified) },
    ...guides.filter((g) => !g.mergedInto).map((g) => ({ url: `${site.url}/guides/${g.slug}`, lastModified: isoDay(g.lastVerified) })),
    ...steps.map((s) => ({ url: `${site.url}/start/${s.slug}`, lastModified: isoDay(s.lastVerified) })),
  ];
}
