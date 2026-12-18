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
  // Mascot artwork. To swap in the final art, drop the new file into /public/brand/
  // and change this path. Any .svg, .png or .webp works.
  mascot: {
    src: "/brand/raccoon-dispatcher.svg",
    alt: "Truckling's raccoon dispatcher wearing a headset",
  },
  independenceNotice:
    "Independent guide. Not affiliated with FMCSA, USDOT or any government agency. File directly at motus.dot.gov.",
} as const;
