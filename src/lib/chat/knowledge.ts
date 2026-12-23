// Everything the dispatcher is allowed to know: our own pages, split into short passages.
import { steps, type Step } from "../../content/checklist.ts";
import { brokers } from "../../content/brokers.ts";
import { guides } from "../../content/guides.ts";
import { causes, signs } from "../../content/turbo.ts";

export type Link = { label: string; url: string };
export type Page = { id: string; title: string; url: string; summary: string; keywords: string; text: string; official?: Link };

const sectionText = (s: Step) =>
  s.sections
    .map((x) =>
      [
        `${x.heading}:`,
        ...(x.paragraphs ?? []),
        ...(x.bullets ?? []).map((b) => `- ${b}`),
        ...(x.table ? [x.table.head.join(" | "), ...x.table.rows.map((r) => r.join(" | "))] : []),
      ].join("\n"),
    )
    .join("\n\n");

// Words people use that the pages don't.
const KEYWORDS: Record<string, string> = {
  "do-i-need-a-usdot-number": "dot number need required intrastate interstate pickup hotshot weight",
  "motus-account": "motus portal login.gov register registration account sign in pin",
  "operating-authority": "mc number authority for hire docket operating active how long cost",
  "boc-3": "boc3 process agent blanket company legal papers",
  "insurance-filings": "insurance liability coverage bmc-91 cargo policy minimum",
  ucr: "unified carrier registration yearly annual fee",
  ifta: "fuel tax quarterly return miles license decal sticker",
  "form-2290": "heavy vehicle use tax hvut schedule 1 irs 2290 ein",
  "usdot-number-suffixes": "suffix letters after number motus bcf",
  "mcs-150": "mcs150 biennial update due date two years usdot",
  "ucr-explained": "unified carrier registration cost who base state arizona",
  "ifta-for-first-timers": "fuel tax first time start renew renewal receipts records permit penalty",
  "motus-step-by-step": "motus login claim link sign in identity verification how",
  "motus-stuck": "motus stuck loading error frozen problem broken grayed greyed claim number paid payment inactive reactivate ticket manual review waiting months id check missed failed safety audit new entrant revoked out of service reapply",
  "set-up-with-brokers": "broker brokers didnt pay paid setup set up packet carrier onboarding load loads new authority age days w9 w-9 certificate insurance cargo highway factoring recourse quick pay unpaid owes money bond why wont turned down denied shippers double brokering",
  "hotshot-trucking": "hotshot hot shot non cdl pickup dually gooseneck flatbed trailer 26000 26001 gvwr gcwr eld logs medical card",
  "dot-number-calls": "calls calling call called caller phone fmcsa real ringing nonstop spam robocall telemarketer solicitation stop block blowing up voicemail public do not call keep getting",
  "fmcsa-scam-emails": "scam fraud phishing fake email text letter suspicious real legit",
};

const toPage = (s: Step, base: string): Page => ({
  id: s.slug,
  title: s.title,
  url: `${base}/${s.slug}`,
  summary: s.short,
  keywords: KEYWORDS[s.slug] ?? "",
  text: sectionText(s),
  official: s.action,
});

