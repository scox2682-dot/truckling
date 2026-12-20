// Google Analytics. Does nothing until NEXT_PUBLIC_GA_ID is set (see .env.example).
// Only the page address is sent, never what follows "?": lookup links hold USDOT numbers and unsubscribe links hold private codes.
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";

type Params = Record<string, string | boolean>;
type Queue = { dataLayer?: unknown[] };

// Where visitors have to agree before analytics cookies are used: the EU, Iceland, Liechtenstein, Norway, the UK and Switzerland.
const ASK_FIRST = "AT BE BG HR CY CZ DE DK EE ES FI FR GR HU IE IT LT LU LV MT NL PL PT RO SE SI SK IS LI NO GB CH".split(" ");

const bare = (url: string) => url.split(/[?#]/)[0];

// Google's script only understands the "arguments" object, so this can't be an arrow function.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function gtag(..._args: unknown[]) {
  // eslint-disable-next-line prefer-rest-params
  ((window as Queue).dataLayer ??= []).push(arguments);
}

let started = false;
/** Must run before Google's script does. Otherwise the script sends a page view of its own, without these privacy settings. */
export function start() {
  if (started || !GA_ID) return;
  started = true;
  const off = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };
  gtag("consent", "default", { ...off, analytics_storage: "granted" });
  gtag("consent", "default", { ...off, analytics_storage: "denied", region: ASK_FIRST });
  gtag("js", new Date());
  gtag("set", { page_location: bare(location.href), page_referrer: bare(document.referrer) });
  gtag("config", GA_ID, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
}

/** Send one event. Never include anything a visitor typed. */
export function track(event: string, params: Params = {}) {
  if (!GA_ID) return;
  start();
  const page_location = bare(location.href);
  gtag("set", { page_location });
  gtag("event", event, { ...params, page_location });
}
