// Cuts the 3x2 mascot sheet into six separate transparent PNGs.
// Usage: node scripts/split-mascots.mjs <sheet-image> <output-folder>
import sharp from "sharp";
import path from "path";
import { mkdir } from "fs/promises";

const [, , input, outDir] = process.argv;
if (!input || !outDir) {
  console.error("Usage: node scripts/split-mascots.mjs <sheet-image> <output-folder>");
  process.exit(1);
}

// Order: top row left→right, then bottom row left→right.
const names = ["badge", "thumbs-up", "laptop", "sunglasses", "wink", "badge-truck"];

await mkdir(outDir, { recursive: true });
const meta = await sharp(input).metadata();
const cw = Math.floor(meta.width / 3);
const ch = Math.floor(meta.height / 2);

for (let i = 0; i < 6; i++) {
  const left = (i % 3) * cw;
  const top = Math.floor(i / 3) * ch;
  const { data, info } = await sharp(input)
    .extract({ left, top, width: cw, height: ch })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width: w, height: h } = info;
  const px = (x, y) => (y * w + x) * 4;
  const whiteness = (o) => Math.min(data[o], data[o + 1], data[o + 2]);
  const bg = new Uint8Array(w * h);

  // Flood-fill near-white pixels connected to the edges: that's the background.
  const stack = [];
  for (let x = 0; x < w; x++) stack.push([x, 0], [x, h - 1]);
  for (let y = 0; y < h; y++) stack.push([0, y], [w - 1, y]);
  while (stack.length) {
    const [x, y] = stack.pop();
    if (x < 0 || y < 0 || x >= w || y >= h) continue;
    const k = y * w + x;
    if (bg[k]) continue;
    if (whiteness(px(x, y)) < 232) continue;
    bg[k] = 1;
    stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const k = y * w + x;
      const o = k * 4;
      if (bg[k]) {
        data[o + 3] = 0;
        continue;
      }
      // Soften the light fringe right next to the removed background.
      const touchesBg =
        (x > 0 && bg[k - 1]) || (x < w - 1 && bg[k + 1]) || (y > 0 && bg[k - w]) || (y < h - 1 && bg[k + w]);
      if (touchesBg) {
        const wv = whiteness(o);
        if (wv > 180) data[o + 3] = Math.round(255 * (1 - (wv - 180) / 75));
      }
    }
  }

  // Cut off slivers of the neighbouring pose: opaque strips near the left/right edge that are
  // separated from the main artwork by a fully transparent column.
  const colEmpty = (x) => {
    for (let y = 0; y < h; y++) if (data[(y * w + x) * 4 + 3] > 0) return false;
    return true;
  };
  const clearCols = (from, to) => {
    for (let x = from; x < to; x++) for (let y = 0; y < h; y++) data[(y * w + x) * 4 + 3] = 0;
  };
  const EDGE = 48;
  for (let x = 1; x < EDGE; x++) if (colEmpty(x) && !colEmpty(x - 1)) { clearCols(0, x); break; }
  for (let x = w - 2; x > w - EDGE; x--) if (colEmpty(x) && !colEmpty(x + 1)) { clearCols(x + 1, w); break; }

  const file = path.join(outDir, `raccoon-${names[i]}.png`);
  await sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .trim({ threshold: 1 })
    .png({ compressionLevel: 9 })
    .toFile(file);
  const m = await sharp(file).metadata();
  console.log(`${file}  ${m.width}x${m.height}`);
}
