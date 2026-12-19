// Builds src/app/opengraph-image.png, the picture shown when someone shares a link.
import sharp from "sharp";
const text = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI, Arial, sans-serif">
  <rect width="1200" height="630" fill="#F4E4C9"/><rect y="606" width="1200" height="24" fill="#E8692C"/>
  <text x="70" y="200" font-size="104" font-weight="900" fill="#0F5E63">Truck<tspan fill="#E8692C">ling</tspan></text>
  <text x="70" y="290" font-size="43" font-weight="700" fill="#22262A">Clear, step-by-step trucking guidance.</text>
  <text x="70" y="372" font-size="34" fill="#22262A">Startup checklist. Deadline tracker.</text>
  <text x="70" y="420" font-size="34" fill="#22262A">DOT / MC lookup. Free to use.</text>
  <text x="70" y="540" font-size="26" fill="#555B61">Independent guide. Not a government site.</text></svg>`);

const mascot = await sharp("public/brand/raccoon-badge-truck.png").resize({ height: 440 }).toBuffer();
await sharp(text).composite([{ input: mascot, left: 725, top: 85 }]).png().toFile("src/app/opengraph-image.png");

