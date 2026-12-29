// "Start your trucking company" checklist.
// RULE: every fact here must be checked against an official page and logged in docs/verification-log.md.
// When you re-check a step, update its lastVerified date.

import { guides } from "./guides.ts";

export type Source = { label: string; url: string };
export type Section = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  table?: { head: string[]; rows: string[][] };
};
export type Step = {
  slug: string;
  title: string;
  short: string;
  searchTitle?: string; // the title search results show, when it should differ from the heading
  searchDescription?: string;
  radio: string; // the dispatcher's one-liner
  sections: Section[];
  action?: Source; // where you actually do it
  sources: Source[];
  related?: { label: string; url: string }[];
  lastVerified: string;
};

const VERIFIED = "December 18, 2026";

export const steps: Step[] = [
  {
    slug: "do-i-need-a-usdot-number",
    title: "Do I need a USDOT number?",
    short: "Find out if FMCSA needs to know about you.",
    radio: "First question on the radio: are you crossing state lines with something heavy? Let's find out.",
    sections: [
      {
        heading: "The short answer",
        paragraphs: [
          "You need a USDOT number if you do interstate business and your vehicle meets any one of these:",
        ],
        bullets: [
          "It weighs 10,001 pounds or more. That's the weight rating or actual weight, whichever is higher. Truck and trailer combined counts too.",
          "It's designed or used to carry more than 8 people (including the driver) for pay.",
          "It's designed or used to carry more than 15 people (including the driver).",
          "It hauls hazardous materials in amounts that need a federal safety permit. This one applies even if you stay in one state.",
        ],
      },
      {
        heading: "What \"interstate\" means",
        paragraphs: [
          "It's not just crossing a state line yourself. FMCSA also counts a trip between two places in your state if it passes through another state or country, or if the shipment's journey started or ends outside your state or the U.S. Not sure? Use FMCSA's tool below or call them.",
        ],
      },
      {
        heading: "Staying in one state?",
        paragraphs: [
          "Many states still require a USDOT number for in-state trucks. Arizona is one of them. FMCSA keeps the list on its page. Check with your state's transportation agency too.",
        ],
      },
      {
        heading: "Cost",
        paragraphs: ["A USDOT number is free. Don't pay anyone who says otherwise."],
      },
    ],
    action: { label: "FMCSA: Do I need a USDOT number?", url: "https://www.fmcsa.dot.gov/registration/do-i-need-usdot-number" },
    sources: [
      { label: "FMCSA: Do I need a USDOT number?", url: "https://www.fmcsa.dot.gov/registration/do-i-need-usdot-number" },
      { label: "FMCSA Registration FAQs", url: "https://www.fmcsa.dot.gov/registration/ask-fmcsa" },
    ],
    lastVerified: VERIFIED,
  },
  {
    slug: "motus-account",
    title: "Set up your Motus account",
    short: "Motus is FMCSA's new registration system. Everything starts here.",
    radio: "New radio system, same job. Motus is where you'll do all your FMCSA paperwork now.",
    sections: [
      {
        heading: "What Motus is",
        paragraphs: [
          "Motus is FMCSA's online registration system. It replaced FMCSA's older registration systems. The old FMCSA Portal stopped taking registrations on May 14, 2026. Since May 19, 2026, anyone can create a Motus account.",
          "You use Motus to apply for a USDOT number, apply for operating authority, update your company info, and do your biennial update.",
        ],
      },
      {
        heading: "What you'll need",
        bullets: [
          "A Login.gov account. Motus uses it to sign you in. You can make one during sign-up.",
          "A photo ID for identity verification. FMCSA requires new registrants to pass an ID check.",
          "A debit or credit card if you're paying any fees. FMCSA no longer accepts checks or money orders.",
          "Your exact legal business name and address. They must match your state business filings exactly.",
        ],
      },
      {
        heading: "What you won't need",
        paragraphs: [
          "No USDOT PIN. Motus uses Login.gov instead, so the old PINs aren't needed to create an account or register.",
        ],
      },
      {
        heading: "Stuck?",
        paragraphs: [
          "FMCSA's contact center is 1-800-832-5660. If you can't finish the ID check online, they may send you to an in-person location.",
        ],
      },
    ],
    action: { label: "Go to Motus (motus.dot.gov)", url: "https://motus.dot.gov/" },
    sources: [
      { label: "FMCSA Motus FAQs", url: "https://www.fmcsa.dot.gov/registration/ask-fmcsa" },
      { label: "FMCSA Registration Alerts", url: "https://www.fmcsa.dot.gov/registration/registration-alerts" },
      { label: "FMCSA Motus Resources Hub", url: "https://www.fmcsa.dot.gov/registration/resources-hub" },
    ],
    related: [{ label: "Motus, step by step", url: "/guides/motus-step-by-step" }],
    lastVerified: VERIFIED,
  },
  {
    slug: "operating-authority",
    title: "Get operating authority (MC number)",
    short: "Hauling for pay across state lines? You need authority, not just a USDOT number.",
    searchTitle: "How to Get Your Trucking Authority (MC Number)",
    searchDescription: "What it costs, how long it takes, and the steps in order: Motus, the $300 fee, BOC-3 and insurance.",
    radio: "USDOT number says who you are. Authority says you're allowed to haul for hire. You want both.",
    sections: [
      {
        heading: "The steps, in order",
        table: {
          head: ["Step", "What to do"],
          rows: [
            ["1", "Get insurance quotes before you pay any fees."],
            ["2", "Set up your Motus account and pass the ID check."],
            ["3", "Apply for your USDOT number and authority. It's $300 for each type of authority, and you don't get it back."],
            ["4", "Have a process agent file your BOC-3."],
            ["5", "Have your insurance company file your proof of insurance."],
            ["6", "Wait until FMCSA's records show your authority as granted. Don't haul for hire across state lines before that."],
          ],
        },
      },
      {
        heading: "Who needs it",
        paragraphs: ["You need operating authority, on top of a USDOT number, if you:"],
        bullets: [
          "Haul for hire (for a fee or other pay), and",
          "Move passengers or federally regulated cargo, or arrange for it to move, in interstate commerce.",
        ],
      },
      {
        heading: "Who doesn't need it",
        bullets: [
          "Private carriers, who haul their own cargo.",
          "For-hire carriers that haul only exempt commodities (cargo that isn't federally regulated).",
          "Carriers that stay entirely inside a federally designated commercial zone that's exempt from authority rules.",
        ],
        paragraphs: ["You may still need a USDOT number or authority from your state."],
      },
      {
        heading: "How to apply",
        paragraphs: [
          "Brand new? Apply in Motus. You'll get your USDOT number and your docket number (MC, MX or FF) through the same process. You'll need a credit card.",
          "Already have a USDOT number? You can apply online or use the OP-1 series forms.",
        ],
      },
      {
        heading: "Cost",
        bullets: [
          "$300 for each type of authority. Non-refundable, so pick the right type.",
          "Common and contract carrier authority for property count as one type: one $300 fee.",
        ],
      },
      {
        heading: "How long it takes",
        paragraphs: [
          "FMCSA says applications are typically granted within 25 business days. Some go through extra review called vetting, which takes longer. During vetting your application shows as \"Suspended.\" That's normal.",
          "Your authority isn't active until FMCSA's records show it as granted. You don't need to keep a paper copy in the truck.",
          "Your application won't be granted until your process agent (BOC-3) and insurance are on file. Those are the next two steps.",
        ],
      },
    ],
    action: { label: "Apply in Motus", url: "https://motus.dot.gov/" },
    sources: [
      { label: "FMCSA FAQ: What is operating authority and who needs it?", url: "https://www.fmcsa.dot.gov/registration/ask-fmcsa?keyword=&topic=22986" },
      { label: "FMCSA FAQ: Cost of operating authority", url: "https://www.fmcsa.dot.gov/faq/what-cost-obtaining-operating-authority-mcffmx-number" },
      { label: "FMCSA Registration Alerts", url: "https://www.fmcsa.dot.gov/registration/registration-alerts" },
      { label: "FMCSA FAQ: What is the vetting process?", url: "https://www.fmcsa.dot.gov/registration/ask-fmcsa?page=7" },
    ],
    related: [
      { label: "Set up your Motus account", url: "/start/motus-account" },
      { label: "File your BOC-3 (process agent)", url: "/start/boc-3" },
      { label: "BMC-91 insurance filing", url: "/start/insurance-filings" },
    ],
    lastVerified: VERIFIED,
  },
  {
    slug: "boc-3",
    title: "File your BOC-3 (process agent)",
    short: "Name someone in each state who can receive legal papers for you.",
    radio: "If someone needs to hand you legal papers in Ohio, who picks up? That's your process agent.",
    sections: [
      {
        heading: "What it is",
        paragraphs: [
          "A process agent is a person or company that can accept court papers for you in a state. Form BOC-3 is how you tell FMCSA who your agents are.",
          "For-hire carriers need one. Brokers can name themselves in the states where they write contracts.",
        ],
      },
      {
        heading: "How most people do it",
        paragraphs: [
          "Most carriers hire a \"blanket company.\" It names agents in every state and Washington, D.C., and files the BOC-3 with FMCSA electronically for you. FMCSA publishes a list of registered blanket companies.",
          "Prices vary. Shop around. Truckling doesn't recommend or get paid by any of them.",
        ],
      },
      {
        heading: "Keep it on file",
        paragraphs: [
          "Your BOC-3 has to stay on file after your authority is granted. If it lapses, FMCSA can start revoking your authority. In Motus, a missing BOC-3 can show as \"Pending – Process Agent (Form BOC-3) Filings.\"",
        ],
      },
    ],
    action: { label: "FMCSA list of BOC-3 blanket companies", url: "https://www.fmcsa.dot.gov/registration/process-agents" },
    sources: [
      { label: "FMCSA: Designation of Agents for Service of Process", url: "https://www.fmcsa.dot.gov/registration/process-agents" },
      { label: "FMCSA: Insurance Filing Requirements", url: "https://www.fmcsa.dot.gov/registration/insurance-filing-requirements" },
      { label: "FMCSA fact sheet: Changes to Registrations in Motus (PDF)", url: "https://www.fmcsa.dot.gov/registration/changes-fmcsa-registrations-motus" },
    ],
    lastVerified: VERIFIED,
  },
  {
    slug: "insurance-filings",
    title: "Get your insurance filed",
    short: "Your insurance company files proof with FMCSA. You can't do it yourself.",
    searchTitle: "BMC-91 and BMC-91X: Trucking Insurance Filing Explained",
    searchDescription: "What the BMC-91 and BMC-91X are, who files them, how much coverage you need, and the 20-day deadline.",
    radio: "Call your agent the day you get your docket number. The clock starts ticking fast.",
    sections: [
      {
        heading: "How it works",
        paragraphs: [
          "You buy the policy. Then your insurance company files a form with FMCSA proving you're covered (usually BMC-91 or BMC-91X). FMCSA won't grant your authority until the right coverage is on file.",
        ],
      },
      {
        heading: "What is a BMC-91?",
        paragraphs: [
          "It's the form your insurance company sends FMCSA to prove you have liability coverage. You don't fill it out. FMCSA doesn't hand it out either: the insurance company has its own.",
          "Either form can work. Ask your agent, \"Which one did you file, and on what date?\"",
        ],
        bullets: [
          "BMC-91: one filing for the full amount of coverage you're required to have.",
          "BMC-91X: can also show the full amount, or one company's share when two or more companies split the coverage. Then each company files its own.",
        ],
      },
      {
        heading: "Watch the deadline",
        paragraphs: [
          "After your application is published in the FMCSA Register, you have 20 days to get your insurance filed. Miss it, and FMCSA sends a notice: comply within 60 days or your application gets dismissed. FMCSA suggests contacting your insurer right after you get your docket number.",
        ],
      },
      {
        heading: "Minimum liability coverage for property carriers",
        table: {
          head: ["What you haul", "Vehicle", "Minimum liability"],
          rows: [
            ["General freight (not hazmat)", "Under 10,001 lb GVWR", "$300,000"],
            ["General freight (not hazmat)", "10,001 lb GVWR or more", "$750,000"],
            ["Certain hazardous materials", "Any", "$1,000,000"],
            ["Explosives, poison gas, radioactive", "Any", "$5,000,000"],
            ["Household goods (moving)", "10,001 lb GVWR or more", "$750,000 + $5,000 cargo"],
          ],
        },
        paragraphs: [
          "These are federal minimums. Passenger carriers, brokers and freight forwarders have different rules. See FMCSA's full chart.",
        ],
      },
      {
        heading: "If your policy gets canceled",
        paragraphs: [
          "A filing generally can't be canceled until 30 days after the cancellation notice is sent to FMCSA. A replacement filing can end it sooner. Get new coverage filed before the old one ends, because your authority depends on having proof on file.",
        ],
      },
      {
        heading: "Do I have to file cargo insurance?",
        paragraphs: [
          "For regular freight, no. FMCSA doesn't require cargo insurance for property carriers. Household goods movers do need it. Many brokers still ask for cargo coverage before they'll work with you.",
        ],
      },
      {
        heading: "Names must match",
        paragraphs: [
          "Your business name and address must match exactly everywhere: your state filings, your application and your insurance. Even small differences can delay your authority.",
        ],
      },
    ],
    action: { label: "FMCSA insurance requirements chart", url: "https://www.fmcsa.dot.gov/registration/insurance-filing-requirements" },
    sources: [
      { label: "FMCSA: Insurance Filing Requirements", url: "https://www.fmcsa.dot.gov/registration/insurance-filing-requirements" },
      { label: "49 CFR 387.311: what the certificates cover", url: "https://www.ecfr.gov/current/title-49/section-387.311" },
      { label: "49 CFR 387.313: forms and cancellation notice", url: "https://www.ecfr.gov/current/title-49/section-387.313" },
      { label: "FMCSA: Types of Operating Authority (cargo insurance)", url: "https://www.fmcsa.dot.gov/registration/types-operating-authority" },
      { label: "FMCSA FAQ: Who provides the forms?", url: "https://www.fmcsa.dot.gov/registration/ask-fmcsa?page=6" },
    ],
    related: [
      { label: "Get operating authority (MC number)", url: "/start/operating-authority" },
      { label: "Which brokers work with new authority?", url: "/which-brokers" },
    ],
    lastVerified: VERIFIED,
  },
  {
    slug: "ucr",
    title: "Register for UCR",
    short: "A yearly registration and fee for interstate carriers, brokers and more.",
    radio: "UCR is a once-a-year thing. Put it on the calendar before New Year's and forget about it till next fall.",
    sections: [
      {
        heading: "What it is",
        paragraphs: [
          "Unified Carrier Registration (UCR) is a yearly registration run by the states, not FMCSA. Interstate motor carriers, private carriers, brokers, freight forwarders and leasing companies register with their base state and pay a fee.",
          "Carriers who only operate inside one state don't need it.",
        ],
      },
      {
        heading: "When",
        paragraphs: [
          "Register and pay before January 1 of the registration year. The 2027 registration opened October 1, 2026, so register for 2027 before January 1, 2027.",
          "Right now UCR asks every carrier to list all the commercial vehicles they run in interstate commerce when they register.",
        ],
      },
      {
        heading: "2027 fees for carriers",
        table: {
          head: ["Vehicles you own or operate", "2027 fee"],
          rows: [
            ["0–2", "$55"],
            ["3–5", "$167"],
            ["6–20", "$333"],
            ["21–100", "$1,163"],
            ["101–1,000", "$5,548"],
            ["1,001 or more", "$54,165"],
          ],
        },
        paragraphs: ["The 2027 fee table lists $55 for brokers and leasing companies."],
      },
    ],
    action: { label: "Register at ucr.gov", url: "https://www.ucr.gov/" },
    sources: [
      { label: "UCR Plan: Fee Brackets", url: "https://plan.ucr.gov/fee-brackets/" },
      { label: "UCR Plan: Do I need to register?", url: "https://plan.ucr.gov/do-i-need-to-register/" },
      { label: "UCR registration site", url: "https://www.ucr.gov/" },
    ],
    lastVerified: VERIFIED,
  },
  {
    slug: "ifta",
    title: "Get your IFTA license",
    short: "One fuel-tax license and four tax returns a year, instead of dealing with every state.",
    radio: "Save every fuel receipt. Track every mile by state. Future you will be grateful at tax time.",
    sections: [
      {
        heading: "Do you need it?",
        paragraphs: [
          "IFTA generally applies when a \"qualified motor vehicle\" runs in two or more member states or provinces. A qualified motor vehicle is one that:",
        ],
        bullets: [
          "Has two axles and weighs more than 26,000 pounds, or",
          "Has three or more axles, at any weight, or",
          "Is used in a combination that weighs more than 26,000 pounds.",
        ],
      },
      {
        heading: "How to get it",
        paragraphs: [
          "Apply with your base jurisdiction: usually the state where your business is based. IFTA's site lists the contact for each state. Each state sets its own process and fees.",
          "Once approved, you get a license (carry a copy in each truck) and two decals per qualified vehicle.",
        ],
      },
      {
        heading: "Quarterly returns",
        table: {
          head: ["Quarter", "Months", "Due"],
          rows: [
            ["Q1", "January–March", "April 30"],
            ["Q2", "April–June", "July 31"],
            ["Q3", "July–September", "October 31"],
            ["Q4", "October–December", "January 31"],
          ],
        },
        paragraphs: [
          "File even if you didn't drive that quarter. If the due date lands on a weekend or holiday, it moves to the next business day.",
        ],
      },
      {
        heading: "Records",
        paragraphs: [
          "Keep trip records, miles by state, and fuel receipts for at least four years.",
        ],
      },
    ],
    action: { label: "IFTA carrier information (find your base state)", url: "https://www.iftach.org/Carriers/" },
    sources: [
      { label: "IFTA, Inc.: Carrier Information", url: "https://www.iftach.org/Carriers/" },
    ],
    lastVerified: VERIFIED,
  },
  {
    slug: "form-2290",
    title: "File IRS Form 2290 (heavy vehicle use tax)",
    short: "A yearly federal tax on trucks weighing 55,000 pounds or more.",
    radio: "No Schedule 1, no plates. Get your EIN early. It takes the IRS a few weeks to set it up.",
    sections: [
      {
        heading: "Who files",
        paragraphs: [
          "You file Form 2290 if a vehicle with a taxable gross weight of 55,000 pounds or more is registered (or should be) in your name when it's first used on public highways during the tax year.",
        ],
      },
      {
        heading: "When",
        paragraphs: [
          "Holiday heads-up: IRS e-filing closes for yearly maintenance on December 26, 2026 at 11:59 a.m. Eastern and reopens in January 2027. If you first used your truck in November, your form is due December 31, so e-file before it closes.",
        ],
        bullets: [
          "The tax year runs July 1 through June 30.",
          "First used in July? File between July 1 and August 31.",
          "First used later in the year? File by the last day of the month after the month you first used it. The tax is prorated.",
          "Your truck's registration renewal date doesn't change the due date.",
        ],
      },
      {
        heading: "What you need",
        bullets: [
          "An Employer Identification Number (EIN). You can't use your Social Security number. A new EIN takes about four weeks to work in IRS systems.",
          "Each vehicle's VIN and taxable gross weight.",
        ],
      },
      {
        heading: "How to file",
        paragraphs: [
          "E-filing is required for 25 or more taxed vehicles, and it's faster for everyone. You can't e-file on IRS.gov. You use an IRS-approved e-file provider, which may charge its own fee.",
          "The IRS sends back a stamped Schedule 1. That's your proof of payment for registering your truck with your state.",
          "Driving 5,000 miles or less a year (7,500 for farm vehicles)? You may be able to suspend the tax. Check the IRS instructions.",
        ],
      },
    ],
    action: { label: "IRS Trucking Tax Center", url: "https://www.irs.gov/businesses/small-businesses-self-employed/trucking-tax-center" },
    sources: [
      { label: "IRS: Trucking Tax Center", url: "https://www.irs.gov/businesses/small-businesses-self-employed/trucking-tax-center" },
      { label: "IRS: E-file Form 2290", url: "https://www.irs.gov/e-file-providers/e-file-form-2290" },
      { label: "IRS: Instructions for Form 2290 (rev. 07/2026)", url: "https://www.irs.gov/instructions/i2290" },
    ],
    lastVerified: VERIFIED,
  },
  {
    slug: "usdot-number-suffixes",
    title: "Read your new USDOT number suffix",
    short: "New Motus numbers end in letters. Here's what they mean.",
    radio: "Those letters after your number? It's just a quick label of what you're registered for. No need to paint them on the truck.",
    sections: [
      {
        heading: "What changed",
        paragraphs: [
          "Companies registering for the first time in Motus see letters after their USDOT number in their company account. The letters show the type of company and what FMCSA has granted. Example: USDOT #0000000 (BCF) is a property carrier that's also a broker and a freight forwarder.",
          "Already had a USDOT number before Motus? Your number doesn't change, and you won't see suffixes.",
          "Suffixes are not a vehicle marking requirement.",
        ],
      },
      {
        heading: "What each letter means",
        table: {
          head: ["Letter", "Meaning"],
          rows: [
            ["B", "Broker operating authority"],
            ["C", "Property carrier operating authority"],
            ["E", "Enterprise operating authority"],
            ["F", "Freight forwarder operating authority"],
            ["H", "Household goods carrier operating authority"],
            ["N", "Non-North America domiciled"],
            ["P", "Passenger operating authority"],
            ["R", "Intrastate carrier"],
            ["V", "Private carrier"],
            ["X", "MX long-haul"],
            ["Z", "MX commercial zone"],
          ],
        },
        paragraphs: [
          "Cargo tank, intermodal equipment provider and hazardous materials companies don't have their own suffixes.",
        ],
      },
      {
        heading: "Other Motus number changes",
        bullets: [
          "New USDOT and docket numbers are now randomly assigned, to help prevent fraud.",
          "Each new authority gets its own docket number, even if you apply for several at once.",
          "Docket prefixes (MC, MX, FF) stay the same.",
        ],
      },
    ],
    action: { label: "FMCSA fact sheet: Changes to Registrations in Motus", url: "https://www.fmcsa.dot.gov/registration/changes-fmcsa-registrations-motus" },
    sources: [
      { label: "FMCSA fact sheet: Changes to FMCSA Registrations in Motus (May 2026)", url: "https://www.fmcsa.dot.gov/registration/changes-fmcsa-registrations-motus" },
      { label: "FMCSA: About Registration Modernization", url: "https://www.fmcsa.dot.gov/registration/whats-coming" },
    ],
    lastVerified: VERIFIED,
  },
];

// The first step and the old USDOT guide were two pages on one question. The step shows the fuller text.
const usdot = guides.find((g) => g.slug === "usdot-number")!;
Object.assign(steps[0], {
  short: usdot.short,
  radio: usdot.radio,
  sections: usdot.sections,
  sources: usdot.sources,
  related: usdot.related?.filter((r) => !r.url.startsWith("/start/")),
  lastVerified: usdot.lastVerified,
});

export function getStep(slug: string) {
  const i = steps.findIndex((s) => s.slug === slug);
  return i === -1 ? null : { step: steps[i], index: i, prev: steps[i - 1] ?? null, next: steps[i + 1] ?? null };
}
