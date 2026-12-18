// One place for site-wide settings. Change values here, not in individual pages.
export const site = {
  name: "Truckling",
  domain: "trucklinghq.com",
  url: "https://trucklinghq.com",
  tagline: "Your friendly dispatcher for starting and running a small trucking company.",
  description:
    "Truckling is a free, independent guide for people starting and running a small U.S. trucking company. Plain-English checklists, deadline reminders and carrier lookups.",
  founder: "Sam Cox",
  location: "Mesa, Arizona",
  copyrightYear: "2026",
  // TODO(Sam): set up this inbox, or give me the address you want shown.
  contactEmail: "hello@trucklinghq.com",
  // Mascot artwork lives in /public/brand/. To swap a pose, replace the file (or change its src/size here).
  // The poses were cut from art/mascot-sheet.webp with scripts/split-mascots.mjs.
  mascots: {
    badge: { src: "/brand/raccoon-badge.png", w: 477, h: 456, alt: "Truckling's raccoon dispatcher in a headset" },
    badgeTruck: { src: "/brand/raccoon-badge-truck.png", w: 481, h: 464, alt: "Truckling's raccoon dispatcher with a semi truck behind him" },
    sunglasses: { src: "/brand/raccoon-sunglasses.png", w: 494, h: 489, alt: "The raccoon dispatcher in sunglasses with arms crossed" },
    wink: { src: "/brand/raccoon-wink.png", w: 417, h: 488, alt: "The raccoon dispatcher winking with a thumbs-up" },
    laptop: { src: "/brand/raccoon-laptop.png", w: 498, h: 452, alt: "The raccoon dispatcher working on a laptop" },
    thumbsUp: { src: "/brand/raccoon-thumbs-up.png", w: 474, h: 465, alt: "The raccoon dispatcher giving a thumbs-up" },
  },
  independenceNotice:
    "Independent guide. Not affiliated with FMCSA, USDOT or any government agency. File directly at motus.dot.gov.",
} as const;
