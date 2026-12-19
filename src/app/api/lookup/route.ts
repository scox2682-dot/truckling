import type { NextRequest } from "next/server";
import { lookupCarrier } from "@/lib/carrier/lookup";
import { parseQuery } from "@/lib/carrier/normalize";

const reply = (body: object, status: number, cache: string) =>
  Response.json(body, { status, headers: { "Cache-Control": cache } });

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const query = parseQuery(params.get("q") ?? "", params.get("type") === "mc" ? "docket" : "dot");
  if (!query) {
    return reply(
      { ok: false, error: "That doesn't look like a USDOT or MC number. Use digits only, like 1234567 or MC123456." },
      400,
      "no-store",
    );
  }

  const result = await lookupCarrier(query);
  if (!result.ok) {
    return reply(
      { ok: false, error: "FMCSA's public data isn't answering right now. Give it a minute and try again." },
      503,
      "no-store",
    );
  }
  if (!result.carrier) {
    const label = query.kind === "docket" ? `${query.prefix}${query.number}` : `USDOT ${query.number}`;
    return reply(
      { ok: false, error: `No record found for ${label}. Check the number. These files refresh once a day, so a brand-new number may not be here yet.` },
      404,
      "public, s-maxage=600",
    );
  }
  // Shared cache: FMCSA refreshes these files once a day, so an hour is plenty fresh.
  return reply(
    { ok: true, carrier: result.carrier },
    200,
    result.carrier.live ? "public, s-maxage=900" : "public, s-maxage=3600, stale-while-revalidate=86400",
  );
}
