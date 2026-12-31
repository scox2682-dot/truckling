import sitemap from "@/app/sitemap";
import { steps } from "@/content/checklist";
import { guides } from "@/content/guides";
import { site } from "@/lib/site";

// A plain-text map of the site for AI apps (llmstxt.org). It's made from the sitemap, so new guides show up on their own.
const PAGES: Record<string, [string, string]> = {
  "/start": ["Start your trucking company", "The full checklist, step by step."],
  "/tracker": ["Deadline tracker", "Work out your trucking due dates."],
  "/lookup": ["Company lookup", "Check a company's USDOT registration and authority."],
  "/which-brokers": ["Which brokers will take me?", "Compare what freight brokers ask of new carriers."],
  "/turbo-health": ["Turbo Health", "Signs of a failing truck turbo."],
  "/tools": ["Tools", "All the free tools in one place."],
  "/about": ["About Truckling", "Who we are and how we check facts."],
};

export function GET() {
  const about = new Map<string, [string, string]>([
    ...Object.entries(PAGES),
    ...guides.map((g): [string, [string, string]] => [`/guides/${g.slug}`, [g.title, g.short]]),
    ...steps.map((s): [string, [string, string]] => [`/start/${s.slug}`, [s.title, s.short]]),
  ]);
  const paths = sitemap().map((e) => e.url.slice(site.url.length));
  const list = (heading: string, wanted: (path: string) => boolean) => [
    `## ${heading}`,
    "",
    ...paths.filter((p) => about.has(p) && wanted(p)).map((p) => `- [${about.get(p)![0]}](${site.url}${p}): ${about.get(p)![1]}`),
    "",
  ];
  const text = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    "Truckling is not a government website. Each guide and checklist step lists its sources and the date it was last verified.",
    "",
    ...list("Guides", (p) => p.startsWith("/guides/")),
    ...list("Start a trucking company, step by step", (p) => p === "/start" || p.startsWith("/start/")),
    ...list("Free tools", (p) => ["/tracker", "/lookup", "/which-brokers", "/turbo-health", "/tools"].includes(p)),
    ...list("About", (p) => p === "/about"),
  ].join("\n");
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
