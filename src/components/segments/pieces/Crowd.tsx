"use client";
import { useEffect, useRef } from "react";
import { clamp, mix, smooth, useFrame } from "@/components/motion/motion";

const N = 560;
function makeDots() {
  let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: N }, (_, i) => {
    const a = (i / N) * Math.PI * 2, k = i % 3 ? Math.sqrt(r()) : 0.97 + r() * 0.05;
    return { x: r(), y: r(), vx: r() * 2 - 1, vy: r() * 2 - 1, p: r() * 6.3, hx: 16 * Math.sin(a) ** 3 * k, hy: -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * k, late: r(), z: 0.6 + r() * 0.9, c: i % 7 === 0 ? "#ff7a4d" : i % 3 === 0 ? "#7db2ff" : "#ab92ff", ox: 0, oy: 0 };
  });
}
type Dot = ReturnType<typeof makeDots>[number];

/** Hundreds of separate viewers drift about, gather around the brand and become one heart. The pointer pushes through them. */
export default function Crowd() {
  const ref = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), hand = useRef({ x: -9999, y: 0 }), box = useRef({ w: 0, h: 0, cx: 0, cy: 0, s: 1, d: 1 });
  const views = useRef<HTMLElement>(null), fans = useRef<HTMLElement>(null);
  const dots = useRef<Dot[]>([]);
  useEffect(() => {
    const el = ref.current!, c = cv.current!;
    const fit = () => {
      const w = el.clientWidth, h = el.clientHeight, d = Math.min(2, devicePixelRatio), wide = w > 900;
      c.width = w * d; c.height = h * d;
      box.current = { w, h, d, cx: wide ? w * 0.69 : w / 2, cy: h * (wide ? 0.52 : 0.47), s: Math.min(h / (wide ? 40 : 36), w / (wide ? 74 : 37)) };
    };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    const sec = el.closest("section")!, move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); hand.current = e.pointerType === "mouse" ? { x: e.clientX - r.left, y: e.clientY - r.top } : { x: -9999, y: 0 }; }, out = () => { hand.current.x = -9999; };
    sec.addEventListener("pointermove", move); sec.addEventListener("pointerleave", out);
    return () => { ro.disconnect(); sec.removeEventListener("pointermove", move); sec.removeEventListener("pointerleave", out); };
  }, []);
  useFrame(ref, (t, dt) => {
    const g = cv.current!.getContext("2d")!, b = box.current, c = t % 14, m = hand.current;
    if (!dots.current.length) dots.current = makeDots();
    const join = (late: number) => smooth(c, 1.4 + late * 1.8, 3.6 + late * 1.8) * (1 - smooth(c, 12.2 + late * 0.7, 13.2 + late * 0.7));
    const beat = 1 + 0.045 * Math.max(0, Math.sin(t * 4.2)) ** 6 * smooth(c, 5, 6);
    g.setTransform(b.d, 0, 0, b.d, 0, 0); g.clearRect(0, 0, b.w, b.h);
    let px = 0, py = 0, pk = 0;
    for (let i = 0; i < N; i++) {
      const o = dots.current[i], k = join(o.late);
      const fx = ((((o.x + (o.vx * t) / 60) % 1) + 1) % 1) * b.w, fy = ((((o.y + (o.vy * t) / 70) % 1) + 1) % 1) * b.h;
      const wob = Math.sin(t * 1.3 + o.p) * 2.2;
      let x = mix(fx, b.cx + o.hx * b.s * beat + wob, k), y = mix(fy, b.cy + o.hy * b.s * beat + Math.cos(t + o.p) * 2.2, k);
      const dx = x - m.x, dy = y - m.y, q = Math.hypot(dx, dy), f = q < 110 ? (1 - q / 110) * 46 : 0, e = dt ? clamp(dt * 9) : 1;
      o.ox = mix(o.ox, q ? (dx / q) * f : 0, e); o.oy = mix(o.oy, q ? (dy / q) * f : 0, e);
      x += o.ox; y += o.oy;
      if (i % 3 === 0) { if (pk > 0.6 && k > 0.6 && Math.hypot(x - px, y - py) < b.s * 5) { g.globalAlpha = 0.3 * k; g.strokeStyle = "#ab92ff"; g.lineWidth = 1; g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke(); } px = x; py = y; pk = k; }
      g.globalAlpha = mix(0.34, 0.95, k); g.fillStyle = k > 0.4 ? o.c : "#8c88a3";
      g.beginPath(); g.arc(x, y, o.z * mix(1.7, 2.5, k), 0, 6.3); g.fill();
    }
    g.globalAlpha = 1;
    const v = smooth(c, 1.6, 6.4) * (1 - smooth(c, 13, 14));
    views.current!.textContent = Math.round(mix(1240, 48600, v)).toLocaleString("en-US");
    fans.current!.textContent = Math.round(mix(38, 3914, v)).toLocaleString("en-US");
    ref.current!.toggleAttribute("data-joined", c > 4.4 && c < 12.4);
  }, 8);
  return (
    <div ref={ref} aria-hidden className="crowd">
      <canvas ref={cv} className="absolute inset-0 size-full" />
      <div className="crowd-talk">{["Where is this shop?", "When is the next workshop?", "Do you post abroad?", "See you on Saturday"].map((x, i) => <span key={x} data-i={i}>{x}</span>)}</div>
      <p className="crowd-sum"><span><b ref={views}>48,600</b> views</span><span><b ref={fans}>3,914</b> followers</span></p>
    </div>
  );
}
