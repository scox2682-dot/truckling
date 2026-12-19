// Settings for "Ask the Dispatcher". Safe to publish: there are no keys in this file.

/** Which model answers. "auto" sends harder questions to the stronger model. "cheap" or "strong" always uses that one. */
export const ROUTER: "auto" | "cheap" | "strong" = "auto";

export type Model = {
  id: string;
  hosts: string[]; // companies allowed to run it. US providers only.
  inPerM: number; // dollars per million tokens in
  outPerM: number; // dollars per million tokens out
};

// Prices: ai-gateway.vercel.sh/v1/models, checked December 18, 2026. Round up if you're unsure:
// the monthly cap is worked out from these numbers.
export const MODELS: Record<"cheap" | "strong", Model> = {
  cheap: { id: "anthropic/claude-haiku-5.5", hosts: ["anthropic"], inPerM: 0.1, outPerM: 0.5 },
  strong: { id: "anthropic/claude-sonnet-5.5", hosts: ["anthropic"], inPerM: 2, outPerM: 10 },
};

/** The low-cost models compared by scripts/model-test.mts. */
export const CANDIDATES: Model[] = [
  MODELS.cheap,
  { id: "openai/gpt-6-luna", hosts: ["openai"], inPerM: 0.1, outPerM: 0.5 },
  { id: "deepseek/deepseek-v4-flash", hosts: ["deepinfra", "baseten"], inPerM: 0.13, outPerM: 0.26 },
];

export const DAILY_LIMIT = 10; // questions per visitor per day
export const MONTHLY_CAP_DOLLARS = 10;
export const MAX_QUESTION = 300; // characters
export const MAX_OUTPUT_TOKENS = 1200; // includes any thinking the model does first
export const DISCLAIMER = "Independent guide, not legal advice. Always confirm with the official source.";
