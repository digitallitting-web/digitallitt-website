"use client";
import { useRef, useState, type ReactNode } from "react";
import { demo } from "@/config/site";
import { useFrame } from "@/components/motion/motion";
import { Icon, Photo } from "@/components/interfaces/parts";

const bump = (h: number, at: number, w: number) => { const d = Math.min(Math.abs(h - at), 24 - Math.abs(h - at)); return Math.exp(-(d * d) / (2 * w * w)); };
const busy = (h: number) => 0.1 + 0.62 * bump(h, 7.8, 1) + 0.55 * bump(h, 12.6, 1.1) + 0.95 * bump(h, 18.6, 1.5) + 0.7 * bump(h, 21.6, 1);
const moments: { h: number; who: string; what: string; card: ReactNode }[] = [
  { h: 7.8, who: "On the train", what: "Feed ad", card: <><Photo name="p-hero" sm className="h-[48%] w-full" /><span className="ad-txt"><b>Fresh from the kiln</b><em>Shop now</em></span></> },
  { h: 12.6, who: "On a lunch break", what: "Search ad", card: <span className="ad-search"><i><Icon name="search" className="size-3.5" />ceramic gift</i><b>Handmade gifts, ready to wrap</b><small>{demo.domain}</small></span> },
  { h: 18.6, who: "Back on the sofa", what: "Video ad", card: <><Photo name="p-table" sm className="absolute inset-0 size-full" /><span className="ad-play"><Icon name="play" fill className="size-5" /></span></> },
  { h: 21.6, who: "Thinking it over", what: "Reminder ad", card: <><Photo name="p-vase" sm className="h-[48%] w-full" /><span className="ad-txt"><b>Still thinking about it?</b><em>Come back</em></span></> },
];
const pt = (h: number, r: number) => { const a = (h / 24) * Math.PI * 2 - Math.PI / 2; return [250 + Math.cos(a) * r, 250 + Math.sin(a) * r]; };
const time = (h: number) => `${`${Math.floor(h)}`.padStart(2, "0")}:${`${Math.floor((h % 1) * 60)}`.padStart(2, "0")}`;
/** the moment on air at this hour, or -1 in the quiet hours when nothing runs */
const which = (h: number) => moments.findIndex((m) => Math.abs(h - m.h) < 1.55);

/** One day of attention as a clock. The hand passes the busy hours and the right format is on air at each of them. */
export default function Dial() {
  const ref = useRef<HTMLDivElement>(null), hand = useRef<SVGGElement>(null), label = useRef<HTMLSpanElement>(null), bars = useRef<SVGGElement>(null), slide = useRef<HTMLInputElement>(null), hour = useRef(6), mine = useRef(0);
  const [k, setK] = useState(2);
  const show = (h: number) => {
    hour.current = h;
    hand.current!.style.transform = `rotate(${(h / 24) * 360}deg)`;
    label.current!.textContent = time(h);
    bars.current!.childNodes.forEach((n, i) => { const q = i / 4, d = Math.min(Math.abs(q - h), 24 - Math.abs(q - h)); const v = d < 1.6 ? "1" : "0.34", b = n as SVGElement; if (b.style.opacity !== v) b.style.opacity = v; });
    const i = which(h); setK((v) => (v === i ? v : i));
  };
  useFrame(ref, (t, dt) => {
    if (dt && performance.now() < mine.current) return;
    // slower while something is on air
    const h = dt ? (hour.current + dt * (3.4 - 2.5 * Math.max(...moments.map((m) => bump(hour.current, m.h, 0.7))))) % 24 : 18.6;
    show(h); slide.current!.value = `${h}`;
  }, 1);
  const m = moments[k] ?? { who: "Quiet hours", what: "Nothing runs, nothing is wasted", card: null };
  return (
    <div ref={ref} className="dial">
      <div aria-hidden className="dial-face" onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect(), a = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2);
        mine.current = performance.now() + 1800; show((((a + Math.PI / 2) / (Math.PI * 2)) * 24 + 24) % 24);
      }}>
        <svg viewBox="0 0 500 500" className="absolute inset-0 size-full overflow-visible">
          <defs><linearGradient id="dl" x1="0" y1="1" x2="0" y2="0"><stop stopColor="#ff7a4d" /><stop offset="1" stopColor="#7b4dff" /></linearGradient></defs>
          <g ref={bars} strokeWidth="6.5" strokeLinecap="round">{Array.from({ length: 96 }, (_, i) => { const h = i / 4, [x1, y1] = pt(h, 168), [x2, y2] = pt(h, 172 + busy(h) * 62); return <path key={i} d={`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`} stroke={busy(h) > 0.46 ? "#ff8a5c" : "#8b6cff"} />; })}</g>
          {[0, 6, 12, 18].map((h) => { const [x, y] = pt(h, 146); return <text key={h} x={x} y={y + 5} textAnchor="middle" fontSize="15" fontWeight="600" fill="#aca8bf">{h || 24}</text>; })}
          <g ref={hand} style={{ transformOrigin: "250px 250px" }}><path d="M250 122V10" stroke="#fff" strokeWidth="3" strokeLinecap="round" /><circle cx="250" cy="10" r="7" fill="#fff" /></g>
        </svg>
        <div className="dial-ad"><div key={k} className="dial-card" data-off={k < 0 || undefined}>{m.card}</div></div>
        <p className="dial-now"><span ref={label} className="font-display tabular-nums">18:36</span><b key={k}>{m.who}</b><em>{m.what}</em></p>
      </div>
      <label className="dial-slide"><span>Drag through the day</span><input ref={slide} type="range" min="0" max="23.9" step="0.1" defaultValue="18.6" onChange={(e) => { mine.current = performance.now() + 4000; show(+e.target.value); }} aria-label="Hour of the day" /></label>
    </div>
  );
}
