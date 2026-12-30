import { clamp, mix } from "@/components/motion/motion";

/**
 * The banner film: one dot, your business, in a single take. At the end of every scene the dot grows until it fills the
 * banner and becomes the background of the next one. Positions are in a square of 1000 x 1000 that `banner.css` places.
 */
export type Act = { id: string; name: string; bg: string; ink: string };
export const acts: Act[] = [
  { id: "brand", name: "Brand", bg: "#ee5a2c", ink: "#1d0b05" },
  { id: "site", name: "Website", bg: "#f5efe3", ink: "#17102c" },
  { id: "search", name: "Search", bg: "#5b34e0", ink: "#ffffff" },
  { id: "map", name: "Maps", bg: "#bdebd6", ink: "#0c2a20" },
  { id: "social", name: "Social", bg: "#2b5ce0", ink: "#ffffff" },
  { id: "chat", name: "Enquiries", bg: "#ffb6c6", ink: "#2b0a17" },
  { id: "growth", name: "Growth", bg: "#0b0918", ink: "#f3f0ff" },
];
/** seconds for one scene, for the dot to fill the banner at its end, and for the whole film */
export const LENGTH = 3.9, SWELL = 0.78, TOTAL = LENGTH * acts.length;
/** the film opens on the last scene, with your business already at the centre of its universe */
export const OPENING = TOTAL - 2.7;

type Dot = [x: number, y: number, r: number];
export type Pen = (name: string) => SVGElement;
const at = (s: number, a: number, b: number) => clamp((s - a) / (b - a));
const out = (x: number) => 1 - (1 - x) ** 3;
const io = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const back = (x: number) => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
const fall = (x: number) => { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375; return n * (x -= 2.625 / d) * x + 0.984375; };
const wave = Math.sin;

/** a path measured once */
const lengths = new WeakMap<SVGElement, number>();
const len = (p: SVGElement) => { let l = lengths.get(p); if (!l) lengths.set(p, (l = (p as SVGPathElement).getTotalLength())); return l; };

