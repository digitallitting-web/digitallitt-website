"use client";
import { useRef } from "react";
import { clamp, mix, smooth, useFrame } from "@/components/motion/motion";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** thousands of dollars and enquiries per month, invented */
const spend = [8, 8, 9, 9, 10, 10, 10, 11, 11, 12, 13, 13], revenue = [17, 18, 21, 24, 27, 32, 36, 41, 47, 57, 68, 78], leads = [62, 70, 88, 97, 112, 130, 146, 168, 190, 222, 262, 293];
const X = (i: number) => (i / 11) * 1000, Y = (v: number) => 380 - v * 4.3;
const curve = (d: number[]) => d.map((v, i) => { if (!i) return `M0 ${Y(v)}`; const x0 = X(i - 1), x1 = X(i), m = (x0 + x1) / 2; return `C${m} ${Y(d[i - 1])} ${m} ${Y(v)} ${x1} ${Y(v)}`; }).join("");
const top = curve(revenue), low = curve(spend);
const at = (d: number[], k: number) => { const i = Math.min(10, Math.floor(k)), f = smooth(k - i); return mix(d[i], d[i + 1], f); };

/** The year as a landscape across the whole screen. A line of light walks through it, and the visitor can take it. */
export default function Landscape() {
  const ref = useRef<HTMLDivElement>(null), slide = useRef<HTMLInputElement>(null), out = useRef<HTMLDivElement>(null), mine = useRef(0);
  const show = (k: number) => {
    const el = ref.current!, r = at(revenue, k), s = at(spend, k), i = Math.round(k);
    el.querySelector<SVGRectElement>(".land-clip")!.style.transform = `scaleX(${(k / 11).toFixed(4)})`;
    const line = el.querySelector<HTMLElement>(".land-line")!;
    line.style.transform = `translateX(${((k / 11) * 100).toFixed(3)}cqw)`;
    (line.children[0] as HTMLElement).style.top = `${(Y(r) / 4).toFixed(2)}%`; (line.children[1] as HTMLElement).style.top = `${(Y(s) / 4).toFixed(2)}%`;
    const set = (n: string, v: string) => { out.current!.querySelector(n)!.textContent = v; };
    set(".v-m", months[i]); set(".v-r", `$${r.toFixed(0)}K`); set(".v-s", `$${s.toFixed(1)}K`); set(".v-l", `${Math.round(at(leads, k))}`); set(".v-x", `${(r / s).toFixed(1)}x`);
  };
  useFrame(ref, (t, dt) => {
    if (dt && performance.now() < mine.current) return;
    const c = t % 13, k = 11 * smooth(c, 0.3, 8) * (1 - smooth(c, 12, 13));
    show(k); slide.current!.value = `${k}`;
  }, 9);
  return (
    <div ref={ref} className="land" onPointerMove={(e) => { if (e.pointerType !== "mouse") return; const r = ref.current!.getBoundingClientRect(); mine.current = performance.now() + 1800; const k = clamp((e.clientX - r.left) / r.width) * 11; show(k); slide.current!.value = `${k}`; }}>
      <svg aria-hidden viewBox="0 0 1000 400" preserveAspectRatio="none" className="land-svg">
        <defs><linearGradient id="lr" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#59e0b0" stopOpacity=".55" /><stop offset="1" stopColor="#59e0b0" stopOpacity=".04" /></linearGradient><clipPath id="lc"><rect className="land-clip" x="0" y="-20" width="1000" height="440" /></clipPath></defs>
        {months.map((m, i) => <path key={m} d={`M${X(i)} 0V400`} stroke="#fff" strokeOpacity=".07" vectorEffect="non-scaling-stroke" />)}
        <g opacity=".25" fill="none" stroke="#59e0b0" strokeWidth="1.5"><path d={top} vectorEffect="non-scaling-stroke" /></g>
        <g clipPath="url(#lc)"><path d={`${top}V400H0Z`} fill="url(#lr)" /><path d={`${low}V400H0Z`} fill="#f4c44e" fillOpacity=".22" /><path d={top} fill="none" stroke="#59e0b0" strokeWidth="3.5" vectorEffect="non-scaling-stroke" /><path d={low} fill="none" stroke="#f4c44e" strokeWidth="3" vectorEffect="non-scaling-stroke" /></g>
      </svg>
      <span aria-hidden className="land-line"><i className="r" /><i className="s" /></span>
      <div ref={out} aria-hidden className="land-read"><p className="font-display v-m">Dec</p><dl><div><dt><i style={{ background: "#59e0b0" }} />Revenue</dt><dd className="v-r">$78K</dd></div><div><dt><i style={{ background: "#f4c44e" }} />Spend</dt><dd className="v-s">$13.0K</dd></div><div><dt>Enquiries</dt><dd className="v-l">293</dd></div><div><dt>Return</dt><dd className="v-x">6.0x</dd></div></dl></div>
      <label className="land-slide"><span className="sr-only">Month of the example year</span><input ref={slide} type="range" min="0" max="11" step="0.05" defaultValue="11" onChange={(e) => { mine.current = performance.now() + 5000; show(+e.target.value); }} aria-label="Month of the example year" /></label>
    </div>
  );
}
