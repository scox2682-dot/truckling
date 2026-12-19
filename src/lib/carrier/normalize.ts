// Turns raw FMCSA records into the one shape the lookup page uses.
// Pure functions with no imports, so they can be unit-tested with `node --test`.
// Field meanings come from FMCSA's data dictionaries (see docs/verification-log.md).

export type Query = { kind: "dot"; number: string } | { kind: "docket"; prefix: "MC" | "MX" | "FF"; number: string };

export type Authority = {
  type: string;
  docket: string;
  status: string; // Active, Inactive, Pending, Withdrawn
  liability: { required: number | null; onFile: number | null } | null; // motor carriers only
  cargo: { required: boolean; onFile: boolean } | null;
  bond: { required: boolean; onFile: boolean } | null;
};

export type Basic = { name: string; result: string; alert: boolean };

export type Live = {
  allowedToOperate: boolean | null;
  outOfService: boolean | null;
  outOfServiceDate: string | null;
  basics: Basic[];
};

export type Carrier = {
  dot: string;
  legalName: string;
  dbaName: string | null;
  city: string | null;
  state: string | null;
  usdotStatus: "Active" | "Inactive" | "Pending" | null;
  operation: string | null;
  powerUnits: number | null;
  drivers: number | null;
  mcs150Date: string | null; // YYYY-MM-DD
  safetyRating: { rating: string; date: string | null } | null;
  authorities: Authority[];
  live: Live | null; // only with a QCMobile API key
  asOf: string | null; // YYYY-MM-DD, when FMCSA last refreshed the files
  partial: boolean; // true = from the quick monthly file, so USDOT status and safety rating are unknown, not "none"
};

type Row = Record<string, unknown>;

const str = (v: unknown) => (v === null || v === undefined ? "" : String(v).trim());
const orNull = (v: unknown) => str(v) || null;
const num = (v: unknown) => {
  const s = str(v);
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
};
const yes = (v: unknown) => /^(true|y|yes)$/i.test(str(v));

