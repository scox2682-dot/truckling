import { parseVideo } from "./videos.ts";

// Rocco's episodes for /rocco. To add one: save its cover picture in public/rocco (720 by 1280),
// then add it to the end of this list. The page shows the newest first.
export type Episode = { number: number; title: string; link: string; uploaded: string; cover: string; story: string };

export const series = { title: "Lost on Christmas Eve", total: 4 };

export const episodes: Episode[] = [
  {
    number: 1,
    title: "Not on the Map",
    link: "https://www.youtube.com/shorts/9NpUfY9G8h8",
    uploaded: "December 20, 2026",
    cover: "/rocco/episode-1.jpg",
    story: "It's Christmas Eve. Rocco has 26 pallets of paper towels to drop and a promise to keep: home by Christmas morning. Then his GPS calls him \"dear.\"",
  },
  {
    number: 2,
    title: "We Weren't Always Animals",
    link: "https://www.youtube.com/shorts/pj9SH9DGTaQ",
    uploaded: "December 20, 2026",
    cover: "/rocco/episode-2.jpg",
    story: "Rocco meets the other drivers the GPS called \"dear.\" They used to have trucks. Now they have fur.",
  },
  {
    number: 3,
    title: "He Robbed the Witch",
    link: "https://www.youtube.com/shorts/9_GPIDbGQJk",
    uploaded: "December 21, 2026",
    cover: "/rocco/episode-3.jpg",
    story: "Rocco knocks on the gingerbread door. Her spell bounces off his safety vest. Then Granny finally tells him why she keeps the truckers.",
  },
  {
    number: 4,
    title: "Christmas Morning",
    link: "https://www.youtube.com/shorts/pqnEnuXbIf8",
    uploaded: "December 23, 2026",
    cover: "/rocco/episode-4.jpg",
    story: "Granny wants her scroll back. Rocco promised a little girl he would be home for Christmas, and he is still on the clock.",
  },
];

/** The episode's video ID, or null if the link is empty or isn't a YouTube link. */
export const episodeVideo = (e: Episode) => parseVideo({ link: e.link, uploaded: e.uploaded });
