import { site } from "./site";
import { ACCOUNTS } from "./social";

/** "December 18, 2026" → "2026-12-18" */
export function isoDay(text: string): string {
  return new Date(`${text} UTC`).toISOString().slice(0, 10);
}

const publisher = {
  "@type": "Organization",
  name: site.name,
  url: site.url,
  logo: `${site.url}${site.mascots.badge.src}`,
  sameAs: ACCOUNTS.map((a) => a.url),
};

export const homeData = {
  "@context": "https://schema.org",
  "@graph": [{ "@type": "WebSite", name: site.name, url: site.url, description: site.description }, publisher],
};

/** Tells Google about a guide's video. Google requires the upload date, so we skip this without one. */
export const videoData = (v: { id: string; title: string; description: string; uploaded: string }) => ({
  "@context": "https://schema.org",
  "@type": "VideoObject",
  name: v.title,
  description: v.description,
  thumbnailUrl: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
  // Google wants a time and time zone: noon, Arizona time (no daylight saving).
  uploadDate: `${isoDay(v.uploaded)}T12:00:00-07:00`,
  embedUrl: `https://www.youtube.com/embed/${v.id}`,
});

export const articleData = (a: { title: string; description: string; path: string; lastVerified: string; parent?: { name: string; path: string } }) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Article",
      headline: a.title,
      description: a.description,
      url: `${site.url}${a.path}`,
      image: `${site.url}/opengraph-image.png`,
      dateModified: isoDay(a.lastVerified),
      author: publisher,
      publisher,
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [{ name: "Home", path: "" }, ...(a.parent ? [a.parent] : []), { name: a.title, path: a.path }].map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: c.name,
        item: `${site.url}${c.path}`,
      })),
    },
  ],
});
