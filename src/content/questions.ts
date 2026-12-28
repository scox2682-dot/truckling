// Every question on the site, grouped the same way as the four cards on the home page. Shown on /guides.
// Order: what gets searched and asked most goes first (docs/guide-topics.md).
export const groups: { id: string; title: string; questions: { q: string; hint: string; href: string }[] }[] = [
  {
    id: "starting",
    title: "Just starting out",
    questions: [
      { q: "How do I start a trucking company?", hint: "The whole list, one step at a time.", href: "/start" },
      { q: "Do I need a USDOT number?", hint: "It depends on weight and where you drive. It's free.", href: "/start/do-i-need-a-usdot-number" },
      { q: "How do I get an MC number?", hint: "Who needs one, what it costs and how long it takes.", href: "/start/operating-authority" },
      { q: "MC number or DOT number: do I need both?", hint: "What each one is, what each costs, and why you can't buy an MC.", href: "/guides/mc-vs-dot-number" },
      { q: "What do I need for hotshot?", hint: "CDL or not, plus insurance and what to carry.", href: "/guides/hotshot-trucking" },
      { q: "How much insurance do I need?", hint: "The federal minimums, and who files the proof.", href: "/start/insurance-filings" },
      { q: "Which brokers will take me?", hint: "Enter how long you've had authority and see where you stand.", href: "/which-brokers" },
      { q: "How do I get set up with brokers?", hint: "What they ask for, and what to read before you sign.", href: "/guides/set-up-with-brokers" },
    ],
  },
  {
    id: "running",
    title: "Already running",
    questions: [
      { q: "What do I have due, and when?", hint: "Enter your details and see your own dates.", href: "/tracker" },
      { q: "How does IFTA work?", hint: "Who needs it, when to file and what to save.", href: "/guides/ifta-for-first-timers" },
      { q: "Do I have to pay UCR?", hint: "Who needs it, and the 2027 fees.", href: "/guides/ucr-explained" },
      { q: "When is my MCS-150 due?", hint: "Your USDOT number tells you.", href: "/guides/mcs-150" },
      { q: "Do I need to file Form 2290?", hint: "It starts at 55,000 pounds.", href: "/start/form-2290" },
      { q: "Is this company's authority active?", hint: "Look up a carrier or broker by USDOT or MC number.", href: "/lookup" },
    ],
  },
  {
    id: "turbo",
    title: "Turbo or low power",
    questions: [
      { q: "Is my turbo going bad?", hint: "Five signs, and the cheap things to check first.", href: "/turbo-health" },
      { q: "Need a turbo? Get a quote", hint: "From Melange Turbo, our own turbo business.", href: "/turbo-health#quote" },
    ],
  },
  {
    id: "check",
    title: "Scam calls or Motus trouble",
    questions: [
      { q: "Why is everyone calling me?", hint: "Who they are, and the one call to answer.", href: "/guides/dot-number-calls" },
      { q: "Is this FMCSA email a scam?", hint: "How to tell, and what to do next.", href: "/guides/fmcsa-scam-emails" },
      { q: "How do I get into Motus?", hint: "FMCSA's new registration system, step by step.", href: "/guides/motus-step-by-step" },
      { q: "Why is Motus stuck?", hint: "Can't claim, paid and nothing happened, or inactive.", href: "/guides/motus-stuck" },
      { q: "Is this company's authority active?", hint: "Look up a carrier or broker by USDOT or MC number.", href: "/lookup" },
    ],
  },
];