/** Understands "1234567", "USDOT 1234567 (BCF)", "MC-123456", "mc123456", "FF 1234". */
export function parseQuery(raw: string, fallback: "dot" | "docket" = "dot"): Query | null {
  const s = str(raw).toUpperCase();
  const m = /^(USDOT|US DOT|DOT|MC|MX|FF)?[\s#:.-]*(\d{1,8})\s*(?:\(?[A-Z]{0,11}\)?)$/.exec(s);
  if (!m) return null;
  const number = m[2].replace(/^0+/, "");
  if (!number) return null;
  const p = m[1];
  if (p === "MC" || p === "MX" || p === "FF") return { kind: "docket", prefix: p, number };
  if (p) return { kind: "dot", number };
  return fallback === "docket" ? { kind: "docket", prefix: "MC", number } : { kind: "dot", number };
}

/** YYYYMMDD → YYYY-MM-DD */
export function isoDate(v: unknown): string | null {
  const m = /^(\d{4})(\d{2})(\d{2})/.exec(str(v));
  if (!m || +m[2] < 1 || +m[2] > 12 || +m[3] < 1 || +m[3] > 31) return null;
  return `${m[1]}-${m[2]}-${m[3]}`;
}

// The dictionary says "in thousands", but the published values are whole dollars (750000).
// A handful of records hold tiny leftovers; show those as unknown rather than guess.
const dollars = (v: unknown) => {
  const n = num(v);
  return n === null || (n > 0 && n < 10000) ? null : n;
};

export function normalizeAuthority(r: Row): Authority {
  const type = str(r.op_auth_type) || "Operating authority";
  const flag = (req: unknown, file: unknown) =>
    yes(req) || yes(file) ? { required: yes(req), onFile: yes(file) } : null;
  return {
    type,
    docket: str(r.docket_number),
    status: str(r.op_auth_status) || "Unknown",
    // For brokers and forwarders the dollar column holds the bond, not liability insurance.
    liability: /motor carrier/i.test(type)
      ? { required: dollars(r.min_cov_amount), onFile: dollars(r.bipd_file) }
      : null,
    cargo: flag(r.cargo_req, r.cargo_file),
    bond: flag(r.bond_req, r.bond_file),
  };
}

const STATUS: Record<string, Carrier["usdotStatus"]> = { A: "Active", I: "Inactive", P: "Pending" };
const OPERATION: Record<string, string> = {
  A: "Interstate",
  B: "Intrastate only, hazardous materials",
  C: "Intrastate only, no hazardous materials",
};
const RATING: Record<string, string> = { S: "Satisfactory", C: "Conditional", U: "Unsatisfactory" };
const ORDER = ["Active", "Pending", "Inactive", "Withdrawn"];
const rank = (s: string) => (ORDER.indexOf(s) + 1 || ORDER.length + 1);

/** Returns null when FMCSA has no record. Deliberately drops officers, phones, emails and street addresses. */
export function buildCarrier(dot: string, census: Row | null, authRows: Row[], asOf: string | null): Carrier | null {
  const first = authRows[0];
  if (!census && !first) return null;
  const rating = RATING[str(census?.safety_rating)];
  return {
    dot,
    legalName: str(census?.legal_name) || str(first?.legal_name) || "Name not listed",
    dbaName: orNull(census?.dba_name) ?? orNull(first?.dba_name),
    city: orNull(census?.phy_city) ?? orNull(first?.bus_city),
    state: orNull(census?.phy_state) ?? orNull(first?.bus_state_code),
    usdotStatus: STATUS[str(census?.status_code)] ?? null,
    operation: OPERATION[str(census?.carrier_operation)] ?? null,
    powerUnits: num(census?.power_units),
    drivers: num(census?.total_drivers),
    mcs150Date: isoDate(census?.mcs150_date),
    safetyRating: rating ? { rating, date: isoDate(census?.safety_rating_date) } : null,
    authorities: authRows.map(normalizeAuthority).sort((a, b) => rank(a.status) - rank(b.status) || a.type.localeCompare(b.type)),
    live: null,
    asOf,
    partial: false,
  };
}

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

/** The quick answer, from FMCSA's smaller monthly file. It has no USDOT status or safety rating. */
export function buildQuickCarrier(dot: string, monthly: Row | null, authRows: Row[], asOf: string | null): Carrier | null {
  const d = /^(\d{2})-([A-Z]{3})-(\d{2})$/.exec(str(monthly?.mcs150_date).toUpperCase()); // 25-OCT-24
  const month = d ? MONTHS.indexOf(d[2]) + 1 : 0;
  const row = monthly && {
    legal_name: monthly.legal_name,
    dba_name: monthly.dba_name,
    phy_city: monthly.phy_city,
    phy_state: monthly.phy_state,
    carrier_operation: monthly.carrier_operation,
    power_units: monthly.nbr_power_unit,
    total_drivers: monthly.driver_total,
    mcs150_date: d && month ? `${+d[3] > 70 ? 19 : 20}${d[3]}${String(month).padStart(2, "0")}${d[1]}` : null,
  };
  const carrier = buildCarrier(dot, row, authRows, asOf);
  return carrier && { ...carrier, partial: true };
}

/** The older of several "Last-Modified" headers, so we never claim fresher data than we have. */
export function oldestDate(headers: (string | null)[]): string | null {
  const times = headers.map((h) => (h ? Date.parse(h) : NaN)).filter((t) => Number.isFinite(t));
  return times.length ? new Date(Math.min(...times)).toISOString().slice(0, 10) : null;
}

// ---------- QCMobile (live API, needs a key) ----------
// Accepts the names in FMCSA's docs and the close variants the service has used.
// Not yet tested against the real service: that needs the key.

const pick = (r: Row, ...keys: string[]) => {
  for (const k of keys) if (r[k] !== undefined && r[k] !== null) return r[k];
  return null;
};
const yn = (v: unknown) => (v === null ? null : /^(y|true)/i.test(str(v)) ? true : /^(n|false)/i.test(str(v)) ? false : null);

export function carrierFromLive(json: unknown): Row | null {
  const content = (json as Row | null)?.content;
  const item = Array.isArray(content) ? content[0] : content;
  const c = (item as Row | null)?.carrier ?? item;
  return c && typeof c === "object" ? (c as Row) : null;
}

export function normalizeLive(carrierJson: unknown, basicsJson: unknown): Live | null {
  const c = carrierFromLive(carrierJson);
  if (!c) return null;
  const content = (basicsJson as Row | null)?.content;
  const list = Array.isArray(content) ? content : [];
  const basics = list.flatMap((entry): Basic[] => {
    const b = ((entry as Row)?.basic ?? entry) as Row;
    const t = (b?.basicsType ?? b) as Row;
    const name = str(pick(t, "basicDesc", "basicShortDesc", "basicsShortDesc") ?? pick(b, "basicDesc", "basicShortDesc"));
    if (!name) return [];
    const result = str(pick(b, "percentile", "basicsPercentile")) || "Not public";
    const alert = ["rdDeficient", "rdsvDeficient", "svDeficient", "exceededFMCSAInterventionThreshold"].some(
      (k) => yn(pick(b, k)) === true,
    );
    return [{ name, result, alert }];
  });
  const oosDate = orNull(pick(c, "outOfServiceDate", "oosDate"));
  const oos = yn(pick(c, "outOfService"));
  return {
    allowedToOperate: yn(pick(c, "allowedToOperate", "allowToOperate")),
    outOfService: oos ?? (oosDate ? true : null),
    outOfServiceDate: oosDate,
    basics,
  };
}
