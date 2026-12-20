import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { episodes, episodeVideo, series } from "../src/content/rocco.ts";

test("every Rocco episode has a working link, a date and a cover picture", () => {
  assert.ok(episodes.length > 0 && episodes.length <= series.total);
  episodes.forEach((e, i) => {
    assert.equal(e.number, i + 1, "keep episodes in order, newest last");
    assert.ok(episodeVideo(e)?.uploaded, `episode ${e.number}: check the link and the date`);
    assert.ok(existsSync(`public${e.cover}`), `episode ${e.number}: cover picture is missing`);
  });
});
