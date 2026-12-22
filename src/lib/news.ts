// The "new guides and trucking updates" list. Kept apart from reminders and accounts, so counting it counts real subscribers.
export const NEWS_LABEL = "Send me new guides and trucking updates (no spam, unsubscribe anytime).";
/** Shown under the button on the "One email a month" box. Pressing the button is agreeing to this. */
export const FIRST_YEAR_LABEL = "By signing up, you agree to get up to one email a month from Truckling with trucking updates and new guides. Unsubscribe anytime.";

/** Which page the box was on, so we can see where people sign up. Guides use their address, like "guide:hotshot-trucking". */
export type FirstYearPlace = "home-page" | "start-page" | `guide:${string}`;
export const isFirstYearPlace = (v: unknown): v is FirstYearPlace =>
  typeof v === "string" && /^(home-page|start-page|guide:[a-z0-9-]{1,60})$/.test(v);

/** What we save when someone signs up: who, where, when, and the exact words they agreed to. */
export const newsRecord = (email: string, source: "reminder-form" | "my-company" | FirstYearPlace) => ({
  email,
  consent: true,
  consentText: isFirstYearPlace(source) ? FIRST_YEAR_LABEL : NEWS_LABEL,
  source,
  signedUpAt: new Date().toISOString(),
});
