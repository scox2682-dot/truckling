import type { Step } from "./checklist.ts";

// Stand-alone guides at /guides/<slug>. Same rule as the checklist: check every fact on an
// official page, log it in docs/verification-log.md, and update lastVerified when you re-check.

const VERIFIED = "December 18, 2026";
const FRAUD = { label: "FMCSA: Fraud Alerts", url: "https://www.fmcsa.dot.gov/registration/fraud-alerts" };

export const guides: Step[] = [
  {
    slug: "mcs-150",
    title: "When is my MCS-150 due?",
    short: "Your USDOT number tells you the month and the year.",
    radio: "Grab your USDOT number. The last two digits are all we need.",
    sections: [
      {
        heading: "The short answer",
        paragraphs: [
          "The MCS-150 biennial update is due every 24 months. You file it by the last day of your month, even if nothing about your company changed.",
          "The last digit of your USDOT number gives you the month. The digit before it gives you the year: odd means every odd-numbered year, even means every even-numbered year.",
        ],
      },
      {
        heading: "Find your month",
        table: {
          head: ["Last digit", "Due by the end of"],
          rows: [
            ["1", "January"], ["2", "February"], ["3", "March"], ["4", "April"], ["5", "May"],
            ["6", "June"], ["7", "July"], ["8", "August"], ["9", "September"], ["0", "October"],
          ],
        },
      },
      {
        heading: "An example",
        paragraphs: ["Say your USDOT number is 1234567. It ends in 7, so your month is July. The digit before it is 6, which is even. You'd file by July 31 in even-numbered years."],
      },
      {
        heading: "The temporary pause",
        paragraphs: [
          "FMCSA has temporarily stopped enforcing biennial updates while companies move to Motus. If yours was due on or after June 1, 2026, you have extra time, and your USDOT number won't be inactivated for missing it. FMCSA hasn't said when the pause ends. You can still file now.",
        ],
      },
      {
        heading: "How to file",
        paragraphs: [
          "File your update in Motus. Your company account there also shows your due date. If it doesn't match our math, go with Motus.",
          "Moved, changed your phone number or added trucks? FMCSA wants changes within 30 days. An update in the 12 months before your due date counts as your biennial update.",
        ],
      },
    ],
    action: { label: "Go to Motus (motus.dot.gov)", url: "https://motus.dot.gov/" },
    sources: [
      { label: "FMCSA: When am I required to file a biennial update?", url: "https://www.fmcsa.dot.gov/faq/when-am-i-required-file-biennial-update" },
      { label: "FMCSA: Temporary suspension of the biennial update requirement", url: "https://www.fmcsa.dot.gov/registration/temporary-suspension-biennial-update-requirement" },
    ],
    lastVerified: VERIFIED,
  },
  {
    slug: "fmcsa-scam-emails",
    title: "Is this FMCSA email a scam?",
    short: "How to spot a fake before you click.",
    radio: "Hands off the link for a second. Let's check who's really on the other end.",
    sections: [
      {
        heading: "The short answer",
        paragraphs: [
          "Don't click anything yet. Scammers copy FMCSA emails, forms and websites, and some look very real. If you're not sure, type motus.dot.gov into your browser yourself, or call FMCSA at 1-800-832-5660.",
        ],
      },
      {
        heading: "Signs it's fake",
        bullets: [
          "It asks for your Social Security number or USDOT PIN. FMCSA says its official forms don't require them.",
          "It threatens a fine if you don't answer within a day. FMCSA says it doesn't do that for registration.",
          "The link isn't a real dot.gov address. Watch for lookalikes such as dot.motuswebresources.com. What comes right before the first single slash is what counts.",
          "It tells you to fill in an attached MCS-150. The official form comes only from FMCSA's own forms page.",
          "It's about a \"New MOTUS Portal.\" FMCSA says that one is bogus. The real address is motus.dot.gov.",
        ],
      },
      {
        heading: "Check the sender, but don't stop there",
        paragraphs: [
          "FMCSA says its emails come from addresses with @dot.gov in them. Addresses like safety@fmcsa.gov and audit@fmcsa.gov look right, but FMCSA says they're fake.",
          "A sender's address can be faked too. So even when it looks right, go to the website yourself instead of using the link.",
        ],
      },
      {
        heading: "What about phone calls?",
        paragraphs: [
          "FMCSA says it won't call you right after you apply. Your company's contact details are public, so sales companies may call. They aren't FMCSA.",
        ],
      },
      {
        heading: "Where to report it",
        bullets: [
          "Tell the FMCSA contact center: 1-800-832-5660.",
          "Report it to the Federal Trade Commission at reportfraud.ftc.gov.",
          "Lost money or shared private details? FMCSA also points people to the FBI's Internet Crime Complaint Center at ic3.gov.",
        ],
      },
    ],
    action: { label: "See FMCSA's list of known scams", url: FRAUD.url },
    sources: [FRAUD],
    lastVerified: VERIFIED,
  },
];

export const getGuide = (slug: string) => guides.find((g) => g.slug === slug) ?? null;
