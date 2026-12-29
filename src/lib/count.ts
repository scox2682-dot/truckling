// Anonymous tally of how often each tool is used. Sends only the event name.
export const EVENTS = ["tracker_used", "calendar_download", "lookup", "broker_check", "email_signup", "video_play", "quote_request", "truck_check", "home_checklist", "home_due_dates"] as const;
export type CountEvent = (typeof EVENTS)[number];

/** Count something once per page visit, from the browser. Never gets in the visitor's way. */
const sent = new Set<CountEvent>();
export function count(event: CountEvent) {
  if (sent.has(event)) return;
  sent.add(event);
  try {
    navigator.sendBeacon("/api/count", event);
  } catch {}
}
