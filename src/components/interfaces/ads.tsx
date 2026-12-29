"use client";
import { useRef } from "react";
import { demo } from "@/config/site";
import { count, useCue } from "@/components/journey/clock";
import { chart, Icon, Mark, Photo } from "./parts";
import { linePath } from "./social";

type Cue = { from?: number; to?: number };
const Sponsored = ({ className = "" }: { className?: string }) => <span className={`text-[12.5px] font-semibold opacity-75 ${className}`}>Sponsored</span>;

export function FeedAd({ from = 9.0, to = 9.2 }: Cue) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from, to, (tl, $) => {
    tl.from($(".card"), { y: 120, duration: 0.6 }, 0).fromTo($(".ring"), { opacity: 0 }, { opacity: 1, duration: 0.25 }, 0.6);
  });
  return (
    <div ref={ref} className="size-full overflow-hidden rounded-[34px] bg-[#eceaf2] text-[14px] text-[#17161d]">
      <div className="card relative mt-5 bg-white p-3.5">
        <i className="ring pointer-events-none absolute -inset-0 z-10 border-[3px] border-violet" />
        <div className="flex items-center gap-2.5"><span className="grid size-10 place-items-center rounded-full bg-kiln text-chalk"><Mark className="size-6" /></span><span className="leading-tight"><b className="block text-[15px]">{demo.name}</b><Sponsored /></span></div>
        <p className="mt-2.5 text-[15px] leading-snug">New range, fresh from the kiln. Free gift wrapping this month.</p>
        <Photo name="p-hero" className="-mx-3.5 mt-3 h-[270px] w-[calc(100%+28px)] max-w-none" />
        <div className="mt-3 flex items-center justify-between gap-2"><b className="text-[16px]">Made slowly. Used daily.</b><span className="rounded-lg bg-violet px-4 py-2.5 font-bold text-white">Shop now</span></div>
      </div>
      <div className="mt-3 space-y-2.5 bg-white p-3.5"><i className="block h-3 w-2/5 rounded bg-[#e3e0ea]" /><i className="block h-3 w-4/5 rounded bg-[#eceaf2]" /><i className="block h-32 rounded-lg bg-[#eceaf2]" /></div>
    </div>
  );
}
export function SearchAd() {
  return (
    <div className="size-full rounded-[14px] bg-white p-5 text-[#1b1a22]">
      <p className="flex items-center gap-2 text-[14px]"><Sponsored /><span className="text-[#5d5a69]">{demo.domain}</span></p>
      <p className="mt-1.5 text-[21px] font-bold leading-snug text-[#2a3fc4]">Handmade Vases, Made on {demo.street}</p>
      <p className="mt-1 text-[15px] leading-snug text-[#4d4a58]">Thrown and glazed in our own workshop. Free gift wrapping. Collect today.</p>
      <p className="mt-2.5 flex gap-5 text-[15px] font-semibold text-[#2a3fc4]"><span>Shop vases</span><span>Workshops</span><span>Visit us</span></p>
    </div>
  );
}
export function VideoAd() {
  return (
    <div className="relative size-full overflow-hidden rounded-[14px] bg-black text-white">
      <Photo name="p-inside" className="absolute inset-0 size-full" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent to-60%" />
      <span className="absolute left-1/2 top-[42%] grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#17161d]"><Icon name="play" fill className="size-6" /></span>
      <div className="absolute inset-x-4 bottom-4 flex items-end justify-between"><span><b className="block text-[18px]">Two firings. One bowl.</b><Sponsored /></span><span className="rounded bg-black/70 px-3 py-1.5 text-[13px] font-bold">Skip ad</span></div>
    </div>
  );
}
export function DisplayAd() {
  return (
    <div className="relative flex size-full flex-col justify-between overflow-hidden rounded-[14px] bg-bottle p-5 text-chalk">
      <Photo name="p-moon" className="absolute inset-0 size-full object-[50%_70%]" />
      <p className="relative font-display text-[27px] font-bold leading-[1.02] tracking-tight">One jar.<br />Every room.</p>
      <span className="relative w-fit rounded-full bg-chalk px-4 py-2 text-[14px] font-bold text-bottle">See the range</span>
    </div>
  );
}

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

/** labels floating over the audience network */
export const segments = [
  { name: "New homeowners", detail: "Within 15 km", ad: "Feed ad" },
  { name: "Gift buyers", detail: "Searching this week", ad: "Search ad" },
  { name: "Home cooks", detail: "Watch cooking videos", ad: "Video ad" },
  { name: "Past visitors", detail: "Consented to ads", ad: "Display ad" },
];
