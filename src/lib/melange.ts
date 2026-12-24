// Turbo quotes go to Melange Turbo's own form. Its labels must be spelled exactly, or it saves "unknown".
import type { QuoteSource } from "./quote.ts";

export type MelangeLabel = "truckling-turbo-page" | "truckling-guide" | "truckling-video" | "truckling-reply";

export const melangeUrl = (label: MelangeLabel = "truckling-turbo-page") => `https://melangeturbo.com/quote/?from=${label}`;

/** How the visitor reached us, from the note taken when they first opened the site. */
export function melangeLabel(arrival: QuoteSource | null): MelangeLabel {
  const medium = arrival?.utm?.utm_medium;
  if (medium === "turbo") return "truckling-video"; // the /turbo short address shown in videos
  if (medium === "group" || medium === "reply" || medium === "comment") return "truckling-reply";
  if (arrival?.landing?.startsWith("/guides/")) return "truckling-guide";
  return "truckling-turbo-page";
}
