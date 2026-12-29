"use client";
import { useEffect, useRef, useState } from "react";
import { clamp, mix, motionOn, useFrame, useMotion } from "@/components/motion/motion";
import { Icon } from "@/components/interfaces/parts";

/** where visitors slip away, as a share of the funnel's height, and what we do about it */
const leaks = [{ y: 0.24, side: -1, what: "Slow page", fix: "Loads at once" }, { y: 0.48, side: 1, what: "Long form", fix: "Two fields" }, { y: 0.7, side: -1, what: "No reminder", fix: "One reminder" }];
const radius = (w: number, h: number) => Math.min(w * 0.36, h * 0.42);
const ball0 = (h: number) => Math.max(5, h * 0.0145);
/** half the funnel's width at a share `f` of its height */
const half = (f: number, w: number, h: number) => mix(radius(w, h), ball0(h) * 2.4, clamp(f) ** 0.8);
type Ball = { u: number; y: number; v: number; out: number; ox: number; oy: number; vx: number; c: string };

/** Visitors fall through a funnel. With the holes open most of them are lost; once they are closed the jar fills. */
export default function Funnel() {
  const ref = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), on = useMotion();
  const [fixed, setFixed] = useState(() => !motionOn()), [mine, setMine] = useState(false);
  const st = useRef({ w: 0, h: 0, d: 1, balls: [] as Ball[], next: 0, jar: [] as string[], seed: 5 }), fx = useRef(fixed);
  useEffect(() => { fx.current = fixed; st.current.jar = []; if (!motionOn()) st.current.balls = []; }, [fixed]);
  useEffect(() => {
    if (mine || !on) return;
    const t = setInterval(() => { if (ref.current!.closest("section")!.hasAttribute("data-on")) setFixed((v) => !v); }, 7000);
    return () => clearInterval(t);
  }, [mine, on]);
  useEffect(() => {
    const el = ref.current!.querySelector<HTMLElement>(".funnel-room")!, c = cv.current!;
    const fit = () => { const d = Math.min(2, devicePixelRatio); Object.assign(st.current, { w: el.clientWidth, h: el.clientHeight, d }); c.width = el.clientWidth * d; c.height = el.clientHeight * d; el.querySelectorAll<HTMLElement>(".funnel-tag").forEach((t, i) => { const w = el.clientWidth, gap = Math.max(0, w / 2 - half(leaks[i].y, w, el.clientHeight) - t.offsetWidth - 12); t.style[leaks[i].side < 0 ? "left" : "right"] = `${gap}px`; }); };
    fit(); const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useFrame(ref, (_, dt0) => {
    const s = st.current, g = cv.current!.getContext("2d")!, { w, h } = s, cx = w / 2, top = h * 0.07, neck = h * 0.66, r = ball0(h);
    const rnd = () => (s.seed = (s.seed * 16807) % 2147483647) / 2147483647, at = (y: number) => half((y - top) / (neck - top), w, h);
    const step = (dt: number) => {
      s.next -= dt;
      if (s.next < 0) { s.next = 0.075; s.balls.push({ u: rnd() * 1.7 - 0.85, y: top - r * 3 - rnd() * 20, v: h * 0.1, out: 0, ox: 0, oy: 0, vx: 0, c: ["#5b34e0", "#5b34e0", "#ee5a2c", "#1b1140"][Math.floor(rnd() * 4)] }); }
      s.balls = s.balls.filter((b) => {
        if (b.out) { b.vx *= 0.995; b.v += h * 1.1 * dt; b.ox += b.vx * dt; b.oy += b.v * dt; return b.oy < h + 30; }
        const was = b.y; b.v = Math.min(h * 0.5, b.v + h * 0.24 * dt); b.y += b.v * dt;
        const f = (y: number) => (y - top) / (neck - top);
        for (const l of leaks) if (f(was) < l.y && f(b.y) >= l.y && rnd() < (fx.current ? 0.05 : 0.6)) { b.out = l.side; b.ox = cx + l.side * at(b.y); b.oy = b.y; b.vx = l.side * h * (0.1 + rnd() * 0.12); b.v = 0; }
        if (b.y > h * 0.9) { if (s.jar.length > 52) s.jar = []; s.jar.push(b.c); return false; }
        return true;
      });
    };
    if (dt0) step(dt0); else if (!s.balls.length) { for (let i = 0; i < 420; i++) step(1 / 60); }
    g.setTransform(s.d, 0, 0, s.d, 0, 0); g.clearRect(0, 0, w, h);
    const ball = (x: number, y: number, c: string, a = 1) => { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); g.fillStyle = "#fff"; g.globalAlpha = 0.5 * a; g.beginPath(); g.arc(x - r * 0.32, y - r * 0.36, r * 0.26, 0, 6.3); g.fill(); g.globalAlpha = 1; };
    for (const b of s.balls) if (b.out) ball(b.ox, b.oy, "#8d84ad", clamp(1.3 - (b.oy - b.y) / (h * 0.5))); else ball(cx + b.u * (at(b.y) - r), b.y, b.c);
    // glass
    g.lineWidth = Math.max(3, h * 0.007); g.strokeStyle = "#1b1140"; g.lineCap = "round"; g.lineJoin = "round";
    for (const side of [-1, 1]) {
      g.beginPath();
      let pen = false;
      for (let i = 0; i <= 90; i++) {
        const f = i / 90, y = mix(top, neck, f), hole = !fx.current && leaks.some((l) => l.side === side && Math.abs(l.y - f) < 0.045);
        if (hole) { pen = false; continue; }
        const x = cx + side * at(y); if (pen) g.lineTo(x, y); else g.moveTo(x, y); pen = true;
      }
      g.lineTo(cx + side * r * 2.4, h * 0.735); g.stroke();
    }
    // the jar
    const jw = Math.min(w * 0.2, h * 0.17), jt = h * 0.77, jb = h * 0.975, per = Math.floor((jw * 2 - r) / (r * 2.06));
    s.jar.forEach((c, i) => { const row = Math.floor(i / per), col = i % per; ball(cx - jw + r * 1.5 + col * r * 2.06 + (row % 2 ? r * 0.7 : 0), jb - r * 1.35 - row * r * 1.86, c); });
    g.beginPath(); g.moveTo(cx - jw, jt); g.lineTo(cx - jw, jb - 14); g.quadraticCurveTo(cx - jw, jb, cx - jw + 14, jb); g.lineTo(cx + jw - 14, jb); g.quadraticCurveTo(cx + jw, jb, cx + jw, jb - 14); g.lineTo(cx + jw, jt); g.stroke();
  }, fixed ? 2 : 1);
  return (
    <div ref={ref} className="funnel" data-fixed={fixed || undefined}>
      <div aria-hidden className="funnel-room">
        <canvas ref={cv} className="absolute inset-0 size-full" />
        {leaks.map((l) => <p key={l.what} className="funnel-tag" data-side={l.side < 0 ? "l" : "r"} style={{ top: `${7 + l.y * 59}%` }}><Icon name={fixed ? "check" : "bolt"} className="size-4" strokeWidth={2.6} />{fixed ? l.fix : l.what}</p>)}
      </div>
      <div className="funnel-side">
        <p aria-live="polite" className="funnel-num"><b className="font-display">{fixed ? 5 : 2}</b><span>of 100 visitors<br />get in touch</span></p>
        <div role="group" aria-label="Show the funnel" className="funnel-pick">{["Before", "After"].map((x, i) => <button key={x} type="button" aria-pressed={fixed === !!i} onClick={() => { setMine(true); setFixed(!!i); }}>{x}</button>)}</div>
      </div>
    </div>
  );
}
