// Ad settings. Ads only ever appear on guide pages (/turbo-health and /guides/...), never on the
// checklist, tracker, lookup, home page or account pages.
//
// To switch ads on: get approved by Google AdSense, fill in the three values below, make sure the
// hosting plan allows commercial use, then set ADS_ON to true. These IDs are public, not secrets.
export const ADS_ON = false;
/** From AdSense > Account > Account information. Looks like "pub-" plus 16 digits. Also switches on /ads.txt. */
export const ADSENSE_PUBLISHER = "";
/** The ad unit numbers from AdSense > Ads > By ad unit. */
export const AD_UNITS = { article: "", sidebar: "" };
