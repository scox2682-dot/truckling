import { test } from "node:test";
import assert from "node:assert/strict";
import { buildCarrier,
  buildQuickCarrier, isoDate, normalizeAuthority, normalizeLive, oldestDate, parseQuery } from "../src/lib/carrier/normalize.ts";

test("parseQuery: the ways people type numbers", () => {
  const dot = { kind: "dot", number: "1234567" };
  for (const s of ["1234567", " 1234567 ", "USDOT 1234567", "dot#1234567", "US DOT: 1234567", "1234567 (BCF)", "1234567BCF", "01234567"])
    assert.deepEqual(parseQuery(s), dot, s);
  const mc = { kind: "docket", prefix: "MC", number: "123456" };
  for (const s of ["MC123456", "mc-123456", "MC 123456", "MC#123456"]) assert.deepEqual(parseQuery(s), mc, s);
  assert.deepEqual(parseQuery("123456", "docket"), mc);
  assert.deepEqual(parseQuery("FF1234"), { kind: "docket", prefix: "FF", number: "1234" });
});

test("parseQuery: rejects junk and query tricks", () => {
  for (const s of ["", "abc", "0", "123456789", "12' OR 1=1", "1234567; drop", "MC", "12 34"]) assert.equal(parseQuery(s), null, s);
});

const census = {
  dot_number: "123", legal_name: "TEST TRUCKING LLC", phy_city: "MESA", phy_state: "AZ", status_code: "A",
  carrier_operation: "A", power_units: "3", total_drivers: "4", mcs150_date: "20260130", safety_rating: "S",
  safety_rating_date: "20030220", email_address: "owner@example.com", phone: "5555555555", company_officer_1: "PAT DOE",
  phy_street: "1 HOME ST",
};
const carrierRow = {
  op_auth_type: "Motor Carrier of Property (Except Household Goods)", op_auth_status: "Active", docket_number: "MC1",
  min_cov_amount: "750000.000000000000000000", bipd_file: "1000000.000000000000000000", cargo_req: "false", cargo_file: "false",
  bond_req: "false", bond_file: "false",
};
const brokerRow = {
  op_auth_type: "Broker of Property (Except Household Goods)", op_auth_status: "Inactive", docket_number: "MC1",
  min_cov_amount: "0.0", bipd_file: "75000.0", cargo_req: "false", cargo_file: "false", bond_req: "true", bond_file: "true",
};

test("carrier record: readable values, active authority first", () => {
  const c = buildCarrier("123", census, [brokerRow, carrierRow], "2026-12-18")!;
  assert.equal(c.usdotStatus, "Active");
  assert.equal(c.operation, "Interstate");
  assert.equal(c.powerUnits, 3);
  assert.equal(c.mcs150Date, "2026-01-30");
  assert.deepEqual(c.safetyRating, { rating: "Satisfactory", date: "2003-02-20" });
  assert.equal(c.authorities[0].status, "Active");
  assert.deepEqual(c.authorities[0].liability, { required: 750000, onFile: 1000000 });
});

test("carrier record: personal contact details never get through", () => {
  const out = JSON.stringify(buildCarrier("123", census, [carrierRow], null));
  assert.doesNotMatch(out, /owner@example|5555555555|PAT DOE|HOME ST/);
});

test("broker bond is not shown as liability insurance", () => {
  const b = normalizeAuthority(brokerRow);
  assert.equal(b.liability, null);
  assert.deepEqual(b.bond, { required: true, onFile: true });
});

test("missing records and blanks", () => {
  assert.equal(buildCarrier("123", null, [], null), null);
  const c = buildCarrier("123", { legal_name: "X" }, [], null)!;
  assert.equal(c.powerUnits, null);
  assert.equal(c.usdotStatus, null);
  assert.equal(c.safetyRating, null);
  assert.equal(isoDate("20261399"), null);
  assert.equal(normalizeAuthority({ ...carrierRow, bipd_file: "750" }).liability!.onFile, null);
});

test("data as of: the older file wins", () => {
  assert.equal(oldestDate(["Fri, 18 Dec 2026 06:26:29 GMT", "Thu, 17 Dec 2026 06:11:23 GMT"]), "2026-12-17");
  assert.equal(oldestDate([null]), null);
});

test("live API: documented field names and close variants", () => {
  const live = normalizeLive(
    { content: { carrier: { allowedToOperate: "Y", outOfService: "N" } } },
    { content: [{ basic: { basicsType: { basicShortDesc: "Unsafe Driving" }, percentile: "62%", rdDeficient: "Y" } }, { basicDesc: "Vehicle Maintenance" }] },
  )!;
  assert.equal(live.allowedToOperate, true);
  assert.equal(live.outOfService, false);
  assert.deepEqual(live.basics, [
    { name: "Unsafe Driving", result: "62%", alert: true },
    { name: "Vehicle Maintenance", result: "Not public", alert: false },
  ]);
  assert.equal(normalizeLive({ content: [{ carrier: { allowToOperate: "N", outOfServiceDate: "01/02/2026" } }] }, null)!.outOfService, true);
  assert.equal(normalizeLive({ content: null }, null), null);
});

test("the quick answer says it's partial and never guesses status or rating", () => {
  const monthly = { legal_name: "X", nbr_power_unit: "2", driver_total: "1", mcs150_date: "25-OCT-24", telephone: "555", email_address: "a@b.c" };
  const c = buildQuickCarrier("123", monthly, [], null)!;
  assert.equal(c.partial, true);
  assert.equal(c.usdotStatus, null);
  assert.equal(c.safetyRating, null);
  assert.deepEqual([c.powerUnits, c.drivers, c.mcs150Date], [2, 1, "2024-10-25"]);
  assert.doesNotMatch(JSON.stringify(c), /555|a@b/);
  assert.equal(buildQuickCarrier("123", { legal_name: "X", mcs150_date: "01-JUN-74" }, [], null)!.mcs150Date, "1974-06-01");
  assert.equal(buildQuickCarrier("123", null, [], null), null);
});
