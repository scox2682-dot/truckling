// Which AI app a visitor came from. We keep the app's name and a total, nothing else. Unit-tested in tests/ai-visit.test.mts.

const APPS: Record<string, string> = {
  "chatgpt.com": "chatgpt",
  "chat.openai.com": "chatgpt",
  "claude.ai": "claude",
  "perplexity.ai": "perplexity",
  "gemini.google.com": "gemini",
  "copilot.microsoft.com": "copilot",
};

/** Only names from our own list are ever counted. */
export const aiName = (v: string) => (Object.values(APPS).includes(v) ? v : null);

/** From the tag some apps add to links (utm_source=chatgpt.com), or else the site the visitor came from. */
export function aiVisit(search: string, referrer: string): string | null {
  let from = "";
  try {
    from = new URL(referrer).hostname;
  } catch {}
  for (const host of [new URLSearchParams(search).get("utm_source") ?? "", from]) {
    const h = host.toLowerCase().replace(/^www\./, "");
    if (Object.hasOwn(APPS, h)) return APPS[h];
  }
  return null;
}