export function paint(id: string, s: number, pen: Pen): Dot {
  const put = (n: string, x: number, y: number, k = 1, r = 0, o = 1) => { const e = pen(n); e.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(2)}) scale(${Math.max(0, k).toFixed(4)})`); e.style.opacity = o.toFixed(3); };
  const draw = (n: string, k: number) => { const e = pen(n), l = len(e); e.style.strokeDasharray = `${l}`; e.style.strokeDashoffset = `${(l * (1 - k)).toFixed(1)}`; };
  /** small things that lie on the dot leave just before it grows */
  const leave = 1 - at(s, LENGTH - SWELL - 0.12, LENGTH - SWELL + 0.06);

  if (id === "brand") {
    const bag = back(at(s, 1.25, 1.95)), k = mix(1, 0.6, io(at(s, 1.2, 1.9))), sway = wave(s * 2.3) * 1.3 * bag, bagY = mix(1900, 600, bag);
    const cy = mix(500, 560, io(at(s, 1.2, 1.9)));
    put("brand.bag", 500, bagY, 1, sway); put("brand.clip", 500, bagY, 1, sway);
    const swing = (1 - out(at(s, 0, 0.7))) * -70 + wave(at(s, 0.75, 1.5) * 9) * (1 - at(s, 0.75, 1.5)) * 9;
    put("brand.bowl", 500, cy, k * back(at(s, 0, 0.55)), swing); put("brand.bowl2", 500, cy, k, 0);
    put("brand.name", 500, bagY + 215, 1, sway, at(s, 1.9, 2.2));
    put("brand.card", mix(20, 84, out(at(s, 1.7, 2.35))), mix(1700, 850, out(at(s, 1.7, 2.35))), 1, mix(-40, -11, out(at(s, 1.7, 2.35))) + wave(s * 1.7) * 0.8);
    for (let i = 0; i < 4; i++) put(`brand.chip${i}`, 868, 330 + i * 92, back(at(s, 2.05 + i * 0.09, 2.4 + i * 0.09)));
    return [500, mix(-420, cy - 130 * k, fall(at(s, 0.28, 1.12))), 118 * k];
  }
  if (id === "site") {
    const up = back(at(s, 0, 0.75)), y = mix(1400, 500, up), press = at(s, 2.55, 2.68) - at(s, 2.68, 2.86);
    put("site.win", 500, y, 1, (1 - up) * 7);
    pen("site.photo").setAttribute("transform", `translate(${mix(60, 0, out(at(s, 0.2, 2.4))).toFixed(1)} 0) scale(${mix(1.14, 1, out(at(s, 0.2, 2.4))).toFixed(4)})`);
    pen("site.head").style.opacity = `${at(s, 0.7, 1)}`; pen("site.head").setAttribute("transform", `translate(0 ${mix(40, 0, out(at(s, 0.7, 1.2))).toFixed(1)})`);
    for (let i = 0; i < 3; i++) put(`site.item${i}`, -286 + i * 286, 228, back(at(s, 0.75 + i * 0.12, 1.2 + i * 0.12)));
    const go = io(at(s, 0.9, 1.6)), wide = out(at(s, 1.6, 1.95)), bx = mix(1250, 392, go), by = mix(-80, y + 28, go) - wave(go * Math.PI) * 130, r = mix(46, 36, go) * (1 - press * 0.12);
    put("site.pill", bx, by, 1 - press * 0.05, 0, at(s, 1.55, 1.62)); pen("site.pillbg").setAttribute("x", `${(-36 - 220 * wide).toFixed(1)}`); pen("site.pillbg").setAttribute("width", `${(72 + 220 * wide).toFixed(1)}`); pen("site.pilltext").style.opacity = `${at(s, 1.85, 2.05)}`;
    put("site.arrow", bx, by, 1, 0, at(s, 1.75, 1.95) * leave);
    const c = io(at(s, 1.75, 2.45)); put("site.cursor", mix(960, 372, c), mix(1080, by + 12, c), 1 - press * 0.16, 0, at(s, 1.75, 1.85) * leave);
    const rp = at(s, 2.62, 3.15); put("site.ring", bx - 110, by, 1 + rp * 1.1, 0, rp ? (1 - rp) * 0.8 : 0);
    return [bx, by, r];
  }
  if (id === "search") {
    put("search.bar", 500, mix(-300, 170, back(at(s, 0, 0.6))));
    const text = "handmade vases near me", n = Math.round(at(s, 0.45, 1.35) * text.length), t = pen("search.text"); if (t.textContent !== text.slice(0, n)) t.textContent = text.slice(0, n);
    const found = at(s, 2, 2.3);
    for (let i = 0; i < 5; i++) put(`search.row${i}`, 500, 350 + i * 142 + (1 - out(at(s, 1 + i * 0.07, 1.5 + i * 0.07))) * 260 + (i > 2 ? found * 34 : i < 2 ? -found * 14 : 0), 1, 0, at(s, 1 + i * 0.07, 1.3 + i * 0.07) * (i === 2 ? 1 - found : 1));
    put("search.hit", 500, 634, 0.92 + 0.08 * back(found), 0, found);
    // the glass reads its way down and stops on your business
    const g = at(s, 1.15, 2.05), e = io(g), lx = mix(1300, 148, e) + wave(g * Math.PI * 2.2) * 190 * (1 - g), ly = mix(180, 634, e);
    const zoom = 1 + 0.35 * out(at(s, 2.3, 2.9)); put("search.glass", lx, ly, zoom, wave(s * 3) * 3 * (1 - g), at(s, 1.1, 1.25));
    put("search.mark", 148, 634, back(at(s, 2.15, 2.5)), 0, leave);
    return [148, 634, 62 * back(at(s, 2.05, 2.4))];
  }
  if (id === "map") {
    const d = back(at(s, 0.55, 1.1)), y = mix(-600, 0, d), beat = 1 + wave(s * 5) * 0.012;
    put("map.city", 500, 520, mix(1.32, 1.04, out(at(s, 0, 2.6))), mix(-26, -17, out(at(s, 0, 2.6))));
    put("map.tail", 570, 400 + y, d ? 1 : 0); put("map.mark", 570, 400 + y, beat, 0, d ? leave : 0);
    for (let i = 0; i < 3; i++) { const k = at((s - 1 + 3 - i * 0.55) % 1.65, 0, 1.65); put(`map.wave${i}`, 570, 612, s > 1 + i * 0.55 ? 0.3 + k * 1.5 : 0, 0, (1 - k) * 0.55); }
    const way = io(at(s, 1.15, 2.35)); draw("map.way", way);
    const p = (pen("map.way") as SVGPathElement).getPointAtLength(len(pen("map.way")) * way); put("map.me", p.x, p.y, back(at(s, 0.8, 1.15)));
    put("map.card", 772, 208, back(at(s, 1.9, 2.35)), wave(s * 2) * 0.8);
    return [570, 400 + y, d ? 104 * beat : 0];
  }
  if (id === "social") {
    const up = back(at(s, 0, 0.7)); put("social.phone", 460, mix(1700, 500, up), 1, mix(16, 5, up) + wave(s * 1.6) * 0.6);
    const roll = io(at(s, 0.75, 1.15)) + io(at(s, 1.35, 1.75)); pen("social.roll").setAttribute("transform", `translate(0 ${(-roll * 640).toFixed(1)})`);
    const h = back(at(s, 1.85, 2.2)), beat = 1 + Math.max(0, wave((s - 2.2) * 7)) * 0.07 * at(s, 2.2, 2.4);
    put("social.heart", 716, 660, h * beat, -8);
    for (let i = 0; i < 14; i++) { const k = at(s, 2 + (i % 5) * 0.05, 3.1 + (i % 4) * 0.12), a = i * 2.4, q = 150 + (i % 4) * 95; put(`social.bit${i}`, 716 + Math.cos(a) * q * out(k), 660 + Math.sin(a) * q * out(k) - k * k * 190, (k ? 0.34 : 0) * (1 - k * 0.5) * (0.7 + (i % 3) * 0.35), a * 40 * k, k ? 1 - k ** 3 : 0); }
    put("social.say0", 168, 236, back(at(s, 2.25, 2.6)), -3); put("social.say1", 820, 330, back(at(s, 2.5, 2.85)), 3);
    return [716, 652, 70 * h * beat];
  }
  if (id === "chat") {
    put("chat.ask", 60, 150, back(at(s, 0.15, 0.6))); const typing = back(at(s, 0.85, 1.15)) * (1 - at(s, 1.75, 1.85));
    put("chat.wait", 940, 420, typing); for (let i = 0; i < 2; i++) put(`chat.dot${i}`, 748 + i * 128, 420 - Math.max(0, wave(s * 9 - i * 1.7)) * 20, typing);
    put("chat.reply", 940, 400, back(at(s, 1.75, 2.15))); put("chat.day", 440, 700, back(at(s, 2.1, 2.55)), -2.5);
    const go = io(at(s, 1.85, 2.4)), hop = 420 - Math.max(0, wave(s * 9 - 0.85)) * 20; put("chat.tick", 700, 700, back(at(s, 2.4, 2.7)), 0, leave);
    return [mix(812, 700, go), mix(hop, 700, go) + wave(go * Math.PI) * 90, mix(24 * typing + (s > 1.7 ? 24 * at(s, 1.7, 1.8) : 0), 78, go)];
  }
  // growth: the dot climbs its own line and becomes the centre of its universe
  const ride = io(at(s, 0.1, 1.45)), path = pen("growth.line") as SVGPathElement, p = path.getPointAtLength(len(path) * ride), big = back(at(s, 1.4, 1.85));
  draw("growth.line", ride); pen("growth.line").style.opacity = `${1 - at(s, 1.7, 2.4) * 0.72}`;
  for (let i = 0; i < 3; i++) {
    const o = back(at(s, 1.4 + i * 0.12, 2 + i * 0.12)), rx = 235 + i * 125, ry = rx * 0.6; put(`growth.orbit${i}`, 560, 480, o, -20, 1);
    for (let j = 0; j < 2; j++) { const a = s * (0.62 - i * 0.14) + i * 2.1 + j * Math.PI * 0.9; put(`growth.planet${i * 2 + j}`, Math.cos(a) * rx, Math.sin(a) * ry, 1); }
  }
  put("growth.name", 560, 480, 1, 0, at(s, 1.8, 2.1) * leave);
  return [p.x, p.y, mix(30, 118, big) * (1 + wave(s * 3) * 0.02)];
}
