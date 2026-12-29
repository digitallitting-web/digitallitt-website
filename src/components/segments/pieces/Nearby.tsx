"use client";
import { useRef, type CSSProperties } from "react";
import { demo } from "@/config/site";
import { smooth, useFrame } from "@/components/motion/motion";
import { Icon, Mark, Photo } from "@/components/interfaces/parts";

/** a small invented town, the same one every time */
const blocks = (() => {
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const out: { x: number; y: number; w: number; h: number; o: number }[] = [];
  for (let r = 0; r < 11; r++) for (let c = 0; c < 15; c++) {
    const x = c * 110 + (r % 3) * 8, y = r * 92 + (c % 4) * 5;
    if ((c === 4 || c === 5) && r > 1 && r < 4) continue;
    if (rnd() < 0.42) { const k = 34 + rnd() * 24; out.push({ x, y, w: k, h: 74, o: rnd() }, { x: x + k + 8, y, w: 88 - k, h: 74, o: rnd() }); }
    else out.push({ x, y, w: 96, h: 74, o: rnd() });
  }
  return out;
})();
const others: [number, number][] = [[36, 30], [71, 24], [83, 57], [47, 73], [66, 70]];
const query = "pottery shop near me";

/** Someone searches nearby: the map wakes up, the shop's pin lands and a route is drawn to its door. */
export default function Nearby() {
  const ref = useRef<HTMLDivElement>(null), typed = useRef<HTMLSpanElement>(null), route = useRef<SVGPathElement>(null), walker = useRef<SVGCircleElement>(null);
  useFrame(ref, (t) => {
    const c = t % 12, el = ref.current!;
    typed.current!.textContent = query.slice(0, Math.round(smooth(c, 0.2, 1.7) * query.length));
    const step = c < 1.9 ? 0 : c < 2.9 ? 1 : c < 4.2 ? 2 : c < 5.4 ? 3 : c < 11.4 ? 4 : 0;
    if (el.dataset.step !== `${step}`) el.dataset.step = `${step}`;
    const p = route.current!, k = smooth(c, 4.1, 7.6) * (c > 11.4 ? 0 : 1), len = p.getTotalLength();
    p.style.strokeDasharray = `${len * k} ${len}`;
    const q = p.getPointAtLength(len * k);
    walker.current!.setAttribute("cx", `${q.x}`); walker.current!.setAttribute("cy", `${q.y}`);
  }, 10);
  return (
    <div ref={ref} aria-hidden className="near" data-step="4">
      <div className="near-plane">
        <svg viewBox="0 0 1640 1010" className="absolute inset-0 size-full">
          <g className="near-blocks">{blocks.map((b, i) => <rect key={i} x={b.x.toFixed(1)} y={b.y.toFixed(1)} width={b.w.toFixed(1)} height={b.h} rx="7" fillOpacity={(0.5 + b.o * 0.5).toFixed(2)} />)}</g>
          <rect x="446" y="190" width="204" height="166" rx="16" fill="#1c4a3d" />
          <path d="M-20 700C240 620 380 800 700 740s520-190 960-90" fill="none" stroke="#24509c" strokeWidth="44" strokeLinecap="round" />
          <circle className="near-ring" cx="902" cy="452" r="330" /><circle className="near-ring two" cx="902" cy="452" r="190" />
          <path ref={route} d="M486 822L500 646 660 622 668 545 880 528 892 462" fill="none" stroke="#fff" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" />
          <circle cx="486" cy="822" r="15" fill="#7db2ff" stroke="#fff" strokeWidth="5" /><circle ref={walker} r="13" fill="#fff" stroke="#7b4dff" strokeWidth="7" />
        </svg>
        {others.map(([x, y], i) => <span key={i} className="near-pin small" style={{ left: `${x}%`, top: `${y}%`, "--i": i } as CSSProperties}><i /></span>)}
        <span className="near-pin mine" style={{ left: "55%", top: "45%" }}><i><Mark className="size-[46%] text-white" /></i></span>
      </div>
      <div className="near-ui">
        <p className="near-search"><Icon name="search" className="size-5 text-violet" strokeWidth={2.2} /><span ref={typed}>{query}</span><i className="caret" /></p>
        <div className="near-card">
          <Photo name="p-shelf" sm className="h-24 w-full" />
          <div className="p-4"><p className="font-display text-[1.3rem] leading-tight">{demo.name}</p><p className="mt-1 text-[.86rem] text-[#5d5a69]">Homeware shop, {demo.street}</p><p className="mt-0.5 text-[.86rem] font-semibold text-[#137a4a]">Open now, 6 minutes on foot</p>
            <p className="mt-3 flex gap-2 text-[.82rem] font-bold"><span className="rounded-full bg-[#5b34e0] px-3.5 py-1.5 text-white">Directions</span><span className="rounded-full bg-[#ece7ff] px-3.5 py-1.5 text-[#4a2bd0]">Call</span></p></div>
        </div>
      </div>
    </div>
  );
}
