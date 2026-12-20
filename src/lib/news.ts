// The "new guides and trucking updates" list. Kept apart from reminders and accounts, so counting it counts real subscribers.
export const NEWS_LABEL = "Send me new guides and trucking updates (no spam, unsubscribe anytime).";

/** What we save when someone ticks the box: who, where, when, and the exact words they agreed to. */
export const newsRecord = (email: string, source: "reminder-form" | "my-company") => ({
  email,
  consent: true,
  consentText: NEWS_LABEL,
  source,
  signedUpAt: new Date().toISOString(),
});
