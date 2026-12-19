import "server-only";
import { cacheLife } from "next/cache";
import { buildCarrier, buildQuickCarrier, normalizeLive, oldestDate, type Carrier, type Live, type Query } from "./normalize";
import { fetchWithRetry } from "./retry";

// Carrier lookup.
//
// Always works from FMCSA's free daily files on data.transportation.gov (no key needed).
// When FMCSA_WEB_KEY is set (Vercel → Settings → Environment Variables), live QCMobile results
// are added on top. If the live service is down, the daily files still answer.
//
// The key is only ever read here, on the server. Never log a QCMobile URL: the key is part of it.

const OPEN_DATA = "https://data.transportation.gov/resource";
const CENSUS = "az4n-8mr2"; // Company Census File
const MONTHLY = "kjg3-diqy"; // SMS Input - Motor Carrier Census Information. Small and fast, but monthly and active carriers only
const AUTHORITY = "b7hi-urve"; // Motus Complete Carrier - All With History
const QCMOBILE = "https://mobile.fmcsa.dot.gov/qc/services";

// Only the columns we show. Officers, phones, emails and street addresses are never requested.
const CENSUS_FIELDS =
  "dot_number,legal_name,dba_name,phy_city,phy_state,status_code,carrier_operation,power_units,total_drivers,mcs150_date,safety_rating,safety_rating_date";
const AUTHORITY_FIELDS =
  "usdot_number,docket_number,op_auth_type,op_auth_status,min_cov_amount,bipd_file,cargo_req,cargo_file,bond_req,bond_file,legal_name,dba_name,bus_city,bus_state_code";

const MONTHLY_FIELDS =
  "dot_number,legal_name,dba_name,phy_city,phy_state,carrier_operation,nbr_power_unit,driver_total,mcs150_date";

type Row = Record<string, unknown>;

async function openData(dataset: string, params: Record<string, string>) {
  const url = `${OPEN_DATA}/${dataset}.json?${new URLSearchParams({ $limit: "100", ...params })}`;
  // A free app token gives us our own request limit. Without one we share a small one with other sites.
  const token = process.env.OPEN_DATA_APP_TOKEN?.trim();
  const res = await fetchWithRetry(url, { headers: token ? { "X-App-Token": token } : undefined });
  if (!res.ok) throw new Error(`Open data ${dataset} returned ${res.status}`);
  return { rows: (await res.json()) as Row[], modified: res.headers.get("last-modified") };
}

/** Number checked by parseQuery, so it is digits only and safe inside a query. */
async function dotForDocket(prefix: string, number: string): Promise<string | null> {
  const auth = await openData(AUTHORITY, { docket_number: `${prefix}${number}`, $select: "usdot_number", $limit: "1" });
  if (auth.rows[0]?.usdot_number) return String(auth.rows[0].usdot_number);
  const match = [1, 2, 3].map((i) => `(docket${i}prefix='${prefix}' AND docket${i}='${number}')`).join(" OR ");
  const census = await openData(CENSUS, { $where: match, $select: "dot_number", $limit: "1" });
  return census.rows[0]?.dot_number ? String(census.rows[0].dot_number) : null;
}

type Outcome = { ok: true; carrier: Carrier | null } | { ok: false };

async function fromOpenData(kind: "dot" | "docket", prefix: string, number: string): Promise<Outcome> {
  "use cache";
  try {
    const dot = kind === "dot" ? number : await dotForDocket(prefix, number);
    if (!dot) {
      cacheLife("hours");
      return { ok: true, carrier: null };
    }
    const [census, auth] = await Promise.all([
      openData(CENSUS, { dot_number: dot, $select: CENSUS_FIELDS, $limit: "1" }),
      openData(AUTHORITY, { usdot_number: dot, $select: AUTHORITY_FIELDS }),
    ]);
    cacheLife("hours");
    return {
      ok: true,
      carrier: buildCarrier(dot, census.rows[0] ?? null, auth.rows, oldestDate([census.modified, auth.modified])),
    };
  } catch (e) {
    console.error("lookup: open data failed:", e instanceof Error ? e.message : "unknown");
    throw e; // a failure passed back this way is never remembered
  }
}

/** Answers in about a second, without USDOT status or safety rating. Null means "not here", so wait for the full answer. */
export async function quickCarrier(q: Query): Promise<Carrier | null> {
  return fromQuickFiles(q.kind, q.kind === "docket" ? q.prefix : "", q.number).catch(() => null);
}

async function fromQuickFiles(kind: "dot" | "docket", prefix: string, number: string): Promise<Carrier | null> {
  "use cache";
  cacheLife("hours");
  let dot = number;
  if (kind === "docket") {
    const found = await openData(AUTHORITY, { docket_number: `${prefix}${number}`, $select: "usdot_number", $limit: "1" });
    if (!found.rows[0]?.usdot_number) return null;
    dot = String(found.rows[0].usdot_number);
  }
  const [monthly, auth] = await Promise.all([
    openData(MONTHLY, { dot_number: dot, $select: MONTHLY_FIELDS, $limit: "1" }),
    openData(AUTHORITY, { usdot_number: dot, $select: AUTHORITY_FIELDS }),
  ]);
  return buildQuickCarrier(dot, monthly.rows[0] ?? null, auth.rows, oldestDate([monthly.modified, auth.modified]));
}

async function qcMobile(path: string, key: string) {
  const res = await fetch(`${QCMOBILE}${path}?webKey=${encodeURIComponent(key)}`, { signal: AbortSignal.timeout(6000) });
  if (!res.ok) throw new Error(`QCMobile returned ${res.status}`);
  return res.json();
}

async function fromLive(dot: string): Promise<Live | null> {
  const key = process.env.FMCSA_WEB_KEY?.trim();
  if (!key) return null;
  try {
    const [carrier, basics] = await Promise.all([
      qcMobile(`/carriers/${dot}`, key),
      qcMobile(`/carriers/${dot}/basics`, key).catch(() => null),
    ]);
    return normalizeLive(carrier, basics);
  } catch (e) {
    // Log the kind of failure only. The error's cause can contain the URL, and so the key.
    console.error("lookup: live check failed:", e instanceof Error ? e.name : "unknown");
    return null;
  }
}

export async function lookupCarrier(q: Query): Promise<Outcome> {
  const base = await fromOpenData(q.kind, q.kind === "docket" ? q.prefix : "", q.number).catch((): Outcome => ({ ok: false }));
  if (!base.ok || !base.carrier) return base;
  return { ok: true, carrier: { ...base.carrier, live: await fromLive(base.carrier.dot) } };
}
