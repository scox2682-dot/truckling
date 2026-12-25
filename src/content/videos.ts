// ---------------------------------------------------------------------------------------------
// GUIDE VIDEOS: paste a YouTube link between the quotes next to a guide. Leave "" for no video.
//   link:     any YouTube or YouTube Shorts link
//   uploaded: the day it went up on YouTube, like "January 5, 2027" (Google needs this date)
// ---------------------------------------------------------------------------------------------
export type GuideVideo = { link: string; uploaded: string };

export const guideVideos: Record<string, GuideVideo> = {
  "mcs-150": { link: "", uploaded: "" },
  "usdot-number": { link: "", uploaded: "" },
  "hotshot-trucking": { link: "", uploaded: "" },
  "fmcsa-scam-emails": { link: "", uploaded: "" },
  "dot-number-calls": { link: "", uploaded: "" },
  "mc-vs-dot-number": { link: "", uploaded: "" },
  "ucr-explained": { link: "https://www.youtube.com/shorts/OtBfQU4Zvqg", uploaded: "December 19, 2026" },
  "ifta-for-first-timers": { link: "https://www.youtube.com/shorts/WcLW1lYfOUE", uploaded: "December 19, 2026" },
  "motus-step-by-step": { link: "", uploaded: "" },
  "motus-stuck": { link: "https://www.youtube.com/shorts/LxSiLdQg_NQ", uploaded: "December 19, 2026" },
  "set-up-with-brokers": { link: "", uploaded: "" },
  "turbo-warning-signs": { link: "", uploaded: "" },
};

/** Turns a YouTube link into what the page needs. Returns null if it's empty or isn't a YouTube link. */
export function parseVideo(video?: GuideVideo): { id: string; short: boolean; uploaded: string } | null {
  const link = video?.link.trim();
  if (!link) return null;
  let url: URL;
  try {
    url = new URL(/^https?:/i.test(link) ? link : `https://${link}`);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www|m)\./, "");
  const [first, second] = url.pathname.split("/").filter(Boolean);
  let id: string | null | undefined;
  if (host === "youtu.be") id = first;
  else if (host === "youtube.com") id = ["shorts", "embed", "live"].includes(first) ? second : url.searchParams.get("v");
  if (!id || !/^[\w-]{11}$/.test(id)) return null;
  return { id, short: first === "shorts", uploaded: Number.isNaN(Date.parse(video!.uploaded)) ? "" : video!.uploaded };
}

// Raccoon-narrated short videos on the home page, tools and checklist steps.
// To publish one: upload it to YouTube as a Short, then add it here with its video ID
// (the part after youtube.com/shorts/). A spot with no videos stays invisible on the live site.

export type Video = { id: string; title: string };

export const videos: {
  home: Video[];
  tracker: Video[];
  lookup: Video[];
  turbo: Video[];
  steps: Record<string, Video[]>; // key: checklist step slug, e.g. "motus-account"
} = {
  home: [],
  tracker: [],
  lookup: [],
  turbo: [],
  steps: {},
};

export type Placement = "home" | "tracker" | "lookup" | "turbo" | `step:${string}`;

export const videosFor = (p: Placement): Video[] =>
  p.startsWith("step:") ? (videos.steps[p.slice(5)] ?? []) : videos[p as "home" | "tracker" | "lookup" | "turbo"];
