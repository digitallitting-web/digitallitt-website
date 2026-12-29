"use client";
import { useRef } from "react";
import { count, useCue } from "./clock";
import { chart, Icon, type IconName } from "./parts";
import { linePath } from "./social";

type Cue = { from?: number; to?: number };
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const revenue = [18, 19, 22, 24, 29, 33, 36, 43, 47, 55, 64, 76];
const invest = [6, 7, 8, 8, 9, 10, 11, 11, 12, 13, 14, 15];
const money = (v: number) => `$${Math.round(v)}K`;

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
