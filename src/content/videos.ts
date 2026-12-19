// Raccoon-narrated short videos.
// To publish one: upload it to YouTube as a Short, then add it here with its video ID
// (the part after youtube.com/shorts/). A spot with no videos stays invisible on the live site.

export type Video = { id: string; title: string };

export const videos: {
  home: Video[];
  tracker: Video[];
  lookup: Video[];
  steps: Record<string, Video[]>; // key: checklist step slug, e.g. "motus-account"
} = {
  home: [],
  tracker: [],
  lookup: [],
  steps: {},
};

export type Placement = "home" | "tracker" | "lookup" | `step:${string}`;

export const videosFor = (p: Placement): Video[] =>
  p.startsWith("step:") ? (videos.steps[p.slice(5)] ?? []) : videos[p as "home" | "tracker" | "lookup"];
