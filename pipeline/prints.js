// photographs every <section> of prints.html into <out>/<id>.png  (printed matter and screens used inside the renders)
// usage: node pipeline/prints.js <out_dir>
const { chromium } = require("playwright");
const path = require("path");
(async () => {
  const out = process.argv[2], b = await chromium.launch(), p = await b.newPage({ viewport: { width: 2000, height: 1400 } });
  await p.goto("file://" + path.join(__dirname, "prints.html"));
  await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode().catch(() => {}))]));
  for (const s of await p.$$("section")) await s.screenshot({ path: path.join(out, (await s.getAttribute("id")) + ".png") });
  await p.setViewportSize({ width: 2048, height: 2048 });
  await p.goto("file://" + path.join(__dirname, "brand-atlas.html"));
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(out, "brand.png") });
  await b.close();
})();
