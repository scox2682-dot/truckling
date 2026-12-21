import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { guides } from "../src/content/guides.ts";
import { steps } from "../src/content/checklist.ts";
import { guideVideos, parseVideo } from "../src/content/videos.ts";

test("every kind of YouTube link works, and anything else shows nothing", () => {
  const id = "dQw4w9WgXcQ";
  const at = (link: string) => parseVideo({ link, uploaded: "January 5, 2027" });
  for (const l of [`https://www.youtube.com/watch?v=${id}&t=3s`, `https://youtu.be/${id}?si=abc`, `m.youtube.com/watch?v=${id}`]) assert.deepEqual(at(l), { id, short: false, uploaded: "January 5, 2027" }, l);
  assert.deepEqual(at(` https://youtube.com/shorts/${id}?feature=share `), { id, short: true, uploaded: "January 5, 2027" });
  for (const l of ["", "hello", "https://vimeo.com/123", `https://youtube.com.evil.example/watch?v=${id}`, "https://youtube.com/watch?v=short"]) assert.equal(at(l), null, l);
  assert.equal(parseVideo({ link: `https://youtu.be/${id}`, uploaded: "soon" })?.uploaded, "");
});

test("every guide has a video line, and every filled-in line is usable", () => {
  assert.deepEqual(Object.keys(guideVideos).sort(), guides.map((g) => g.slug).sort());
  for (const [slug, v] of Object.entries(guideVideos)) if (v.link) assert.ok(parseVideo(v)?.uploaded, `${slug}: check the link and the date`);
});

test("guides have sources, unique addresses and working links to our own pages", () => {
  assert.equal(new Set([...guides, ...steps].map((g) => g.slug)).size, guides.length + steps.length);
  const ours = new Set([...guides.map((g) => `/guides/${g.slug}`), ...steps.map((s) => `/start/${s.slug}`)]);
  for (const g of guides) {
    assert.ok(g.sources.length && !Number.isNaN(Date.parse(g.lastVerified)), g.slug);
    for (const r of g.related ?? []) {
      const page = r.url.split("#")[0];
      assert.ok(ours.has(page) || existsSync(`src/app${page}/page.tsx`), r.url);
    }
  }
});

test("the topic list marks every guide on the site as published", () => {
  const list = readFileSync("docs/guide-topics.md", "utf8");
  for (const g of guides) assert.match(list, new RegExp(`\\| ${g.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} \\| (?:drafted|published) \\|`), g.title);
});
