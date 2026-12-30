// Our social accounts and the short links for their bios. Pure data, unit-tested in tests/social.test.mts.

/** Accounts shown in the footer and told to Google. */
export const ACCOUNTS = [
  { name: "TikTok", url: "https://www.tiktok.com/@trucklinghq" },
  { name: "Instagram", url: "https://www.instagram.com/trucklinghq/" },
  { name: "YouTube", url: "https://www.youtube.com/@TrucklingHQ" },
  { name: "Facebook", url: "https://www.facebook.com/profile.php?id=61596272445546" },
] as const;

/** Short address, then where it was shared and how. "tt" is for TikTok ads, "turbo" is shown in turbo videos. Most land on /start. */
export const LINKS = [
  { path: "tiktok", source: "tiktok", medium: "bio" },
  { path: "tt", source: "tiktok", medium: "ad" },
  { path: "instagram", source: "instagram", medium: "bio" },
  { path: "youtube", source: "youtube", medium: "bio" },
  { path: "facebook", source: "facebook", medium: "bio" },
  { path: "turbo", source: "video", medium: "turbo", to: "/turbo-health" },
  // One per video, so we can tell which videos bring people. To add one, add a line. To point one somewhere else, change "to".
  { path: "trailer", source: "video", medium: "trailer", to: "/guides/hotshot-trucking" }, // long video 1
  { path: "authority", source: "video", medium: "authority", to: "/start/operating-authority" }, // long video 2
  { path: "lease", source: "video", medium: "lease", to: "/guides/hotshot-trucking" }, // long video 3, until it has its own guide
  { path: "truck", source: "video", medium: "truck", to: "/" }, // "Will your truck work?" demo
] as const;

export const linkRedirects = () =>
  LINKS.map((l) => ({ source: "/" + l.path, destination: `${"to" in l ? l.to : "/start"}?utm_source=${l.source}&utm_medium=${l.medium}`, permanent: false }));

/** The name a visit is counted under, like "tiktok-bio". Only our own links are accepted. */
export const socialName = (v: string | null) => (v && LINKS.some((l) => `${l.source}-${l.medium}` === v) ? v : null);

/** The count name, when the address came from one of our short links. */
export function socialVisit(search: string): string | null {
  const q = new URLSearchParams(search);
  return socialName(`${q.get("utm_source")}-${q.get("utm_medium")}`);
}
