// One call to one AI model, through Vercel's AI Gateway. Used by the chat and by scripts/model-test.mts.
import { MAX_OUTPUT_TOKENS, type Model } from "./settings.ts";

// A dollar per million tokens is one millionth of a dollar per token, so this comes out in millionths.
export const micros = (m: Model, tokensIn: number, tokensOut: number) => Math.ceil(tokensIn * m.inPerM + tokensOut * m.outPerM);

export async function callModel(model: Model, prompt: { system: string; user: string }, token: string) {
  const res = await fetch("https://ai-gateway.vercel.sh/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: model.id,
      messages: [{ role: "system", content: prompt.system }, { role: "user", content: prompt.user }],
      max_tokens: MAX_OUTPUT_TOKENS,
      reasoning_effort: "low",
      providerOptions: { gateway: { only: model.hosts } },
    }),
    signal: AbortSignal.timeout(20_000),
    cache: "no-store",
  });
  if (!res.ok) return { ok: false as const, status: res.status };
  const data = await res.json();
  return {
    ok: true as const,
    text: String(data.choices?.[0]?.message?.content ?? ""),
    tokensIn: Number(data.usage?.prompt_tokens),
    tokensOut: Number(data.usage?.completion_tokens),
  };
}
