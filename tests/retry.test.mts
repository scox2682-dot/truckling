import { test } from "node:test";
import assert from "node:assert/strict";
import { fetchWithRetry } from "../src/lib/carrier/retry.ts";

const service = (...answers: (number | "slow")[]) => {
  let calls = 0;
  const fetcher = (async (_url: string, init: RequestInit) => {
    const a = answers[Math.min(calls++, answers.length - 1)];
    if (a !== "slow") return new Response("[]", { status: a });
    return new Promise((_, fail) => {
      const keepAlive = setTimeout(() => {}, 1000);
      init.signal!.addEventListener("abort", () => (clearTimeout(keepAlive), fail(init.signal!.reason)));
    });
  }) as unknown as typeof fetch;
  return { fetcher, calls: () => calls };
};
const quick = { waits: [1, 1, 1], tryLimit: 20 };

test("a busy or slow service gets another try", async () => {
  for (const first of [429, 503, "slow"] as const) {
    const s = service(first, first, 200);
    assert.equal((await fetchWithRetry("x", { fetcher: s.fetcher, ...quick })).status, 200);
    assert.equal(s.calls(), 3);
  }
});

test("good answers and real errors aren't repeated", async () => {
  for (const status of [200, 400, 404]) {
    const s = service(status);
    assert.equal((await fetchWithRetry("x", { fetcher: s.fetcher, ...quick })).status, status);
    assert.equal(s.calls(), 1);
  }
});

test("it gives up after four tries", async () => {
  const busy = service(429);
  assert.equal((await fetchWithRetry("x", { fetcher: busy.fetcher, ...quick })).status, 429);
  assert.equal(busy.calls(), 4);
  const slow = service("slow");
  await assert.rejects(fetchWithRetry("x", { fetcher: slow.fetcher, ...quick }));
  assert.equal(slow.calls(), 4);
});