export const pages: Page[] = [
  ...guides.filter((g) => !g.mergedInto).map((g) => toPage(g, "/guides")),
  ...steps.map((s) => toPage(s, "/start")),
  {
    id: "tracker",
    title: "Deadline tracker",
    url: "/tracker",
    summary: "Enter your details and see your own dates.",
    keywords: "deadline due when calendar reminder dates clearinghouse query late",
    text: [
      "The tracker shows your own dates for the MCS-150 biennial update, UCR, IFTA, Form 2290 and Clearinghouse queries. You can add them to your calendar. It can't tell whether you've filed.",
      "Clearinghouse: employers of CDL drivers must query each current driver at least once within 365 days of the last query. New hires need a pre-employment query before driving. Owner-operators query themselves through their C/TPA.",
    ].join("\n"),
    official: { label: "FMCSA Clearinghouse", url: "https://clearinghouse.fmcsa.dot.gov/" },
  },
  {
    id: "lookup",
    title: "DOT / MC lookup",
    url: "/lookup",
    summary: "See what public records show for a carrier.",
    keywords: "look up lookup check carrier broker company active status search verify",
    text: "Type a USDOT or MC number to see a carrier's status, authority and insurance on file, from FMCSA's public data, which refreshes once a day.",
    official: { label: "FMCSA SAFER Company Snapshot", url: "https://safer.fmcsa.dot.gov/CompanySnapshot.aspx" },
  },
  {
    id: "which-brokers",
    title: "Which brokers will take me?",
    url: "/which-brokers",
    summary: "See how your company lines up with what brokers ask for.",
    keywords: "brokers accept approve work new authority",
    text: [
      "Enter how long your authority has been active, your insurance and your safety rating. The tool compares them with the rules each company lists on its website, and shows the date you'll have enough time in. Meeting a company's list doesn't mean you're approved.",
      ...brokers.map((b) => `${b.name}: ${b.waitText}.`),
    ].join("\n"),
  },
  {
    id: "rocco",
    title: "Rocco's episodes",
    url: "/rocco",
    summary: "Watch the raccoon trucker's short story.",
    keywords: "rocco raccoon series episode episodes story christmas watch",
    text: "Rocco is a made-up raccoon trucker in our short AI-made video series, Lost on Christmas Eve. The episodes are on this page.",
  },
  {
    id: "turbo-health",
    title: "Turbo Health",
    url: "/turbo-health",
    summary: "Is it the turbo, or something cheaper? What to check first.",
    keywords: "turbo turbocharger smoke whistle power loss oil boost rebuild reman signs symptoms noise",
    text: [
      "A noisy or damaged turbo should be parked and looked at by a mechanic first.",
      ...signs.map((s) => `${s.title}: ${s.notice} Check first: ${s.checkFirst.join("; ")}.`),
      ...causes.map((c) => `${c.name}: ${c.text}`),
      sectionText(guides.find((g) => g.slug === "turbo-warning-signs")!),
    ].join("\n"),
  },
  {
    id: "about",
    title: "About Truckling",
    url: "/about",
    summary: "Who built this, and why.",
    keywords: "truckling who free cost sell about independent government",
    text: "Truckling is a free, independent guide. It isn't a government site. It never files anything for you, and it never charges fees to file anything. You always file directly with the agencies. It's a small, independent project based in Arizona.",
  },
];

export const page = (id: string) => pages.find((p) => p.id === id);

/** Common questions, answered word for word from our pages. No AI involved. */
export const starters: { question: string; answer: string; pages: string[] }[] = [
  {
    question: "When is my MCS-150 due?",
    answer:
      "Every two years, by the end of your month. The last digit of your USDOT number is the month: 1 is January, 9 is September, and 0 is October. If the digit before it is odd, you file in odd years. If it's even, even years. The tracker will work it out for you. FMCSA isn't enforcing updates due on or after June 1, 2026 for now, but you can still file.",
    pages: ["mcs-150", "tracker"],
  },
  {
    question: "What is a BOC-3?",
    answer:
      "It's the form that tells FMCSA who can accept court papers for you in each state. That person or company is called a process agent. For-hire carriers need one. Most hire a \"blanket company\" that covers every state and files the form for them.",
    pages: ["boc-3"],
  },
  {
    question: "Do I need UCR?",
    answer:
      "If you haul across state lines, yes. Brokers, freight forwarders and leasing companies need it too. If you only run inside one state, you don't. Register and pay each year before January 1.",
    pages: ["ucr"],
  },
  {
    question: "Is this FMCSA email a scam?",
    answer:
      "Don't click anything yet. Be suspicious if it asks for your Social Security number or USDOT PIN, or threatens a fine if you don't answer within a day. Not sure? Type motus.dot.gov into your browser yourself, or call FMCSA at 1-800-832-5660.",
    pages: ["fmcsa-scam-emails"],
  },
  {
    question: "Is my turbo going bad?",
    answer:
      "It might be. Watch for lost power, a new noise, more smoke, oil use or leaks, or an engine running hot or burning extra fuel. Other parts can cause every one of those, so check the cheap stuff first. If the turbo is noisy or you think it's damaged, stop running the engine and call a mechanic.",
    pages: ["turbo-health"],
  },
];
