import assert from "node:assert/strict";
import { test } from "node:test";
import { checkTruck, EMPTY, type TruckInput } from "../src/lib/truck-check.ts";

function run(input: Partial<TruckInput>) {
  const result = checkTruck({ ...EMPTY, hazmat: "no", ...input });
  assert.equal(result.kind, "answer");
  return result as Extract<typeof result, { kind: "answer" }>;
}
const item = (input: Partial<TruckInput>, name: string) => run(input).items.find((i) => i.name.startsWith(name))!;

test("CDL answers for the sample trucks", () => {
  const at = run({ truck: "12,000", trailer: "14000" });
  assert.equal(at.total, 26000);
  assert.match(at.headline, /don't need a CDL/);
  assert.match(at.notes.join(" "), /close to the line/);
  assert.match(run({ truck: "14000", trailer: "14000" }).headline, /28,000 pounds.*Class A/);
  const lightTrailer = run({ truck: "16001", trailer: "10000" });
  assert.equal(lightTrailer.total, 26001);
  assert.match(lightTrailer.headline, /don't need a CDL/);
  const overloaded = run({ truck: "12000", trailer: "14000", trailerLoaded: "14500" });
  assert.equal(overloaded.total, 26500);
  assert.match(overloaded.headline, /Class A/);
  assert.match(run({ truck: "26001", noTrailer: true }).headline, /Class B/);
  const straight = run({ truck: "26000", noTrailer: true });
  assert.match(straight.headline, /don't need a CDL/);
  assert.match(straight.notes.join(" "), /close to the line/);
  assert.match(run({ truck: "6000", noTrailer: true, hazmat: "yes" }).headline, /hazmat endorsement at any weight/);
});

test("a light rig hauling for pay across state lines", () => {
  const rig: Partial<TruckInput> = { truck: "6800", trailer: "3200", cross: "yes", haul: "pay" };
  assert.equal(item(rig, "USDOT").answer, "Likely no");
  assert.equal(item(rig, "MC").answer, "Likely yes");
  assert.equal(item(rig, "UCR").answer, "Likely yes");
  assert.match(item(rig, "Federal").why, /\$300,000/);
});

test("a light rig hauling its own goods", () => {
  const rig: Partial<TruckInput> = { truck: "6900", trailer: "3200", cross: "yes", haul: "own" };
  assert.equal(item(rig, "USDOT").answer, "Likely yes");
  assert.equal(item(rig, "MC").answer, "Likely no");
  assert.equal(item(rig, "IFTA").answer, "Likely no");
});

test("not sure shows both outcomes and never picks one", () => {
  const rig: Partial<TruckInput> = { truck: "12000", trailer: "14000", cross: "unsure", haul: "unsure" };
  assert.equal(item(rig, "USDOT").answer, "Depends");
  assert.equal(item(rig, "USDOT").why, "Likely yes if you cross state lines. If not, likely no.");
  assert.equal(item(rig, "MC").why, "Likely yes if you cross state lines and you haul for pay. If not, likely no.");
});

test("one state shows the CDL answer and leaves the rest to the state", () => {
  const result = run({ truck: "14000", trailer: "14000", cross: "no" });
  assert.equal(result.oneState, true);
  assert.equal(result.items.length, 0);
});

test("three axles bring in IFTA, and bad weights get a friendly message", () => {
  assert.equal(item({ truck: "12000", noTrailer: true, cross: "yes", threeAxles: true }, "IFTA").answer, "Likely yes");
  for (const truck of ["abc", "0", "999999", "-5"]) assert.equal(checkTruck({ ...EMPTY, truck, trailer: "5000" }).kind, "error", truck);
  assert.equal(checkTruck(EMPTY).kind, "empty");
  assert.equal(checkTruck({ ...EMPTY, truck: "12000" }).kind, "empty");
});
