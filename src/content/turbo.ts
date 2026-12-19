// Content for the Turbo Health page. Every claim comes from the sources listed at the bottom
// (details in docs/verification-log.md).

export const lastVerified = "December 18, 2026";

export const signs: { title: string; notice: string; checkFirst: string[] }[] = [
  {
    title: "It's lost its pull",
    notice: "Less power on hills, or slow to respond when you press the pedal.",
    checkFirst: ["Dirty air filter", "Leaking or loose intake hoses and gaskets", "Fuel system out of adjustment", "Blocked exhaust or DPF"],
  },
  {
    title: "New whistle, whine or scrape",
    notice: "Often it's just air or exhaust gas escaping through a bad joint. If the joints are good and it's still noisy, the wheels may be touching the housing.",
    checkFirst: ["Pipe joints and support brackets", "Cracks or leaks in the intercooler", "Exhaust manifold gasket"],
  },
  {
    title: "More smoke than usual",
    notice: "When turbo bearings wear, oil can slip past the seals and burn. Trucks with a particulate filter may not show it.",
    checkFirst: ["Dirty air filter or blocked intake", "Fuel injectors or pump out of adjustment", "Burnt valves or pistons"],
  },
  {
    title: "Using or leaking oil",
    notice: "Oil around the turbo doesn't always mean the turbo is bad. Oil that can't drain has to go somewhere.",
    checkFirst: ["Blocked oil drain line", "Clogged crankcase breather", "Wrong oil for your engine"],
  },
  {
    title: "Running hot or burning extra fuel",
    notice: "High exhaust temperatures, overheating and high fuel use can all point to the turbo. Other parts can cause the same thing.",
    checkFirst: ["Blocked air filter or intake", "Air leaks between the turbo and the engine", "Blocked exhaust"],
  },
];

export const causes: { name: string; text: string }[] = [
  { name: "Not enough oil", text: "Low oil, low oil pressure, or a blocked or broken feed pipe." },
  { name: "Dirty oil", text: "Grit and carbon score the bearings. Stretched oil changes and poor filters make it worse." },
  { name: "Something got in", text: "Even small debris does visible damage to the wheels." },
  { name: "Too much heat", text: "Shutting down a hot engine bakes the oil left in the turbo into carbon." },
];

export const options: { head: string[]; rows: string[][] } = {
  head: ["", "Rebuild yours", "Remanufactured", "Brand new"],
  rows: [
    ["What it is", "A shop replaces the worn parts in your own turbo", "A used turbo taken apart, cleaned, restored and tested at a factory", "All new parts"],
    ["Downtime", "Maybe a short wait", "Swap it in when it arrives", "Swap it in when it arrives"],
    ["Upfront cost", "Usually below new", "Usually below new", "Usually the most"],
    ["Trade in your old one?", "Ask the shop", "Usually, yes. It's called a core return", "No"],
    ["Ask about", "Which parts are replaced, and the warranty", "Whose parts are used, testing and warranty", "Warranty"],
  ],
};

export const sources: { label: string; url: string }[] = [
  { label: "Cummins: Holset Turbocharger Failure Diagnosis Guidelines", url: "https://www.cummins.com/sites/default/files/2019-04/5544148_0718.pdf" },
  { label: "Cummins: Holset Turbocharger Troubleshooting Matrix", url: "https://www.cummins.com/sites/default/files/2019-04/5544153_0718.pdf" },
  { label: "Cummins: Understanding Your Holset Options (new, reman, rebuild)", url: "https://www.cummins.com/sites/default/files/2019-04/5410813_0518.pdf" },
  { label: "Garrett: Why do turbochargers fail?", url: "https://www.garrettmotion.com/news/newsroom/article/why-do-turbochargers-fail" },
  { label: "Garrett: Turbo diagnostics", url: "https://www.garrettmotion.com/turbo-replacement/turbo-diagnostics" },
  { label: "Federal Trade Commission guides: what “rebuilt” and “remanufactured” mean (16 CFR 20.3)", url: "https://www.ecfr.gov/current/title-16/chapter-I/subchapter-B/part-20/section-20.3" },
];
