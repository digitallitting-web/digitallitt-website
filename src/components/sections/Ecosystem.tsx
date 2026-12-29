"use client";
import Link from "next/link";
import { useId, useRef, useState } from "react";
import { ecosystem, serviceBySlug } from "@/content/services";
import { track } from "@/lib/analytics";
import { Arrow } from "@/components/ui/Arrow";

const N = ecosystem.length;
/** positions on an ellipse, in percent of the map; first node at the top */
const nodes = ecosystem.map((_, i) => {
  const a = -Math.PI / 2 + (i / N) * Math.PI * 2;
  return { x: 50 + Math.cos(a) * 38, y: 50 + Math.sin(a) * 41 };
});
/** the drawing uses the same 1.35:1 shape as its box, so nothing is stretched */
const R = 1.35;
const spoke = (i: number) => {
  const { x, y } = nodes[i], mx = (50 + x) / 2 + (y - 50) * 0.16, my = (50 + y) / 2 - (x - 50) * 0.12;
  return `M${50 * R} 50Q${(mx * R).toFixed(2)} ${my.toFixed(2)} ${(x * R).toFixed(2)} ${y.toFixed(2)}`;
};
const arc = (i: number) => {
  const a = nodes[i], b = nodes[(i + 1) % N], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  return `M${(a.x * R).toFixed(2)} ${a.y.toFixed(2)}Q${((50 + (mx - 50) * 1.12) * R).toFixed(2)} ${(50 + (my - 50) * 1.12).toFixed(2)} ${(b.x * R).toFixed(2)} ${b.y.toFixed(2)}`;
};

function Detail({ i }: { i: number }) {
  const e = ecosystem[i];
  return (
    <>
      <p className="lede mt-3 !text-soft/90">{e.text}</p>
      <ul className="mt-6 divide-y divide-soft/12 border-y border-soft/12">
        {e.slugs.map((s) => (
          <li key={s}>
            <Link href={`/services/${s}`} className="group flex min-h-14 items-center justify-between gap-4 py-3 text-[1.1rem] font-bold">
              {serviceBySlug(s)!.name}<Arrow className="size-5 shrink-0 text-violet-lit transition-transform duration-300 group-hover:translate-x-1.5" />
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-5 flex items-center gap-3 text-mute"><span className="lit-line w-8 shrink-0" aria-hidden />{e.feeds}</p>
    </>
  );
}

export function Ecosystem() {
  const [at, setAt] = useState(0);
  const panel = useId();
  const map = useRef<HTMLDivElement>(null);
  const pick = (i: number, focus = false) => {
    setAt(i);
    track("ecosystem_select", { category: ecosystem[i].name });
    if (focus) map.current?.querySelectorAll<HTMLButtonElement>("[role=tab]")[i].focus();
  };
  return (
    <section id="ecosystem" aria-labelledby="ecosystem-title" className="relative scroll-mt-[calc(-1*var(--header)-1rem)] overflow-x-clip bg-obsidian py-24 lg:py-32">
      <div className="wrap">
        <div className="grid gap-x-12 gap-y-5 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <h2 id="ecosystem-title" className="t-1">Our Digital Ecosystem</h2>
          <p className="lede max-w-[44ch]">Nine disciplines, one team. Each one passes something useful to the next, which is why they work better together. Choose any part to see what it does.</p>
        </div>

        {/* wide screens: the map */}
        <div className="mt-14 hidden gap-14 lg:grid lg:grid-cols-[1.65fr_1fr] lg:items-center">
          <div ref={map} role="tablist" aria-label="Parts of the ecosystem" className="relative aspect-[1.35]"
            onKeyDown={(e) => {
              const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
              if (d) { e.preventDefault(); pick((at + d + N) % N, true); }
            }}>
            <svg viewBox="0 0 135 100" className="absolute inset-0 size-full overflow-visible" fill="none" aria-hidden>
              <defs><linearGradient id="eco" gradientUnits="userSpaceOnUse" x1="20" y1="10" x2="115" y2="90"><stop stopColor="#8f63ff" /><stop offset="1" stopColor="#3f8cff" /></linearGradient></defs>
              {nodes.map((_, i) => <path key={i} d={arc(i)} stroke="#eceaf3" strokeOpacity=".2" strokeWidth=".16" />)}
              {nodes.map((_, i) => <path key={i} d={spoke(i)} stroke="#eceaf3" strokeOpacity=".13" strokeWidth=".16" />)}
              <g key={at} stroke="url(#eco)" strokeWidth=".42" className="eco-lit">
                <path d={spoke(at)} pathLength="1" /><path d={arc(at)} pathLength="1" className="eco-next" />
              </g>
            </svg>
            <span className="absolute left-1/2 top-1/2 grid size-[9.5rem] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gradient-to-br from-violet to-blue font-display text-[1.35rem] font-semibold tracking-tight text-white shadow-[0_0_90px_rgb(123_77_255/.6)]">Digitallitt</span>
            {ecosystem.map((e, i) => (
              <button key={e.name} type="button" role="tab" id={`${panel}-${i}`} aria-selected={i === at} aria-controls={panel} tabIndex={i === at ? 0 : -1} onClick={() => pick(i)}
                className="absolute w-max max-w-[11.25rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-soft/20 bg-char px-5 py-3.5 text-[1rem] font-bold leading-tight text-soft/85 transition-[background-color,border-color,color,box-shadow] duration-300 hover:border-violet-lit hover:text-white aria-selected:border-transparent aria-selected:bg-soft aria-selected:text-obsidian aria-selected:shadow-[0_0_44px_rgb(123_77_255/.65)]"
                style={{ left: `${nodes[i].x}%`, top: `${nodes[i].y}%` }}>{e.name}</button>
            ))}
          </div>
          <div id={panel} role="tabpanel" aria-labelledby={`${panel}-${at}`} className="min-h-[25rem]">
            <div key={at} className="eco-panel"><h3 className="t-2">{ecosystem[at].name}</h3><Detail i={at} /></div>
          </div>
        </div>

        {/* small screens: the same line of light, running down a list */}
        <ol className="relative mt-10 lg:hidden">
          <span aria-hidden className="absolute bottom-6 left-[.4375rem] top-6 w-0.5 bg-soft/12" />
          {ecosystem.map((e, i) => (
            <li key={e.name} className="relative pl-9">
              <span aria-hidden className={`absolute left-0 top-6 size-4 rounded-full border-[3px] border-obsidian transition-colors ${i === at ? "bg-violet-lit shadow-[0_0_16px_rgb(123_77_255)]" : "bg-char-3"}`} />
              <h3><button type="button" aria-expanded={i === at} aria-controls={`${panel}-m${i}`} onClick={() => pick(i)} className={`t-3 font-display min-h-14 w-full py-4 text-left font-semibold ${i === at ? "text-white" : "text-soft/80"}`}>{e.name}</button></h3>
              <div id={`${panel}-m${i}`} hidden={i !== at} className="pb-8"><Detail i={i} /></div>
            </li>
          ))}
        </ol>
        <p className="mt-10 lg:mt-12"><Link href="/services" className="link">See every service</Link></p>
      </div>
    </section>
  );
}
