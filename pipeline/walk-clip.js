/**
 * Records the clip that phones see in chapter 2, from the real 3D scene, one exact frame at a time.
 *   NEXT_PUBLIC_JOURNEY_DEBUG=1 npm run build && npm start, then: node pipeline/walk-clip.js <frames_dir> [base_url] [first,last]
 *   ffmpeg -framerate 24 -i <frames_dir>/%03d.jpg -vf "fade=in:0:8,fade=out:182:10" -c:v libx264 -crf 26 -preset slow -pix_fmt yuv420p -movflags +faststart -an public/photos/walk.mp4
 * Needs Playwright with Chromium.
 */
const { chromium } = require("playwright");
const { mkdirSync } = require("node:fs");
const [dir, base = "http://localhost:3000", range = "0,191"] = process.argv.slice(2);
const FPS = 24, WALK = 6.5 * FPS; // six and a half seconds on foot, one and a half arriving
const mix = (a, b, k) => a + (b - a) * k;
const at = (f) => (f < WALK ? mix(1.07, 1.5, f / WALK) : mix(1.5, 1.68, (f - WALK) / (1.5 * FPS)));
/** where the 4:5 window sits across the 16:9 frame */
const centre = (t) => { const k = [[1.05, 0.7], [1.2, 0.71], [1.4, 0.7], [1.55, 0.68], [1.7, 0.66]]; let i = 0; while (i < k.length - 2 && t > k[i + 1][0]) i++; const u = Math.min(1, Math.max(0, (t - k[i][0]) / (k[i + 1][0] - k[i][0]))); return mix(k[i][1], k[i + 1][1], u * u * (3 - 2 * u)); };
(async () => {
  mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.addInitScript(() => { const real = performance.now.bind(performance); performance.now = () => window.__vt ?? real(); });
  await p.goto(`${base}/?experience=full&quality=1`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector("#journey[data-ready]", { timeout: 180000 });
  await p.addStyleTag({ content: "header,.j-copy,.j-intro,.j-nav,.j-skip,.j-scrim,nextjs-portal{display:none!important}" });
  const [a, z] = range.split(",").map(Number);
  for (let f = a; f <= z; f++) {
    const t = at(f);
    await p.evaluate(async ({ t, now }) => {
      window.__vt = now;
      const j = window.__journey; j.tick = () => {}; j.target = t; j.set(t);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))));
    }, { t, now: 100000 + (f * 1000) / FPS });
    const x = Math.round(Math.min(704, Math.max(0, centre(t) * 1280 - 288)));
    await p.screenshot({ path: `${dir}/${String(f).padStart(3, "0")}.jpg`, type: "jpeg", quality: 94, clip: { x, y: 0, width: 576, height: 720 } });
  }
  await b.close();
})();
