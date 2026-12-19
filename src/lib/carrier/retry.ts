// FMCSA's free data service sometimes says "too many requests" or is slow to answer. A short wait usually fixes it.

const WAITS = [500, 1500, 3000]; // milliseconds before the 2nd, 3rd and 4th tries
const TRY_LIMIT = 20000; // give up on one slow try after this long. FMCSA's big census file can take 19 seconds.
const TOTAL_LIMIT = 22000; // don't start another try after this long

type Options = { headers?: Record<string, string>; fetcher?: typeof fetch; waits?: number[]; tryLimit?: number };

/** Fetches a page, trying again when the service is busy, broken or slow. Other answers come straight back. */
export async function fetchWithRetry(url: string, { headers, fetcher = fetch, waits = WAITS, tryLimit = TRY_LIMIT }: Options = {}): Promise<Response> {
  const started = Date.now();
  for (let i = 0; ; i++) {
    const last = i >= waits.length || Date.now() - started > TOTAL_LIMIT;
    try {
      const res = await fetcher(url, { headers, signal: AbortSignal.timeout(tryLimit) });
      if (last || (res.status !== 429 && res.status < 500)) return res;
      await res.body?.cancel();
    } catch (e) {
      if (last) throw e;
    }
    await new Promise((ok) => setTimeout(ok, waits[i] * (0.75 + Math.random() / 2))); // not all at the same moment
  }
}
