"use client";
import { useRef } from "react";
import { count, useCue } from "@/components/journey/clock";
import { chart, Icon, type IconName } from "./parts";
import { linePath } from "./social";

type Cue = { from?: number; to?: number };
export const sources: { name: string; icon: IconName }[] = [
  { name: "Website analytics", icon: "globe" }, { name: "Organic search", icon: "search" }, { name: "Local SEO", icon: "pin" }, { name: "Social media", icon: "heart" },
  { name: "Paid advertising", icon: "target" }, { name: "Lead generation", icon: "user" }, { name: "CRM and sales", icon: "chat" },
];

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const revenue = [18, 19, 22, 24, 29, 33, 36, 43, 47, 55, 64, 76];
const invest = [6, 7, 8, 8, 9, 10, 11, 11, 12, 13, 14, 15];
const money = (v: number) => `$${Math.round(v)}K`;

/** the central view: what went in, what came out */
export function RevenueBoard({ from = 13.1, to = 13.7 }: Cue) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from, to, (tl, $) => {
    const n = $(".n");
    tl.add(count(n[0], 0, 124, money, 0.6), 0.05).add(count(n[1], 0, 1840, undefined, 0.6), 0.1).add(count(n[2], 0, 312, undefined, 0.6), 0.15).add(count(n[3], 0, 466, money, 0.6), 0.2)
      .fromTo($(".wipe"), { clipPath: "inset(-10% 100% -10% 0)" }, { clipPath: "inset(-10% 0% -10% 0)", duration: 0.65, ease: "none" }, 0.25).from($(".end"), { opacity: 0, duration: 0.06 }, 0.9);
  });
  const W = 560, H = 170;
  return (
    <div ref={ref} className="@container size-full">
      <div className="flex size-full flex-col rounded-[14px] bg-char-2 p-6 text-soft">
        <div className="flex items-center justify-between"><p className="font-display text-[22px] font-semibold">Marketing and revenue, twelve months</p><span className="rounded-full bg-white/8 px-3 py-1 text-[13px] text-mute">Demonstration data</span></div>
        <div className="mt-4 grid grid-cols-2 gap-4 @xl:grid-cols-4">
          {[["Investment", "$124K"], ["Leads", "1,840"], ["Customers", "312"], ["Revenue", "$466K"]].map(([l, v]) => <div key={l}><p className="n font-display text-[38px] font-semibold leading-none tracking-tight">{v}</p><p className="mt-1.5 text-[14.5px] text-mute">{l}</p></div>)}
        </div>
        <svg viewBox={`0 0 ${W + 96} ${H + 34}`} className="mt-auto w-full overflow-visible" aria-hidden>
          {[0, 20, 40, 60, 80].map((v) => <g key={v}><path d={`M34 ${H - (v / 80) * (H - 8)}H${W + 20}`} stroke="#2e2d3a" /><text x="26" y={H - (v / 80) * (H - 8) + 4} textAnchor="end" fontSize="12.5" fill="#a7a4b8">{v}</text></g>)}
          <g className="wipe"><g transform={`translate(40 8)`} fill="none" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round"><path d={`${linePath(revenue, W - 30, H - 8, 80)}L${W - 30} ${H - 8}L0 ${H - 8}Z`} fill={chart.search} opacity=".12" stroke="none" /><path d={linePath(revenue, W - 30, H - 8, 80)} stroke={chart.search} /><path d={linePath(invest, W - 30, H - 8, 80)} stroke={chart.direct} /></g></g>
          <g className="end" fontSize="15" fontWeight="700" fill="#eceaf3"><circle cx={W + 10} cy={H - (76 / 80) * (H - 8)} r="5" fill={chart.search} stroke="#17171f" strokeWidth="2" /><text x={W + 22} y={H - (76 / 80) * (H - 8) + 5}>Revenue</text><circle cx={W + 10} cy={H - (15 / 80) * (H - 8)} r="5" fill={chart.direct} stroke="#17171f" strokeWidth="2" /><text x={W + 22} y={H - (15 / 80) * (H - 8) + 5}>Spend</text></g>
          {months.map((m, i) => i % 2 === 0 && <text key={m} x={40 + (i / 11) * (W - 30)} y={H + 22} fontSize="12.5" fill="#a7a4b8" textAnchor="middle">{m}</text>)}
        </svg>
      </div>
    </div>
  );
}

