// What brokers publish about who they'll work with. Used by /which-brokers.
// Only add a rule you read on the company's own page. Leave a field out if the page doesn't say.
// Re-check every link every few months, then update brokersVerified and docs/verification-log.md.

export const brokersVerified = "December 19, 2026";

export type Broker = {
  name: string;
  /** How long authority must be active. Leave out if the page gives no number. */
  wait?: { days: number } | { months: number };
  waitText: string; // as the page puts it
  auto?: number; // auto liability, in dollars
  cargo?: number;
  general?: boolean; // $1 million general liability
  noConditional?: boolean; // turns down Conditional and Unsatisfactory safety ratings
  askFirst?: string; // why we can't tell from the page, even with the insurance right
  note?: string;
  url: string;
};

const M = 1_000_000;
const K100 = 100_000;

export const brokers: Broker[] = [
  { name: "C.H. Robinson", wait: { days: 7 }, waitText: "At least 7 days", auto: M, cargo: K100, noConditional: true, url: "https://www.chrobinson.com/en-us/carriers/faq/" },
  { name: "ArcBest (MoLo)", wait: { days: 30 }, waitText: "At least 30 days in a row", auto: M, cargo: K100, general: true, noConditional: true, url: "https://arcb.com/carriers/contract-carriers" },
  { name: "Armstrong Transport Group", wait: { days: 90 }, waitText: "At least 90 days", auto: M, cargo: K100, url: "https://www.armstrongtransport.com/carriers" },
  { name: "Exegistics", wait: { days: 90 }, waitText: "At least 90 days", auto: M, cargo: K100, noConditional: true, url: "https://exegistics.com/transportation-logistics/become-a-carrier/" },
  { name: "Amazon Relay", wait: { days: 180 }, waitText: "At least 180 days", auto: M, cargo: K100, general: true, noConditional: true, note: "You can apply before day 180. Relay has more rules too, like safety scores and $2 million in total general liability.", url: "https://relay.amazon.com/get-started" },
  { name: "TA Services", wait: { days: 181 }, waitText: "More than 180 days", auto: M, cargo: K100, noConditional: true, note: "It looks at your inspection history too.", url: "https://www.taservices.com/carriers/how-to-become-a-carrier/" },
  { name: "Sunset Transportation", wait: { months: 6 }, waitText: "At least 6 months", cargo: K100, general: true, url: "https://www.sunsettrans.com/carriers/" },
  { name: "Arrive Logistics", wait: { days: 365 }, waitText: "365 days or more", auto: M, cargo: K100, general: true, noConditional: true, url: "https://www.arrivelogistics.com/carriers/carrier-portal/" },
  { name: "Allen Lund Company", wait: { months: 12 }, waitText: "At least 1 year", auto: M, cargo: K100, url: "https://www.allenlund.com/registration-criteria" },
  { name: "MODE Global", wait: { months: 12 }, waitText: "At least 1 year without a break", auto: M, cargo: K100, noConditional: true, url: "https://www.modeglobal.com/carriers" },
  { name: "TQL", waitText: "No number given", auto: M, cargo: K100, noConditional: true, askFirst: "TQL has rules on how long you've had authority, but its page doesn't give a number.", url: "https://www.tql.com/carrier-vetting" },
  { name: "Trinity Logistics", waitText: "Not listed", auto: M, cargo: K100, general: true, noConditional: true, askFirst: "Its page doesn't say how long you need your authority.", url: "https://trinitylogistics.com/join-us/join-our-carrier-network" },
  { name: "KCH Transportation", waitText: "Not listed", auto: M, cargo: K100, askFirst: "Its page doesn't say how long you need your authority.", url: "https://www.kchtrans.com/carriers" },
  { name: "J.B. Hunt", waitText: "Not listed", auto: 750_000, askFirst: "Its page doesn't say how long you need your authority. Some loads need more insurance.", url: "https://www.jbhunt.com/our-company/resources/carrier/requirements-and-onboarding" },
  { name: "Schneider (power-only)", waitText: "1 year in business", askFirst: "It wants a year in business, and doesn't list insurance amounts.", url: "https://schneider.com/carriers/power-only" },
];
