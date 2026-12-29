"use client";
import { useRef } from "react";
import { demo } from "@/config/site";
import { count, useCue } from "./clock";
import { chart, Icon, Mark, Photo } from "./parts";
import { linePath } from "./social";

type Cue = { from?: number; to?: number };
const spend = [8, 9, 11, 10, 13, 14, 16, 15, 18, 20, 22, 25];
const leads = [6, 8, 9, 12, 14, 15, 20, 22, 25, 31, 36, 42];
/** campaign dashboard. Every figure is a demonstration and labelled so in the chapter copy. */
export function CampaignDashboard({ from = 9.5, to = 9.88 }: Cue) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from, to, (tl, $) => {
    const n = $(".n");
    tl.from($(".kpi"), { opacity: 0, y: 14, duration: 0.15, stagger: 0.05 }, 0)
      .add(count(n[0], 0, 184000, undefined, 0.5), 0.08).add(count(n[1], 0, 3.4, (v) => `${v.toFixed(1)}%`, 0.5), 0.13).add(count(n[2], 21.5, 8.6, (v) => `$${v.toFixed(2)}`, 0.5), 0.18).add(count(n[3], 0, 312, undefined, 0.5), 0.23).add(count(n[4], 0, 4.2, (v) => `${v.toFixed(1)}x`, 0.5), 0.28)
      .fromTo($(".wipe"), { clipPath: "inset(-10% 100% -10% 0)" }, { clipPath: "inset(-10% 0% -10% 0)", duration: 0.5, ease: "none" }, 0.35)
      .from($(".cb i"), { scaleX: 0, duration: 0.25, stagger: 0.06 }, 0.5).from($(".end"), { opacity: 0, duration: 0.06 }, 0.86);
  });
  const kpi = [["Impressions", "184,000"], ["Click-through rate", "3.4%"], ["Cost per lead", "$8.60"], ["Conversions", "312"], ["Return on ad spend", "4.2x"]];
  return (
    <div ref={ref} className="@container size-full">
      <div className="flex size-full flex-col rounded-[14px] bg-char-2 p-5 text-soft">
        <div className="flex items-center justify-between"><p className="font-display text-[20px] font-semibold">Campaign performance</p><span className="rounded-full whitespace-nowrap bg-white/8 px-3 py-1 text-[13px] text-mute">Demonstration data</span></div>
        <div className="mt-4 grid grid-cols-2 gap-x-5 gap-y-3 @md:grid-cols-3 @2xl:grid-cols-5">
          {kpi.map(([l, v], i) => <div key={l} className={`kpi ${i === 4 ? "@max-md:col-span-2" : ""}`}><p className="n font-display text-[30px] font-semibold leading-none tracking-tight">{v}</p><p className="mt-1.5 text-[13.5px] text-mute">{l}</p></div>)}
        </div>
        <div className="mt-5 grid min-h-0 flex-1 gap-6 @xl:grid-cols-[1.5fr_1fr]">
          <div>
            <p className="text-[14.5px] font-bold">Weekly leads against spend, both starting at 100</p>
            <svg viewBox="0 0 360 150" className="mt-2 w-full overflow-visible" aria-hidden>
              {[0, 1, 2].map((i) => <path key={i} d={`M0 ${140 - i * 60}H300`} stroke="#33323f" />)}
              <g className="wipe" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d={linePath(leads.map((v) => v / 6), 300, 125, 7)} transform="translate(0 15)" stroke={chart.paid} /><path d={linePath(spend.map((v) => v / 8), 300, 125, 7)} transform="translate(0 15)" stroke={chart.direct} /></g>
              <g className="end" fontSize="14" fontWeight="700" fill="#eceaf3"><circle cx="300" cy="15" r="4.5" fill={chart.paid} /><text x="311" y="20">Leads</text><circle cx="300" cy="84" r="4.5" fill={chart.direct} /><text x="311" y="89">Spend</text></g>
            </svg>
          </div>
          <ul className="space-y-3 text-[14.5px]">
            <li className="font-bold">Leads by channel</li>
            {([["Search ads", 128, chart.search], ["Meta ads", 104, chart.social], ["YouTube ads", 46, chart.paid], ["Display", 34, chart.direct]] as [string, number, string][]).map(([l, v, c]) => (
              <li key={l} className="cb grid grid-cols-[92px_1fr_34px] items-center gap-2"><span className="text-mute">{l}</span><span><i className="block h-3 origin-left rounded-r" style={{ width: `${(v / 128) * 100}%`, background: c }} /></span><b className="text-right tabular-nums">{v}</b></li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

