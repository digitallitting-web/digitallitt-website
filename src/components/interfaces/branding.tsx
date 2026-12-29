"use client";
import { useRef } from "react";
import { demo } from "@/config/site";
import { useCue } from "@/components/journey/clock";
import { Mark } from "./parts";

const draw = (els: HTMLElement[]) => (els as unknown as SVGGeometryElement[]).forEach((e) => e.setAttribute("pathLength", "1"));

/** construction drawing behind the 3D mark; `solid` also draws the finished mark for the lite version */
export function LogoConstruction({ from = 2.2, to = 2.62, solid = false }: { from?: number; to?: number; solid?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from, to, (tl, $) => {
    const g = $(".g");
    draw(g);
    tl.fromTo(g, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.42, stagger: 0.03, ease: "power1.inOut" }, 0)
      .from($(".dim"), { opacity: 0, duration: 0.15, stagger: 0.05 }, 0.4);
    if (solid) tl.from($(".fillmark path, .fillmark circle"), { opacity: 0, y: -26, duration: 0.3, stagger: 0.1 }, 0.55).to(g, { opacity: 0.35, duration: 0.2 }, 0.8);
  });
  return (
    <div ref={ref} className="grid size-full place-items-center">
      <svg viewBox="0 0 900 700" className="size-full" fill="none" stroke="#8f74ff" strokeWidth="1.5" aria-hidden>
        {Array.from({ length: 19 }, (_, i) => <path key={`v${i}`} d={`M${i * 50} 0V700`} stroke="#eceaf3" strokeOpacity=".055" strokeWidth="1" />)}
        {Array.from({ length: 15 }, (_, i) => <path key={`h${i}`} d={`M0 ${i * 50}H900`} stroke="#eceaf3" strokeOpacity=".055" strokeWidth="1" />)}
        <path className="g" d="M60 350H840" strokeOpacity=".9" />
        <path className="g" d="M450 40V660" strokeOpacity=".9" />
        <circle className="g" cx="450" cy="350" r="200" />
        <circle className="g" cx="450" cy="266" r="84" />
        <circle className="g" cx="450" cy="350" r="284" strokeOpacity=".35" />
        <path className="g" d="M250 60V640M650 60V640M366 60V480M534 60V480" strokeOpacity=".5" />
        <path className="g" d="M100 182H800M100 550H800" strokeOpacity=".5" />
        <path className="g" d="M110 690 790 10M110 10 790 690" strokeOpacity=".3" />
        <g className="dim" fill="#a78cff" stroke="none" fontFamily="var(--font-display)" fontSize="20" fontWeight="500">
          <text x="664" y="342">r</text><text x="546" y="258">0.42 r</text><text x="258" y="582">2 r</text>
        </g>
        {solid && (
          <g className="fillmark" stroke="none"><circle cx="450" cy="266" r="84" fill="#ee5a2c" /><path d="M250 350h400a200 200 0 0 1-400 0z" fill="#f4f0e6" /></g>
        )}
      </svg>
    </div>
  );
}

export function TypeSpecimen({ from = 2.42, to = 2.66 }: { from?: number; to?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from, to, (tl, $) => {
    tl.from($(".big"), { yPercent: 40, opacity: 0, duration: 0.4 }, 0.05).from($(".ln"), { yPercent: 100, opacity: 0, duration: 0.3, stagger: 0.08 }, 0.3);
  });
  return (
    <div ref={ref} className="@container size-full"><div className="flex size-full flex-col justify-between overflow-hidden rounded-2xl bg-chalk p-[min(1.5rem,9cqw)] text-bottle">
      <p className="big font-display text-[min(150px,56cqw)] font-bold leading-[.8] tracking-[-.06em]">Aa</p>
      <div className="font-display">
        <p className="ln overflow-hidden text-[23px] font-semibold leading-tight tracking-tight">{demo.name}</p>
        <p className="ln break-all text-[clamp(13px,4.2cqw,15px)] leading-snug opacity-80">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br />abcdefghijklmnopqrstuvwxyz 0123456789</p>
      </div></div>
    </div>
  );
}

export const palette = [
  { name: "Kiln", hex: "#EE5A2C", ink: "#07070b" },
  { name: "Bottle", hex: "#16372E", ink: "#F4F0E6" },
  { name: "Chalk", hex: "#F4F0E6", ink: "#16372E" },
  { name: "Clay", hex: "#C9A77C", ink: "#16372E" },
];

export function Lockup({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-[.35em] font-display font-bold tracking-[-.04em] ${className}`}>
      <Mark className="size-[1.1em]" bowl="var(--color-kiln)" sun="var(--color-kiln)" />{demo.name}
    </span>
  );
}
