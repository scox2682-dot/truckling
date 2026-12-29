import type { Source, Step } from "./checklist.ts";
import { guideVideos, parseVideo } from "./videos.ts";

// Stand-alone guides at /guides/<slug>. Same rule as the checklist: check every fact on an
// official page, log it in docs/verification-log.md, and update lastVerified when you re-check.
// Topics still to write are in docs/guide-topics.md. Videos are added in src/content/videos.ts.

export type Guide = Step & {
  related?: Source[]; // our own pages to read next
  mergedInto?: string; // this guide now lives on another page: its own address forwards there
  callout?: { title: string; text: string; label: string; url: string }; // a short box under the guide, to another page of ours
  sourceKind?: "manufacturer" | "broker"; // leave out when the sources are government or registration bodies
};

const VERIFIED = "December 18, 2026";
const FRAUD = { label: "FMCSA: Fraud Alerts", url: "https://www.fmcsa.dot.gov/registration/fraud-alerts" };

export const guides: Guide[] = [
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
    related: [
      { label: "Work out your date in the deadline tracker", url: "/tracker" },
      { label: "Motus, step by step", url: "/guides/motus-step-by-step" },
    ],
    sources: [
      { label: "FMCSA: When am I required to file a biennial update?", url: "https://www.fmcsa.dot.gov/faq/when-am-i-required-file-biennial-update" },
      { label: "FMCSA: Temporary suspension of the biennial update requirement", url: "https://www.fmcsa.dot.gov/registration/temporary-suspension-biennial-update-requirement" },
    ],
    lastVerified: VERIFIED,
  },
  {
    slug: "usdot-number",
    mergedInto: "/start/do-i-need-a-usdot-number",
    title: "Do I need a USDOT number?",
    short: "Most trucks over 10,000 pounds that work across state lines do. Here's how to tell, and what it costs.",
    radio: "Before we talk paperwork, tell me two things: how heavy is the rig, and where's the freight going?",
    sections: [
      {
        heading: "The short answer",
        paragraphs: [
          "You need a USDOT number if your company does interstate business and runs a vehicle that meets any one of the tests below. Hauling certain hazardous materials counts even if you never leave your state.",
          "Getting one is free. FMCSA says there's no charge for a USDOT number, so don't pay anyone who tells you otherwise.",
        ],
      },
      {
        heading: "The four tests",
        bullets: [
          "Weight: 10,001 pounds or more. FMCSA looks at the weight rating or the actual weight, of the truck alone or truck and trailer together, whichever is higher.",
          "Passengers for pay: designed or used to carry more than 8 people, including the driver, for compensation.",
          "Bigger passenger vehicles: designed or used to carry more than 15 people, including the driver.",
          "Hazardous materials: carrying the types and amounts that need a federal hazmat safety permit. This one applies inside one state too.",
        ],
      },
      {
        heading: "What counts as interstate",
        paragraphs: [
          "It's wider than you might think. FMCSA counts a trip as interstate if it goes:",
        ],
        bullets: [
          "From your state to another state or country.",
          "Between two places in your state, but passing through another state or country on the way.",
          "Between two places in your state, when the load's trip started or ends outside your state or the U.S.",
        ],
      },
      {
        heading: "Staying in one state?",
        paragraphs: [
          "You may still need one. FMCSA lists 38 states plus Puerto Rico that require a USDOT number for in-state commercial vehicles. Arizona, Texas, California, Florida and New York are all on the list. FMCSA's page has the full list. Check with your state's agency for its own rules.",
        ],
      },
      {
        heading: "Hauling your own goods?",
        paragraphs: [
          "A business that hauls its own goods, not other people's freight, is a private carrier. FMCSA says private carriers still need a USDOT number. They don't need operating authority (an MC number).",
          "Hauling other people's freight for pay is different. Your USDOT number alone isn't enough. FMCSA says you can't run for hire until you also have active operating authority, which costs $300 for each type.",
        ],
      },
      {
        heading: "Why it matters",
        paragraphs: [
          "Your USDOT number is how FMCSA keeps track of your company's safety record: inspections, audits, crash reports and reviews all land under it.",
        ],
      },
      {
        heading: "Putting it on the truck",
        paragraphs: [
          "Once you have a number, it goes on the truck. Federal rules say each side of the power unit needs your legal name or one trade name (as it appears on your MCS-150) and your number, starting with \"USDOT.\"",
          "The letters have to stand out sharply from the background and be readable from 50 feet in daylight while the truck is parked. Paint or a removable sign both work. You don't need your city and state.",
        ],
      },
      {
        heading: "How to get one",
        paragraphs: [
          "Apply in Motus at motus.dot.gov. FMCSA's older registration system is offline for new applications. Not sure what you need? FMCSA's page below has a button that helps you find out.",
          "After you have it, keep your details current. If your company's address, phone or other details change, FMCSA wants an updated MCS-150 within 30 days. There's also a regular update every two years, which our MCS-150 guide explains.",
        ],
      },
    ],
    action: { label: "FMCSA: Do I need a USDOT number?", url: "https://www.fmcsa.dot.gov/registration/do-i-need-usdot-number" },
    related: [
      { label: "Checklist step: Do I need a USDOT number?", url: "/start/do-i-need-a-usdot-number" },
      { label: "Motus, step by step", url: "/guides/motus-step-by-step" },
      { label: "When is my MCS-150 due?", url: "/guides/mcs-150" },
      { label: "Track your dates in the deadline tracker", url: "/tracker" },
    ],
    sources: [
      { label: "FMCSA: Do I need a USDOT number?", url: "https://www.fmcsa.dot.gov/registration/do-i-need-usdot-number" },
      { label: "FMCSA: Registration FAQs (AskFMCSA)", url: "https://www.fmcsa.dot.gov/registration/ask-fmcsa" },
      { label: "FMCSA: What is a private motor carrier?", url: "https://www.fmcsa.dot.gov/faq/what-private-motor-carrier" },
      { label: "eCFR: 49 CFR 390.21, marking of vehicles", url: "https://www.ecfr.gov/current/title-49/subtitle-B/chapter-III/subchapter-B/part-390/subpart-B/section-390.21" },
      { label: "FMCSA: Highlights of the vehicle marking final rule", url: "https://www.fmcsa.dot.gov/regulations/highlights-commercial-motor-vehicle-marking-final-rule" },
      { label: "FMCSA: Registration Modernization FAQs", url: "https://www.fmcsa.dot.gov/registration/modernization-faqs" },
    ],
    lastVerified: "December 19, 2026",
  },
  {
    slug: "hotshot-trucking",
    title: "Hotshot trucking: what you need",
    short: "CDL, USDOT number, authority, insurance and what to keep in the truck, all based on your weight.",
    radio: "Go read the weight stickers on your truck and your trailer. Almost every answer on this page comes from those two numbers.",
    sections: [
      {
        heading: "The short answer",
        paragraphs: [
          "People use \"hotshot\" for hauling smaller loads, usually with a pickup and a flatbed or gooseneck trailer. The federal rules don't care what you call it. They go by weight, what you haul and where it's going.",
          "To haul other people's freight for pay across state lines on your own, plan on a USDOT number, operating authority (an MC number), a BOC-3, insurance and UCR. You may or may not need a CDL.",
        ],
      },
      {
        heading: "Start with two numbers",
        paragraphs: [
          "Find the gross vehicle weight rating (GVWR) on your truck and on your trailer. It's the most each one is rated to weigh loaded, set by the manufacturer. Add them together.",
        ],
      },
      {
        heading: "What your total means",
        table: {
          head: ["Truck and trailer together", "What it means"],
          rows: [
            ["10,001 pounds or more", "USDOT number to cross state lines, plus the medical card, inspection and logbook rules below"],
            ["26,001 pounds or more, with a trailer over 10,000", "All of that, and a CDL"],
          ],
        },
      },
      {
        heading: "Do I need a CDL?",
        paragraphs: [
          "You need a Class A CDL when both of these are true: the truck and trailer together are 26,001 pounds or more, and the trailer is more than 10,000 pounds. Each one counts by its rating or its actual weight, whichever is higher.",
          "So running light doesn't get you out of it. If the ratings add up to 26,001, you need the CDL even with an empty trailer. And if you're rated under that but loaded over it, you need one too.",
        ],
        bullets: [
          "Truck rated 12,000 and trailer rated 14,000: that's 26,000. No CDL, as long as you don't load past it.",
          "Truck rated 14,000 and trailer rated 14,000: that's 28,000. CDL.",
          "Check the truck's certification label too. If the maker lists a combined rating (GCWR) there and it's higher than your total, the higher number counts.",
          "Hauling hazmat that needs placards takes a CDL at any weight.",
        ],
      },
      {
        heading: "Your own authority",
        paragraphs: ["If you're running under your own name, this is the usual order:"],
        bullets: [
          "USDOT number. It's free.",
          "Operating authority (MC number). $300, and you don't get it back.",
          "BOC-3, which names someone in each state who can accept legal papers for you.",
          "Insurance. Your insurance company files the proof with FMCSA. You can't do it yourself.",
          "UCR. For 2027 it's $55 with two or fewer vehicles.",
        ],
      },
      {
        heading: "Or lease on first",
        paragraphs: [
          "You can also lease your truck to a company that already has authority. You haul under its authority, so you don't need your own MC number for that work. Federal rules require a written lease, and it has to spell out things like who pays for what. Read it all before you sign.",
        ],
      },
      {
        heading: "Insurance",
        paragraphs: [
          "For regular freight (no hazmat), the federal minimum is $750,000 in liability coverage for a vehicle rated 10,001 pounds or more. If every vehicle you run is rated under 10,001 pounds, it's $300,000. Brokers can ask for more than the federal minimum.",
          "Get insurance quotes before you pay for anything else. That way you know the real cost before your $300 is gone.",
        ],
      },
      {
        heading: "No CDL doesn't mean no rules",
        paragraphs: ["Crossing state lines at 10,001 pounds or more, these apply even without a CDL:"],
        bullets: [
          "Be at least 21.",
          "Carry a medical card. You need an exam at least every 24 months, and sooner with some health conditions.",
          "Have the truck and the trailer each inspected every 12 months, and keep the proof on them.",
          "Put your company name and USDOT number on both sides of the truck.",
          "Carry a fire extinguisher, plus three reflective triangles (or enough road flares).",
          "Follow the hours-of-service limits and keep logs.",
        ],
      },
      {
        heading: "Do I need an ELD?",
        paragraphs: ["Usually, if you have to keep logs. These are the exceptions most likely to fit a hotshot driver:"],
        bullets: [
          "Staying close: without a CDL, you can skip the logbook if you stay within 150 air miles of where you start work, go back there at the end of each shift and keep time records. There are limits on how late in the day you can drive, so read the full rule.",
          "Only now and then: if you need a log on 8 days or fewer in any 30 days, you can use paper.",
          "Trucks from before model year 2000 can use paper logs too.",
        ],
      },
      {
        heading: "What you can probably skip",
        bullets: [
          "IFTA: it's for trucks or combinations over 26,000 pounds, or a truck with three or more axles. A lot of non-CDL rigs fall under that.",
          "Form 2290: it starts at 55,000 pounds.",
          "The federal drug and alcohol testing program: it covers drivers who need a CDL.",
        ],
      },
      {
        heading: "Staying in one state?",
        paragraphs: [
          "Your state sets a lot of the rules, and many still want a USDOT number. Ask your state's transportation agency, and ask about plates while you're at it.",
        ],
      },
    ],
    action: { label: "Apply in Motus (motus.dot.gov)", url: "https://motus.dot.gov/" },
    callout: {
      title: "Truck losing power?",
      text: "A new noise or more smoke can point to the turbo, or to something cheaper. See the warning signs and what to check first.",
      label: "Check the turbo warning signs",
      url: "/turbo-health",
    },
    related: [
      { label: "Get your trucking authority", url: "/start/operating-authority" },
      { label: "BMC-91 insurance filing", url: "/start/insurance-filings" },
      { label: "The full checklist, one step at a time", url: "/start" },
      { label: "Do I need a USDOT number?", url: "/start/do-i-need-a-usdot-number" },
      { label: "Motus, step by step", url: "/guides/motus-step-by-step" },
      { label: "IFTA for first-timers", url: "/guides/ifta-for-first-timers" },
    ],
    sources: [
      { label: "FMCSA: CDL classes and weights", url: "https://www.fmcsa.dot.gov/registration/commercial-drivers-license/drivers" },
      { label: "eCFR: 49 CFR 383.5, what needs a CDL and how combined weight is counted", url: "https://www.ecfr.gov/current/title-49/section-383.5" },
      { label: "FMCSA: Do I need a USDOT number?", url: "https://www.fmcsa.dot.gov/registration/do-i-need-usdot-number" },
      { label: "FMCSA: Cost of operating authority", url: "https://www.fmcsa.dot.gov/faq/what-cost-obtaining-operating-authority-mcffmx-number" },
      { label: "FMCSA: Insurance filing requirements", url: "https://www.fmcsa.dot.gov/registration/insurance-filing-requirements" },
      { label: "UCR Plan: Fee brackets", url: "https://plan.ucr.gov/fee-brackets/" },
      { label: "eCFR: 49 CFR 376.12, lease requirements", url: "https://www.ecfr.gov/current/title-49/section-376.12" },
      { label: "eCFR: 49 CFR 391.11, driver qualifications", url: "https://www.ecfr.gov/current/title-49/section-391.11" },
      { label: "eCFR: 49 CFR 391.41 and 391.45, medical card", url: "https://www.ecfr.gov/current/title-49/section-391.41" },
      { label: "eCFR: 49 CFR 396.17, yearly inspection", url: "https://www.ecfr.gov/current/title-49/section-396.17" },
      { label: "eCFR: 49 CFR 393.95, emergency equipment", url: "https://www.ecfr.gov/current/title-49/section-393.95" },
      { label: "eCFR: 49 CFR 395.1, short-haul rule for non-CDL drivers", url: "https://www.ecfr.gov/current/title-49/section-395.1" },
      { label: "eCFR: 49 CFR 395.8, logs and ELDs", url: "https://www.ecfr.gov/current/title-49/section-395.8" },
    ],
    lastVerified: "December 19, 2026",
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
          "One call can be real. FMCSA says it phones new companies within 90 days of registering to check their details. If you're not sure, hang up and call 1-800-832-5660.",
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
    related: [{ label: "Why is everyone calling me about my DOT number?", url: "/guides/dot-number-calls" }],
    sources: [FRAUD, { label: "FMCSA: New entrant program", url: "https://ai.fmcsa.dot.gov/NewEntrant/home.aspx" }],
    lastVerified: "December 20, 2026",
  },
  {
    slug: "dot-number-calls",
    title: "Why is everyone calling me about my DOT number?",
    short: "Your phone number is public now. Here's who's calling, which call you need to answer, and how to spot the fakes.",
    radio: "Phone won't quit, huh? Let most of it go to voicemail. There's one call in there you don't want to miss.",
    sections: [
      {
        heading: "The short answer",
        paragraphs: [
          "When you register, FMCSA puts your company's name, address and phone number on its public website. Sales companies see it and start calling. Most are selling something. Some are scams.",
          "You don't have to buy anything from a caller to keep your DOT number. But don't block everyone, because one of those calls can really be FMCSA.",
        ],
      },
      {
        heading: "The call you need to answer",
        paragraphs: [
          "FMCSA says new companies get a phone call within 90 days of finishing registration. It comes from the New Entrant Contact Center, to check that your registration details are right. If you don't respond, FMCSA says you could lose your registration.",
          "Not sure it's really them? Hang up and call FMCSA yourself at 1-800-832-5660. Ask if they were trying to reach you.",
          "If you get a letter about a safety audit, you have to answer that too.",
        ],
      },
      {
        heading: "Who's calling, and what to do",
        table: {
          head: ["Who it is", "What they want", "What to do"],
          rows: [
            ["Filing and compliance companies", "To sell you a BOC-3, UCR, drug testing or training", "Check if you need it first, then pick your own company"],
            ["Insurance agents", "To sell you a policy", "Useful if you're shopping. Get a few prices"],
            ["Dispatchers and factoring companies", "A cut of each load or invoice", "Don't sign anything on the first call"],
            ["\"Brokers\" with a load", "To book you, or to steal from you", "Call back on the number in their FMCSA record"],
            ["\"FMCSA\" or \"the DOT\"", "Could be real, could be fake", "Hang up and call 1-800-832-5660"],
          ],
        },
      },
      {
        heading: "How to tell it isn't really FMCSA",
        paragraphs: ["FMCSA says it won't do any of these:"],
        bullets: [
          "Call you right after you apply.",
          "Use telemarketers or robocalls.",
          "Ask for a credit card number over the phone.",
          "Charge you for its downloadable forms.",
          "Send you an \"Urgent Compliance Notice.\"",
        ],
      },
      {
        heading: "What to say",
        bullets: [
          "To a sales call: \"No thanks. Take me off your list and don't call again.\"",
          "To someone who says you're about to be shut down: \"Tell me the rule number, and I'll call FMCSA myself.\"",
          "To a broker you don't know: \"What's your MC number? I'll call you back.\"",
          "To a robocall: nothing. Hang up, and don't press a button to get off the list. The FTC says that can bring more calls.",
        ],
      },
      {
        heading: "Never give these to a caller",
        bullets: [
          "Your USDOT PIN.",
          "Your Social Security number or EIN.",
          "A password, or a code someone just texted you.",
          "Your card or bank details.",
          "Your CDL number and date of birth. FMCSA says scammers use them to put fake drug test violations on drivers' records, then ask for money to fix it.",
        ],
      },
      {
        heading: "Is that load real?",
        paragraphs: [
          "Look the broker up before you say yes. Call the phone number on its FMCSA record, not the one that called you, and ask about the load. If there's no phone number on the record, FMCSA says to think twice until you can confirm it's real.",
          "FMCSA says to stop if:",
        ],
        bullets: [
          "The pay is far above what that kind of load normally pays.",
          "They agree to pay you more too quickly.",
          "They ask you to say you're with a different company.",
          "You ask where the load is going, and they just say it's a \"blind load.\"",
        ],
      },
      {
        heading: "Which of those services do I need?",
        paragraphs: ["Some callers are selling things you really do need. You just don't have to buy them from whoever called first."],
        bullets: [
          "BOC-3: you need one before your operating authority goes active.",
          "UCR: you need it every year if you haul across state lines. You can do it yourself at ucr.gov.",
          "Drug and alcohol testing: you need it if you run a truck that takes a CDL. If no vehicle you run needs a CDL driver, FMCSA says those testing rules don't apply to you.",
          "MCS-150 update: you can file it yourself in Motus.",
        ],
      },
      {
        heading: "Can I make the calls stop?",
        paragraphs: [
          "Not completely. The Do Not Call list is for personal phones. The FTC says business numbers aren't covered, and scammers ignore the list anyway.",
          "These can help:",
        ],
        bullets: [
          "Use a separate phone number for the business, so your own phone stays quiet.",
          "Let numbers you don't know go to voicemail. Check it every day so you don't miss FMCSA or a broker.",
          "Say your company name in your voicemail greeting, so real callers know they found you.",
          "Ask your phone company about its call blocking tools.",
          "Forward spam texts to 7726. Check with your phone company that it works on your plan.",
        ],
      },
      {
        heading: "Don't put a fake number on your record",
        paragraphs: [
          "It's tempting, but brokers use that number to check that you're you, and FMCSA needs it to reach you. If you switch to a business number, update your record in Motus and tell your insurance agent and your brokers.",
        ],
      },
      {
        heading: "Where to report a bad call",
        bullets: [
          "Pretending to be FMCSA or the DOT: reportfraud.ftc.gov.",
          "Illegal robocalls and texts: the FCC, at consumercomplaints.fcc.gov.",
          "Lost money: the FBI's Internet Crime Complaint Center at ic3.gov, and your bank right away.",
          "Someone is using your company's name: call FMCSA at 1-800-832-5660. Then tell your insurance company, load boards and factoring company.",
        ],
      },
    ],
    related: [
      { label: "Get your trucking authority", url: "/start/operating-authority" },
      { label: "BMC-91 insurance filing", url: "/start/insurance-filings" },
      { label: "Look up a broker by USDOT or MC number", url: "/lookup" },
      { label: "Is this FMCSA email a scam?", url: "/guides/fmcsa-scam-emails" },
      { label: "How do I get set up with brokers?", url: "/guides/set-up-with-brokers" },
      { label: "BOC-3: what it is and who files it", url: "/start/boc-3" },
      { label: "UCR explained", url: "/guides/ucr-explained" },
    ],
    sources: [
      { label: "FMCSA: Fraud Alerts (see \"Aggressive Telemarketing\")", url: FRAUD.url },
      { label: "FMCSA: New entrant program", url: "https://ai.fmcsa.dot.gov/NewEntrant/home.aspx" },
      { label: "FMCSA: Broker and carrier fraud and identity theft", url: "https://www.fmcsa.dot.gov/mission/help/broker-and-carrier-fraud-and-identity-theft" },
      { label: "FMCSA: Drug and alcohol training solicitations", url: "https://www.fmcsa.dot.gov/regulations/drug-alcohol-testing/solicitations" },
      { label: "FTC: Do Not Call Registry questions", url: "https://consumer.ftc.gov/articles/national-do-not-call-registry-faqs" },
      { label: "FCC: Stop unwanted robocalls and texts", url: "https://www.fcc.gov/consumers/guides/stop-unwanted-robocalls-and-texts" },
    ],
    lastVerified: "December 20, 2026",
  },
  {
    slug: "mc-vs-dot-number",
    title: "MC number vs. DOT number: which do you need?",
    short: "Your USDOT number says who you are. Your MC number lets you haul other people's freight for pay. Most new carriers need both.",
    radio: "Quick question before we file anything: whose freight is on that trailer, and who's paying you to move it?",
    sections: [
      {
        heading: "The short answer",
        paragraphs: [
          "If you haul other people's freight for pay across state lines, you need both: a USDOT number and operating authority, which most people call an MC number.",
          "If you only haul your own goods, you need the USDOT number but not the MC number.",
        ],
      },
      {
        heading: "What each one is",
        bullets: [
          "USDOT number: your company's ID with FMCSA. Companies hauling cargo or passengers across state lines need one when they run a vehicle that meets FMCSA's tests, like 10,001 pounds or more. The checklist step below walks through the tests.",
          "MC number: the docket number that comes with your operating authority. Authority is what lets you work for hire. FMCSA uses MC for most carriers, plus MX and FF for some other types.",
        ],
      },
      {
        heading: "Who needs an MC number",
        paragraphs: ["FMCSA says you need operating authority, on top of a USDOT number, if you work across state lines for a fee or other pay and you:"],
        bullets: [
          "Haul federally regulated freight that belongs to someone else, or arrange for it to be hauled.",
          "Carry passengers.",
        ],
      },
      {
        heading: "Who doesn't",
        bullets: [
          "Private carriers: a business hauling its own cargo, like a contractor moving its own materials. A USDOT number is still required.",
          "For-hire carriers that haul only exempt commodities.",
          "Carriers that run only inside a federally designated commercial zone.",
        ],
        paragraphs: [
          "Not sure if your freight is exempt? Check with FMCSA before you skip the authority.",
        ],
      },
      {
        heading: "What each costs",
        table: {
          head: ["", "Cost"],
          rows: [
            ["USDOT number", "Free"],
            ["Operating authority (MC number)", "$300 for each type of authority, not refundable"],
          ],
        },
        paragraphs: [
          "Pick your authority type carefully. FMCSA says that once an authority is granted, switching to a different type means paying another $300. If it's still pending, you can ask to change it at no extra cost.",
        ],
      },
      {
        heading: "How to apply",
        paragraphs: [
          "Brand new? Start in Motus at motus.dot.gov. You'll apply for your USDOT number and your authority there, and you'll need a credit card.",
          "Already have a USDOT number? FMCSA points you to the OP-1 series forms.",
          "Motus gives each new authority its own docket number, and new numbers are randomized to fight fraud. Numbers people already have don't change.",
        ],
      },
      {
        heading: "Don't run before it's active",
        paragraphs: [
          "Applying isn't enough. FMCSA says you can't operate for hire until your authority has actually been issued.",
          "FMCSA says an application is typically granted within 25 business days. It can take longer if it needs extra review.",
          "Want to start earning while you wait? FMCSA says you can lease your services to a carrier that already has authority and run under theirs, following the federal leasing rules.",
        ],
      },
      {
        heading: "Can I buy or sell an MC number?",
        paragraphs: [
          "Not on its own. FMCSA says don't sell, buy or lease a USDOT number or operating authority by itself, online or anywhere else. Authority can only change hands as part of a legitimate business deal.",
          "If someone online offers an \"aged MC\" for sale, walk away. FMCSA says it will start proceedings to shut down the USDOT number and revoke the registrations tied to it.",
          "Buying a one-person business (a sole proprietorship)? You need your own USDOT number. FMCSA may require new authority or may record a transfer, and the seller has to file as out of business.",
          "Buying a corporation or other company? Its USDOT number stays with that company. FMCSA records a transfer of authority only if the same safety management carries on, and you still have to report the change.",
          "Leasing trucks or drivers under the federal leasing rules is a different thing, and it's still allowed.",
        ],
      },
    ],
    action: { label: "Apply in Motus (motus.dot.gov)", url: "https://motus.dot.gov/" },
    related: [
      { label: "BMC-91 insurance filing", url: "/start/insurance-filings" },
      { label: "Checklist step: Get operating authority (MC number)", url: "/start/operating-authority" },
      { label: "Checklist step: Do I need a USDOT number?", url: "/start/do-i-need-a-usdot-number" },
      { label: "Motus, step by step", url: "/guides/motus-step-by-step" },
      { label: "Track your dates in the deadline tracker", url: "/tracker" },
    ],
    sources: [
      { label: "FMCSA: What is operating authority and who needs it?", url: "https://www.fmcsa.dot.gov/faq/what-operating-authority-mc-number-and-who-needs-it" },
      { label: "FMCSA: What does operating authority cost?", url: "https://www.fmcsa.dot.gov/faq/what-cost-obtaining-operating-authority-mcffmx-number" },
      { label: "FMCSA: How do I get operating authority (MC number)?", url: "https://www.fmcsa.dot.gov/faq/how-do-i-get-operating-authority-mc-number" },
      { label: "FMCSA: Who needs to get a USDOT number?", url: "https://www.fmcsa.dot.gov/faq/who-needs-get-usdot-number" },
      { label: "FMCSA: Do I need a USDOT number?", url: "https://www.fmcsa.dot.gov/registration/do-i-need-usdot-number" },
      { label: "FMCSA: What is a private motor carrier?", url: "https://www.fmcsa.dot.gov/faq/what-private-motor-carrier" },
      { label: "FMCSA: Registration FAQs (AskFMCSA)", url: "https://www.fmcsa.dot.gov/registration/ask-fmcsa?page=6" },
      { label: "FMCSA: Processing times and leasing on (AskFMCSA)", url: "https://www.fmcsa.dot.gov/registration/ask-fmcsa?page=7" },
      { label: "FMCSA: Changes to FMCSA registrations in Motus", url: "https://www.fmcsa.dot.gov/registration/changes-fmcsa-registrations-motus" },
      { label: "FMCSA: Can I sell my USDOT or MC number?", url: "https://www.fmcsa.dot.gov/faq/can-i-sell-my-usdot-or-mc-ie-operating-authority" },
      { label: "FMCSA: Do not sell, purchase or lease USDOT or MC numbers", url: "https://www.fmcsa.dot.gov/newsroom/do-not-sell-purchase-or-lease-usdot-or-mc-numbers" },
      { label: "FMCSA: Notifying FMCSA of an authority ownership change", url: "https://www.fmcsa.dot.gov/faq/how-do-i-notify-fmcsa-my-operating-authority-oa-ownership-change" },
    ],
    lastVerified: "December 27, 2026",
  },
  {
    slug: "ucr-explained",
    title: "UCR explained: who needs it and what it costs",
    short: "A yearly registration for anyone running trucks across state lines. 2027 starts at $55.",
    searchTitle: "UCR Registration 2027: Who Needs It and What It Costs",
    radio: "New year, new UCR. Not done yet? Get it off your plate.",
    sections: [
      {
        heading: "The short answer",
        paragraphs: [
          "If you haul across state lines, plan on registering for UCR every year. It stands for Unified Carrier Registration. For 2027, it costs $55 if you run up to two vehicles, and more for bigger fleets.",
          "The 2027 registration is open at ucr.gov, and it's due before January 1, 2027. Haven't done it yet? Do it before your next run.",
        ],
      },
      {
        heading: "Who needs it",
        bullets: [
          "For-hire carriers that cross state lines.",
          "Private carriers that cross state lines. Hauling your own goods or tools doesn't get you out of it.",
          "Brokers, freight forwarders and leasing companies.",
        ],
      },
      {
        heading: "Who doesn't",
        bullets: [
          "Carriers that only do business inside one state.",
          "Private carriers of passengers, like a church or a school driving its own people.",
        ],
      },
      {
        heading: "What it costs",
        table: {
          head: ["Vehicles you own or operate", "2026 fee", "2027 fee"],
          rows: [
            ["0–2", "$46", "$55"],
            ["3–5", "$138", "$167"],
            ["6–20", "$276", "$333"],
            ["21–100", "$963", "$1,163"],
            ["101–1,000", "$4,592", "$5,548"],
            ["1,001 or more", "$44,836", "$54,165"],
          ],
        },
        paragraphs: [
          "Brokers and leasing companies pay the lowest fee, $55 for 2027. The fee is for the whole company, not for each truck.",
        ],
      },
      {
        heading: "Which vehicles count",
        paragraphs: [
          "Count the trucks and tractors, not the trailers by themselves. UCR counts vehicles that move under their own power and weigh 10,001 pounds or more. That's the weight rating or the actual weight, whichever is higher. If a pickup reaches 10,001 pounds with its trailer hooked up, it counts.",
          "Some lighter vehicles count too: ones hauling enough hazardous material to need placards, or built for more than 10 people including the driver.",
          "Only run lighter trucks? UCR says that alone doesn't excuse you from registering. It usually puts you in the lowest fee group.",
          "FMCSA has paused biennial updates, so its truck counts may be old. UCR asks you to list every commercial vehicle you run across state lines when you register.",
        ],
      },
      {
        heading: "Based in Arizona or another state that isn't in UCR?",
        paragraphs: [
          "You still register if you cross state lines. Arizona, Florida, Hawaii, Maryland, Nevada, New Jersey, Oregon, Vermont, Wyoming and Washington, D.C. don't take part, so you use another state as your \"base state.\"",
          "Have an office in a state that does take part? Use that one. If not, UCR lists the states you can pick. From Arizona, that includes California, Colorado, New Mexico and Utah.",
        ],
      },
      {
        heading: "How to register",
        bullets: [
          "Go to ucr.gov and enter your USDOT number.",
          "Check your details and the number of vehicles.",
          "Pay the fee, and save your receipt.",
        ],
      },
      {
        heading: "If you're late",
        paragraphs: [
          "You still owe the fee. The UCR Board has asked states to start checking for 2027 on January 1, 2027, and a state can take action against a company that hasn't registered.",
          "You don't have to carry proof in the truck, but you can keep the receipt there. Questions? UCR's help line is 1-833-827-7526.",
        ],
      },
    ],
    action: { label: "Register at ucr.gov", url: "https://www.ucr.gov/" },
    related: [
      { label: "Checklist step: Register for UCR", url: "/start/ucr" },
      { label: "See your own UCR date in the deadline tracker", url: "/tracker" },
    ],
    sources: [
      { label: "UCR Plan: Fee Brackets", url: "https://plan.ucr.gov/fee-brackets/" },
      { label: "UCR Plan: Do I need to register?", url: "https://plan.ucr.gov/do-i-need-to-register/" },
      { label: "UCR Plan: Frequently Asked Questions", url: "https://plan.ucr.gov/frequently-asked-questions/" },
      { label: "UCR Plan: Participating States", url: "https://plan.ucr.gov/participating-states/" },
      { label: "UCR Dispatch, December 2026: enforcement date", url: "https://plan.ucr.gov/ucr-dispatch-december-2026/" },
      { label: "Federal Register: 2027 UCR fees", url: "https://www.federalregister.gov/documents/2026/09/01/2026-17893/fees-for-the-unified-carrier-registration-plan-and-agreement" },
    ],
    lastVerified: VERIFIED,
  },
  {
    slug: "ifta-for-first-timers",
    title: "IFTA for first-timers",
    short: "One license, four fuel tax returns a year. Here's how to start and what to save.",
    radio: "Write down your miles and keep your fuel receipts. Do that, and the rest is just adding up.",
    sections: [
      {
        heading: "The short answer",
        paragraphs: [
          "IFTA is the International Fuel Tax Agreement. If you run a heavy truck in two or more member states or provinces, you get one IFTA license from your home state. Then you file one fuel tax return every quarter, instead of one for each state.",
          "Already have a license? Renewals for 2027 must be filed with your base state before the end of 2026.",
        ],
      },
      {
        heading: "Does your truck count?",
        paragraphs: ["IFTA is for a truck that does business in two or more member states or provinces and fits any one of these:"],
        bullets: [
          "It has two axles and weighs more than 26,000 pounds.",
          "It has three or more axles, at any weight.",
          "It's part of a combination that weighs more than 26,000 pounds.",
        ],
      },
      {
        heading: "Where it applies",
        paragraphs: [
          "All 48 connected states and the 10 Canadian provinces are members. A motor home used only for personal fun doesn't count.",
        ],
      },
      {
        heading: "Getting started",
        bullets: [
          "Find your base state. It's usually where your trucks are registered and where you keep your records.",
          "Apply there. Each state sets its own forms and fees. Arizona, for example, charges $10 to apply and $10 a year to renew.",
          "Put a copy of the license in each truck, and put on the two decals you get for each one.",
        ],
      },
      {
        heading: "Only cross state lines now and then?",
        paragraphs: [
          "You may be able to buy fuel trip permits instead of getting a license. You'd need one for each member state you drive in. If you need to travel before your license arrives, ask your base state about permits first.",
        ],
      },
      {
        heading: "When returns are due",
        table: {
          head: ["Months", "Return due"],
          rows: [
            ["January–March", "April 30"],
            ["April–June", "July 31"],
            ["July–September", "October 31"],
            ["October–December", "January 31"],
          ],
        },
        paragraphs: [
          "If the date lands on a weekend or holiday, it moves to the next business day. January 31, 2027 is a Sunday, so that return is due Monday, February 1.",
          "File even if you didn't drive that quarter. Your base state gives you the return and the tax rates.",
          "If you file late, pay too little or don't file, your base state can charge $50 or 10% of the tax you owe, whichever is more. It can add other penalties under its own laws.",
        ],
      },
      {
        heading: "What to save from every trip",
        bullets: [
          "Start and end dates, where you started and finished, and the route you took.",
          "Odometer readings at the start and end.",
          "Total miles, and miles in each state.",
          "Which truck it was.",
          "Every fuel receipt, with the date, gallons, fuel type and seller.",
        ],
      },
      {
        heading: "How long to keep it",
        paragraphs: [
          "Keep it all for at least four years from the day the return was due or the day you filed, whichever is later. In an audit, it's up to you to back up your numbers.",
        ],
      },
      {
        heading: "Renewing every year",
        paragraphs: [
          "The license and decals are good for one calendar year. If you filed your 2027 renewal on time, you can keep running on your 2026 license and decals through the end of February 2027. That extra time is for putting on the new decals, not for filing late.",
        ],
      },
    ],
    action: { label: "Find your base state's IFTA office", url: "https://www.iftach.org/Carriers/" },
    related: [
      { label: "Checklist step: Get your IFTA license", url: "/start/ifta" },
      { label: "See your IFTA dates in the deadline tracker", url: "/tracker" },
    ],
    sources: [
      { label: "IFTA, Inc.: Carrier Information", url: "https://www.iftach.org/Carriers/" },
      { label: "IFTA, Inc.: 2027 Renewal Grace Period memo (PDF)", url: "https://www.iftach.org/bulletins/2027%20Renewal%20Grace%20Period.pdf" },
      { label: "IFTA Procedures Manual, January 2026 (PDF)", url: "https://www.iftach.org/manuals/2026/PM/Procedures%20Manual%20-%2001-05-26.pdf" },
      { label: "IFTA Articles of Agreement, January 2025 (PDF)", url: "https://www.iftach.org/manuals/2025/AA/Articles%20of%20Agreement%20-1-1-2025.pdf" },
      { label: "Arizona Department of Transportation: Motor Carrier Services FAQ", url: "https://azdot.gov/mvd/motor-carrier-services-faq" },
    ],
    lastVerified: VERIFIED,
  },
  {
    slug: "motus-step-by-step",
    title: "Motus: FMCSA's new registration system, step by step",
    short: "What to have ready, how to sign in, and how to claim a number you already have.",
    searchTitle: "Motus Login and Registration: Step-by-Step Guide",
    radio: "Phone charged? License in your hand? Good. That's most of it.",
    sections: [
      {
        heading: "The short answer",
        paragraphs: [
          "Motus is where you now handle your FMCSA registration. Go to motus.dot.gov, sign in with Login.gov, prove who you are, and fill in your profile. Then either register a new company or link the USDOT number you already have.",
          "It opened to everyone on May 19, 2026. The older FMCSA registration tools are closed.",
        ],
      },
      {
        heading: "Have these ready",
        bullets: [
          "An email address for Login.gov. An account there is free.",
          "A phone, tablet or computer with a camera.",
          "A government ID, such as a driver's license or passport.",
          "Your legal business name and address, exactly as your state has them.",
          "A debit or credit card if you're applying for operating authority.",
        ],
      },
      {
        heading: "Step 1: Sign in",
        paragraphs: [
          "Type motus.dot.gov into your browser and choose \"Sign In Login.gov.\" Expect a second check, like a code sent to your phone or email.",
          "Already have a USDOT number? Use the same Login.gov email the company official used in the old FMCSA Portal. With a different email, you may not be able to claim your number.",
        ],
      },
      {
        heading: "Step 2: Prove who you are",
        paragraphs: [
          "Scan the code on the screen with your phone and follow the steps. No camera? FMCSA has enrollment centers where you can do this in person.",
        ],
      },
      {
        heading: "Step 3: Fill in your profile",
        paragraphs: [
          "Your name comes straight from your ID. Add your address and phone number. FMCSA suggests keeping your public business email out of this profile, because your business details are open to the public.",
        ],
      },
      {
        heading: "Step 4: New company? Register it",
        paragraphs: [
          "Choose the new registration option. You'll set up your company account, then apply for what you need. Not sure if that's a USDOT number, operating authority or both? FMCSA's USDOT Wizard asks a few questions and tells you.",
          "A USDOT number is free. Operating authority is $300 for each type, and you don't get it back.",
        ],
      },
      {
        heading: "Step 4: Already have a number? Claim it",
        bullets: [
          "Choose \"Link USDOT Number\" when Motus shows it.",
          "Enter the code Motus sends to your Login.gov email.",
          "Confirm you're the owner, a partner or an officer, and sign with your name.",
          "Check your company details and fix anything old.",
          "Choose \"Certify\" and accept the last statement. Motus then tells you the claim is complete.",
        ],
      },
      {
        heading: "Can't link your number?",
        paragraphs: [
          "Some carriers signed up as a \"Transportation Service Provider\" by mistake, which can block the link. Choose the gear icon, then \"Close Account,\" and Motus should offer your number.",
          "Closing that account is permanent, so check that it's the wrong type first. Still stuck? Send FMCSA a ticket with your USDOT number, the owner's name and Login.gov email, and proof you own the company.",
        ],
      },
      {
        heading: "After you're in",
        paragraphs: [
          "Motus is also where you change your address, add authority, do your biennial update and check on an application. FMCSA has paused enforcement of biennial updates due on or after June 1, 2026, but you can still file.",
          "FMCSA's contact center is 1-800-832-5660. You don't need a USDOT PIN for Motus, so be careful with anyone who asks for yours.",
        ],
      },
    ],
    action: { label: "Go to Motus (motus.dot.gov)", url: "https://motus.dot.gov/" },
    related: [
      { label: "Motus stuck? What to do when it won't work", url: "/guides/motus-stuck" },
      { label: "Checklist step: Set up your Motus account", url: "/start/motus-account" },
      { label: "Find your MCS-150 date in the deadline tracker", url: "/tracker" },
      { label: "Is this FMCSA email a scam?", url: "/guides/fmcsa-scam-emails" },
    ],
    sources: [
      { label: "FMCSA: Move into Motus", url: "https://www.fmcsa.dot.gov/registration/move-motus" },
      { label: "FMCSA: Quick-Start Guide to Your First Login", url: "https://www.fmcsa.dot.gov/registration/motus-quick-start-job-aid-guide-your-first-login" },
      { label: "FMCSA: How to Claim a USDOT Number in Motus", url: "https://www.fmcsa.dot.gov/registration/claim-usdot-number-motus-job-aid" },
      { label: "FMCSA: Registration Alerts", url: "https://www.fmcsa.dot.gov/registration/registration-alerts" },
      { label: "FMCSA: Registration Modernization FAQs", url: "https://www.fmcsa.dot.gov/registration/modernization-faqs" },
      { label: "FMCSA: Registration FAQs (costs)", url: "https://www.fmcsa.dot.gov/registration/ask-fmcsa" },
      { label: "FMCSA: Biennial update pause", url: "https://www.fmcsa.dot.gov/registration/temporary-suspension-biennial-update-requirement" },
    ],
    lastVerified: VERIFIED,
  },
  {
    slug: "motus-stuck",
    title: "Motus stuck? What to do when it won't work",
    short: "Can't claim your number, stuck on the ID check, or it says inactive. Here's what to try.",
    radio: "Motus giving you trouble? You're not the only one. Find your problem below.",
    sections: [
      {
        heading: "The short answer",
        paragraphs: [
          "Can't claim your number? Check two things first: that you're using the right Login.gov email, and that you didn't set up the wrong type of account.",
          "If that doesn't fix it, send FMCSA one ticket with proof you own the company. Then follow up on that ticket instead of opening more.",
        ],
      },
      {
        heading: "You can't claim your USDOT number",
        paragraphs: ["Check these in order:"],
        bullets: [
          "Are you the company official? That's the person who has to claim the number.",
          "Are you signed in with the same Login.gov email the company official used in the old FMCSA Portal? A different email can keep your number from showing up.",
          "Did you land on a \"Transportation Service Provider\" page? That account type is for companies that help carriers with registration. If you're a carrier, it's the wrong one.",
        ],
      },
      {
        heading: "You signed up as a service provider by mistake",
        paragraphs: [
          "On that page, choose the gear icon on the right, then \"Close Account,\" and confirm. If your email is linked to a USDOT number, Motus should then ask you to claim it.",
          "Closing that account is permanent, so make sure it's the wrong type first.",
        ],
      },
      {
        heading: "\"Link a USDOT Number\" is still grayed out",
        paragraphs: ["FMCSA says to send a ticket with these three things:"],
        bullets: [
          "Your USDOT number.",
          "The name and Login.gov email of the company official who will own the account.",
          "Proof you own the company, such as an IRS letter, articles of incorporation or your state registration.",
        ],
      },
      {
        heading: "You can't find your IRS letter",
        paragraphs: [
          "The IRS letter is only one kind of proof. Your articles of incorporation or state registration can work too.",
          "If you still want it, call the IRS business and specialty tax line and ask for Letter 147C. Some businesses can also download their EIN notice from an IRS Business Tax Account.",
        ],
      },
      {
        heading: "You're stuck on the ID check or \"manual review\"",
        paragraphs: [
          "FMCSA has walk-in enrollment centers where some people can finish the ID check in person. Contact FMCSA before you go, and wait for them to tell you to.",
        ],
        bullets: [
          "Have your Login.gov email, your application ID and any error codes ready.",
          "Call 1-800-832-5660, or send a ticket and choose \"Identity Verification\" as the type.",
          "Ask: \"Can I finish my ID check at an enrollment center?\"",
          "Already have a ticket open? Give them that number instead of starting a new one.",
        ],
      },
      {
        heading: "How long does a manual review take?",
        paragraphs: [
          "We couldn't find an official answer. FMCSA says it responds to ID check tickets within 2 business days, but a reply isn't the same as a finished review. Some drivers online say they've waited months.",
          "Going in person may not skip the review, so ask FMCSA what's holding yours up.",
        ],
      },
      {
        heading: "You paid and the page just keeps loading",
        paragraphs: [
          "We couldn't find an FMCSA page that covers this one. Before you pay again, do this:",
        ],
        bullets: [
          "Check with your bank or card company to see if the charge went through.",
          "Sign back in to Motus and look at your company account for the application.",
          "Write down the date, time and amount, and save a screenshot of the page.",
          "Contact FMCSA with those details. Never put your full card number in a ticket.",
        ],
      },
      {
        heading: "Your USDOT number says \"Inactive\"",
        paragraphs: [
          "If you have your company account in Motus, you can ask to turn the number back on:",
        ],
        bullets: [
          "Open the Account tab and choose \"Reactivate USDOT Number.\"",
          "Update or certify your business information.",
          "Check your company operations and certify them.",
          "Choose \"Start\" and follow the steps to finish.",
        ],
      },
      {
        heading: "If reactivating doesn't work",
        paragraphs: [
          "FMCSA says to fill out the right MCS-150 form and send it in as a ticket. Get the form from FMCSA's site, because other sites may have expired ones and FMCSA won't take those.",
          "These steps aren't for a number that's out of service, and there are separate steps if it was revoked while you were a new entrant. Operating authority is also separate, so check that too.",
        ],
      },
      {
        heading: "You were shut down after a missed or failed safety audit",
        paragraphs: [
          "New companies are \"new entrants\" for their first 18 months. If FMCSA revoked your registration in that time and put you out of service, you can reapply 30 days or more after the date it was revoked.",
        ],
        bullets: [
          "Send an updated MCS-150 with \"Reapplication (after revocation of new entrant)\" checked.",
          "Missed the audit? You'll have to do one.",
          "Failed the audit? Send proof that you fixed the problems.",
          "Once you're approved, the 18 months start over.",
          "If your operating authority was revoked too, you have to apply for that again.",
        ],
      },
      {
        heading: "Before you move a truck again",
        paragraphs: [
          "The 30 days passing doesn't put you back in service by itself. Wait until FMCSA approves you, because running while you're out of service can bring penalties.",
          "Can't find the reapplication in Motus? Ask FMCSA whether you can send the MCS-150 as a ticket.",
        ],
      },
      {
        heading: "Worried about a late biennial update?",
        paragraphs: [
          "If yours was due on or after June 1, 2026, FMCSA says you'll get more time and won't have your number turned off for missing it. The pause is temporary, so file once you can get in.",
        ],
      },
      {
        heading: "How to reach FMCSA",
        paragraphs: [
          "Call 1-800-832-5660, or send a ticket at ask.fmcsa.dot.gov. FMCSA asks you not to open more than one ticket for the same problem.",
          "To see what's on your record right now, use the public search in Motus. You don't need to sign in.",
          "Be careful with anyone who contacts you offering to fix Motus for a fee. Claiming your own number doesn't take a USDOT PIN, so don't hand yours out.",
        ],
      },
    ],
    action: { label: "Send FMCSA a ticket", url: "https://ask.fmcsa.dot.gov/app/ticket" },
    related: [
      { label: "Motus, step by step", url: "/guides/motus-step-by-step" },
      { label: "Look up your own USDOT number", url: "/lookup" },
      { label: "Is this FMCSA email a scam?", url: "/guides/fmcsa-scam-emails" },
    ],
    sources: [
      { label: "FMCSA: Registration Alerts", url: "https://www.fmcsa.dot.gov/registration/registration-alerts" },
      { label: "FMCSA: Move into Motus", url: "https://www.fmcsa.dot.gov/registration/move-motus" },
      { label: "FMCSA: How to reactivate a USDOT number", url: "https://www.fmcsa.dot.gov/registration/ask-fmcsa" },
      { label: "FMCSA: ID check enrollment centers", url: "https://www.fmcsa.dot.gov/registration/identity-verification-enrollment-center-locations" },
      { label: "FMCSA: Reapplying after a new entrant revocation", url: "https://www.fmcsa.dot.gov/faq/what-does-new-entrant-need-do-reapply-after-its-new-entrant-registration-has-been-revoked-ss" },
      { label: "FMCSA: Biennial update pause and how to get help", url: "https://www.fmcsa.dot.gov/registration/temporary-suspension-biennial-update-requirement" },
      { label: "FMCSA: Registration Modernization FAQs", url: "https://www.fmcsa.dot.gov/registration/modernization-faqs" },
      { label: "Motus: public company search", url: "https://motus.dot.gov/public/search" },
      { label: "IRS: Employer identification number", url: "https://www.irs.gov/businesses/employer-identification-number" },
    ],
    lastVerified: "December 19, 2026",
  },
  {
    slug: "set-up-with-brokers",
    title: "How do I get set up with brokers?",
    short: "What brokers ask a new trucking company for, how long some make you wait, and what to check before you sign.",
    radio: "Get your papers in one folder first. Then call the brokers who'll work with a company as new as yours.",
    sections: [
      {
        heading: "The short answer",
        paragraphs: [
          "Most brokers want active authority, a W-9, proof of insurance and a signed contract. Many also check your identity online before they'll give you a load.",
          "Two things catch new companies off guard. Many brokers want more insurance than federal law does, and some won't work with you until your authority has been active for months or even a year.",
        ],
      },
      {
        heading: "Have these ready",
        bullets: [
          "Your USDOT or MC number, with your authority showing active.",
          "A W-9. It's a free IRS form that gives the broker your tax ID number.",
          "A certificate of insurance. Your insurance agent makes this. Some brokers will only take it straight from the agent.",
          "Your payment details, or your factoring company's details if you use one.",
          "A phone number and email that match your FMCSA record.",
          "The same legal name on everything. Fix any mismatch before you apply.",
        ],
      },
      {
        heading: "How long do I need my authority?",
        paragraphs: ["It depends on the broker. This is what five big ones said on their own websites on December 19, 2026. They can change it any time, so check before you apply."],
      },
      {
        heading: "Five big brokers, side by side",
        table: {
          head: ["Broker", "Time needed", "Insurance they list"],
          rows: [
            ["C.H. Robinson", "7 days of active authority", "$1 million auto, $100,000 cargo"],
            ["TQL", "Active authority, no minimum time listed", "$1 million auto, $100,000 cargo"],
            ["J.B. Hunt", "No minimum time listed", "The federal minimum, and some loads need more"],
            ["Arrive Logistics", "365 days of active authority", "$1 million auto, $100,000 cargo, $1 million general liability"],
            ["Schneider (power-only)", "1 year in business", "Proof of insurance, no amount listed"],
          ],
        },
      },
      {
        heading: "Why are they so strict?",
        paragraphs: [
          "Fraud is one reason. A court case is another. In May 2026 the U.S. Supreme Court ruled that federal trucking law doesn't block people hurt in a crash from suing a broker for carelessly choosing the trucking company. So a short track record can get you turned down even when you've done nothing wrong.",
        ],
      },
      {
        heading: "How much insurance do I need?",
        paragraphs: [
          "For regular freight (no hazmat), the federal minimum is $750,000 in liability if you run vehicles rated 10,001 pounds or more. FMCSA doesn't require cargo insurance for regular freight. Brokers often do.",
          "Before you buy a policy, ask your agent for a price with $1 million in liability and $100,000 in cargo. Tell them exactly what you'll haul, and ask what the cargo policy leaves out. If you pull a reefer, ask about breakdown coverage.",
        ],
      },
      {
        heading: "The online ID check",
        paragraphs: [
          "C.H. Robinson, TQL and J.B. Hunt all use a service called Highway to check who you are. Highway says it's free for carriers.",
          "Start from the broker's own website, not from a link in a surprise text or email. Nobody needs your USDOT PIN or your passwords to set you up.",
        ],
      },
      {
        heading: "Before you sign the contract",
        bullets: [
          "When do they pay? TQL lists 28 days as its standard.",
          "What does faster pay cost? TQL lists 5% for one day and 3% for seven days. On a $1,000 load, 5% is $50.",
          "What paperwork do they need, and how soon after delivery?",
          "What can they take out of your pay, and for what?",
          "Are you allowed to hand the load to another carrier? C.H. Robinson's answer is no. Plan on hauling it yourself.",
          "Does it ask you to give up your right to see the broker's records? Federal rules give each party to a brokered load the right to review the record of it. That record includes what the broker was paid.",
        ],
      },
      {
        heading: "Check the broker too",
        paragraphs: [
          "Look up the broker and make sure its broker authority is active. Then call the number on its FMCSA record, not the one in the email, and ask if the load is real.",
          "Brokers must keep a $75,000 bond or trust fund. It's there to pay carriers and shippers if the broker doesn't do what it agreed to.",
        ],
      },
      {
        heading: "How to get paid without a fight",
        bullets: [
          "Get the rate in writing before you roll.",
          "Get the bill of lading signed at delivery, and take a clear photo.",
          "Send your own invoice with the load number on it. C.H. Robinson says a load confirmation doesn't count as an invoice.",
          "Keep copies of everything.",
        ],
      },
      {
        heading: "What if a broker doesn't pay?",
        paragraphs: [
          "Ask in writing first, with your invoice and signed bill of lading attached. If that goes nowhere, you can file a claim with the company that holds the broker's bond or trust fund. Don't wait. That $75,000 has to cover everyone the broker owes.",
          "FMCSA makes sure brokers keep the bond, but it won't step into a payment dispute. If it's a lot of money, talk to a lawyer.",
        ],
      },
      {
        heading: "What is factoring?",
        paragraphs: [
          "You sell your invoice to a factoring company. It pays you sooner, keeps a fee, and collects from the broker.",
          "Ask one question first: what happens if the broker never pays? With recourse factoring, you have to pay the money back. Non-recourse usually costs more, and it can have exceptions, so read what it doesn't cover. Ask about every fee and how you get out of the contract, too.",
        ],
      },
      {
        heading: "Too new for a broker?",
        bullets: [
          "Ask how many days they need, and put that date on your calendar.",
          "Try the ones with a shorter wait first.",
          "Keep your inspections clean and your insurance active the whole time.",
          "You can also lease on with a company that already has authority while you build experience.",
        ],
      },
    ],
    related: [
      { label: "Which brokers will take me? Check your company against 15 of them", url: "/which-brokers" },
      { label: "Look up a broker by USDOT or MC number", url: "/lookup" },
      { label: "Get your operating authority", url: "/start/operating-authority" },
      { label: "Who files your insurance with FMCSA", url: "/start/insurance-filings" },
      { label: "Is this FMCSA email a scam?", url: "/guides/fmcsa-scam-emails" },
    ],
    sourceKind: "broker",
    sources: [
      { label: "FMCSA: Insurance filing requirements", url: "https://www.fmcsa.dot.gov/registration/insurance-filing-requirements" },
      { label: "FMCSA: Broker bond and trust fund questions", url: "https://www.fmcsa.dot.gov/registration/broker-and-freight-forwarder-financial-responsibility-rule-faqs" },
      { label: "49 CFR 387.307, broker bond or trust fund", url: "https://www.law.cornell.edu/cfr/text/49/387.307" },
      { label: "49 CFR 371.3, your right to review the record", url: "https://www.law.cornell.edu/cfr/text/49/371.3" },
      { label: "U.S. Supreme Court: Montgomery v. Caribe Transport II", url: "https://www.law.cornell.edu/supremecourt/text/24-1238" },
      { label: "IRS: About Form W-9", url: "https://www.irs.gov/forms-pubs/about-form-w-9" },
      { label: "C.H. Robinson: Carrier questions", url: "https://www.chrobinson.com/en-us/carriers/faq/" },
      { label: "TQL: Carrier questions", url: "https://www.tql.com/carriers/faqs" },
      { label: "J.B. Hunt: Carrier requirements", url: "https://www.jbhunt.com/our-company/resources/carrier/requirements-and-onboarding" },
      { label: "Arrive Logistics: Carrier requirements", url: "https://www.arrivelogistics.com/carriers/carrier-portal/" },
      { label: "Schneider: Power-only", url: "https://schneider.com/carriers/power-only" },
      { label: "Highway: For carriers", url: "https://highway.com/industries/highway-for-carriers" },
      { label: "DAT: Recourse and non-recourse factoring", url: "https://www.dat.com/resources/recourse-vs-non-recourse-factoring" },
    ],
    lastVerified: "December 19, 2026",
  },
  {
    slug: "turbo-warning-signs",
    mergedInto: "/turbo-health",
    title: "Heavy-duty turbo warning signs",
    short: "Five signs to take seriously, and the cheaper things to check first.",
    radio: "Hear a new noise up front? Don't talk yourself into one more load. Let's take a look.",
    sourceKind: "manufacturer",
    sections: [
      {
        heading: "The short answer",
        paragraphs: [
          "Watch for five things: lost power, a new noise, more smoke, oil use or leaks, and an engine running hot or burning extra fuel. Any of them can point to the turbo.",
          "They can also come from something cheaper, like a dirty air filter or a loose hose. So check those before you buy a turbo.",
          "If the turbo is noisy or you think it's damaged, stop running the engine and call a mechanic. Cummins warns that carrying on can end in total engine failure.",
        ],
      },
      {
        heading: "The five signs, and what to check first",
        table: {
          head: ["What you notice", "Check first"],
          rows: [
            ["Less pull on hills, or slow to respond", "Air filter, intake hoses, fuel system, blocked exhaust or DPF"],
            ["A new whistle, whine or scrape", "Pipe joints, brackets, the intercooler and the exhaust manifold gasket"],
            ["More smoke than usual", "Air filter, blocked intake, injectors and fuel pump"],
            ["Using or leaking oil", "Oil drain line, crankcase breather and the type of oil"],
            ["Running hot or burning extra fuel", "Air filter, air leaks before the engine and blocked exhaust"],
          ],
        },
      },
      {
        heading: "About that whistle",
        paragraphs: [
          "Often the noise is just air or exhaust gas leaking from a joint. That can be a simple fix.",
          "A scrape is more worrying. The wheels inside the turbo may be touching the housing. Have a mechanic check it before the truck goes anywhere.",
        ],
      },
      {
        heading: "Oil is the usual suspect",
        paragraphs: [
          "Garrett, a turbo maker, says more than 90% of turbo failures are oil-related. Either the turbo didn't get enough oil, or the oil was dirty.",
          "Oil around the turbo doesn't prove the turbo is bad. If the drain line is blocked, oil backs up and leaks out. A new turbo won't fix that.",
        ],
      },
      {
        heading: "What to tell your mechanic",
        bullets: [
          "When it started, and whether it came on slowly or all at once.",
          "When it happens: cold start, pulling a hill or at idle.",
          "The color of the smoke, if there is any.",
          "How much oil you've been adding.",
          "Your last oil and filter change, and any recent engine work.",
        ],
      },
      {
        heading: "Fix the cause, not just the turbo",
        paragraphs: [
          "Ask what made it fail before you pay for another one. Cummins says that if the root cause isn't fixed, the problem will still be there.",
        ],
      },
      {
        heading: "Help the next one last",
        bullets: [
          "Let the engine idle two to three minutes before you shut it down. Cummins says this cools the bearings.",
          "Change oil and filters on your engine maker's schedule, with the oil they recommend.",
          "Take it easy on a cold start, so oil reaches the turbo before you work the engine.",
          "If your engine manual says something different, follow the manual.",
        ],
      },
      {
        heading: "Good to know",
        paragraphs: ["Truckling's founder also owns Melange Turbo, a turbo business. If you've ruled out the cheaper causes and need a turbo, you can ask for a quote on the Turbo Health page. This guide is the same either way."],
      },
    ],
    related: [
      { label: "Turbo Health: causes, and how to choose between a rebuild and a replacement", url: "/turbo-health" },
      { label: "Need a turbo? Ask us for a quote (Melange Turbo, owned by Truckling's founder)", url: "/turbo-health#quote" },
      { label: "Startup checklist", url: "/start" },
      { label: "Keep up with your paperwork dates in the deadline tracker", url: "/tracker" },
    ],
    sources: [
      { label: "Cummins: Holset Turbocharger Troubleshooting Matrix", url: "https://www.cummins.com/sites/default/files/2019-04/5544153_0718.pdf" },
      { label: "Cummins: Holset Turbocharger Failure Diagnosis Guidelines", url: "https://www.cummins.com/sites/default/files/2019-04/5544148_0718.pdf" },
      { label: "Garrett: Why do turbochargers fail?", url: "https://www.garrettmotion.com/news/newsroom/article/why-do-turbochargers-fail" },
      { label: "Garrett: Turbo diagnostics", url: "https://www.garrettmotion.com/turbo-replacement/turbo-diagnostics" },
    ],
    lastVerified: VERIFIED,
  },
];

export const getGuide = (slug: string) => guides.find((g) => g.slug === slug) ?? null;

/** The guide's video, or null if there's no link yet. */
export const guideVideo = (slug: string) => parseVideo(guideVideos[slug]);