const funnel: [string, number][] = [["Visitors", 42600], ["Engaged", 15300], ["Leads", 1840], ["Qualified", 760], ["Customers", 312]];
export function FunnelBoard({ from = 13.2, to = 13.72 }: Cue) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from, to, (tl, $) => {
    tl.from($(".fb"), { scaleX: 0, duration: 0.35, stagger: 0.1 }, 0.05);
    $(".fn").forEach((e, i) => tl.add(count(e, 0, funnel[i][1], undefined, 0.35), 0.05 + i * 0.1));
  });
  // square-root widths keep the last stages visible; the exact figures are printed beside them
  return (
    <div ref={ref} className="flex size-full flex-col rounded-[14px] bg-char-2 p-5 text-soft">
      <p className="font-display text-[20px] font-semibold">From visitor to customer</p>
      <ul className="mt-4 flex flex-1 flex-col justify-between">
        {funnel.map(([l, v], i) => (
          <li key={l}><p className="flex justify-between text-[15.5px]"><span className="text-mute">{l}</span><b className="fn tabular-nums">{v.toLocaleString("en-US")}</b></p><span className="fb mt-1 block h-4 origin-left rounded-r" style={{ width: `${Math.sqrt(v / 42600) * 100}%`, background: chart.search, opacity: 0.55 + i * 0.11 }} /></li>
        ))}
      </ul>
      <p className="mt-3 text-[13px] text-mute">Bar length on a square-root scale</p>
    </div>
  );
}

const split: { stage: string; v: [number, number, number, number] }[] = [{ stage: "First contact", v: [38, 31, 24, 7] }, { stage: "Return visit", v: [27, 18, 41, 14] }, { stage: "Purchase", v: [34, 9, 26, 31] }];
const names: [string, string][] = [["Search", chart.search], ["Social", chart.social], ["Paid", chart.paid], ["Direct and email", chart.direct]];
export function AttributionBoard({ from = 13.26, to = 13.76 }: Cue) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from, to, (tl, $) => void tl.from($(".seg"), { scaleX: 0, duration: 0.3, stagger: 0.05 }, 0.05).from($(".tip"), { opacity: 0, y: 14, duration: 0.2 }, 0.8));
  return (
    <div ref={ref} className="flex size-full flex-col rounded-[14px] bg-char-2 p-5 text-soft">
      <p className="font-display text-[20px] font-semibold">What each channel contributes</p>
      <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[14px]">{names.map(([n, c]) => <li key={n} className="flex items-center gap-1.5"><i className="size-3 rounded-sm" style={{ background: c }} />{n}</li>)}</ul>
      <div className="mt-4 flex flex-1 flex-col justify-between">
        {split.map((s) => (
          <div key={s.stage}><p className="text-[15px] text-mute">{s.stage}</p><div className="mt-1.5 flex h-6 gap-0.5">{s.v.map((v, i) => <span key={i} className={`seg grid origin-left place-items-center text-[13px] font-bold text-white ${i === 3 ? "rounded-r" : ""}`} style={{ width: `${v}%`, background: names[i][1] }}>{v > 12 ? `${v}%` : ""}</span>)}</div></div>
        ))}
      </div>
      <p className="tip mt-4 flex gap-2.5 rounded-xl bg-violet/20 p-3 text-[14.5px] leading-snug"><Icon name="bolt" className="mt-0.5 size-4.5 text-violet-lit" /><span><b>Next step:</b> social introduces people and search closes them. Protect both budgets.</span></p>
    </div>
  );
}
