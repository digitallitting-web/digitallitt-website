"use client";
import { useRef } from "react";
import { demo } from "@/config/site";
import { count, useCue } from "@/components/journey/clock";
import { Icon, type IconName } from "./parts";

const quads: { k: string; icon: IconName; title: string; rows: [string, string][]; cls: string }[] = [
  { k: "business", icon: "target", title: "Business", rows: [["Best margin", "Vases, gift sets"], ["Capacity", "40 pieces a week"], ["Repeat buyers", "1 in 3"]], cls: "" },
  { k: "audience", icon: "user", title: "Audience", rows: [["Who", "New homeowners, 28 to 45"], ["Why", "Gifts, first proper table"], ["Barrier", "Did not know we existed"]], cls: "" },
  { k: "competition", icon: "eye", title: "Competition", rows: [["On the map", "5 of 6 nearby shops"], ["With a website", "4 of 6"], ["Gap", "Nobody shows the making"]], cls: "" },
  { k: "goals", icon: "bolt", title: "Goals", rows: [["This quarter", "Be found locally"], ["Six months", "40% of sales online"], ["Year one", "A second kiln"]], cls: "" },
];

/** the wall screen in the strategy room */
export function StrategyWall({ from = 1.12, to = 1.84 }: { from?: number; to?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from, to, (tl, $) => {
    tl.from($(".core"), { scale: 0.7, opacity: 0, duration: 0.18 }, 0)
      .from($(".wire"), { scaleX: 0, duration: 0.2, stagger: 0.03 }, 0.12)
      .from($(".quad"), { opacity: 0, y: 16, duration: 0.16, stagger: 0.09 }, 0.2)
      .from($(".row"), { opacity: 0, x: -8, duration: 0.1, stagger: 0.025 }, 0.3)
      .from($(".plan i"), { scaleX: 0, duration: 0.2, stagger: 0.04 }, 0.68)
      .add(count($(".fit")[0], 0, 100, (v) => `${Math.round(v)}%`, 0.3), 0.6);
  });
  return (
    <div ref={ref} className="@container size-full overflow-hidden bg-[#0b0a14] text-soft">
      <div className="flex size-full flex-col p-5 @4xl:p-8">
        <div className="flex items-center justify-between gap-4 text-[14px] @4xl:text-[17px]">
          <p className="font-display font-semibold">Growth strategy<span className="hidden @md:inline">, {demo.name}</span></p>
          <p className="shrink-0 text-mute">Research complete <span className="fit font-bold text-soft">100%</span></p>
        </div>
        <div className="relative mt-4 grid flex-1 grid-cols-1 gap-3 @xl:grid-cols-2 @4xl:grid-cols-[1fr_auto_1fr] @4xl:gap-x-24 @4xl:gap-y-5">
          <div className="core order-first flex items-center justify-center @xl:col-span-2 @4xl:order-none @4xl:col-span-1 @4xl:col-start-2 @4xl:row-span-2 @4xl:row-start-1">
            <div className="relative grid place-items-center rounded-2xl bg-gradient-to-br from-violet to-blue px-6 py-4 text-center @4xl:size-52 @4xl:rounded-full">
              <p className="font-display text-[20px] font-bold leading-none tracking-tight text-white @4xl:text-[28px]">{demo.sign.split(" ").map((w) => <span key={w} className="@4xl:block"> {w} </span>)}</p>
              <span className="wire absolute right-full top-[22%] hidden h-0.5 w-24 origin-right bg-gradient-to-l from-violet to-violet/20 @4xl:block" />
              <span className="wire absolute right-full top-[78%] hidden h-0.5 w-24 origin-right bg-gradient-to-l from-violet to-violet/20 @4xl:block" />
              <span className="wire absolute left-full top-[22%] hidden h-0.5 w-24 origin-left bg-gradient-to-r from-blue to-blue/20 @4xl:block" />
              <span className="wire absolute left-full top-[78%] hidden h-0.5 w-24 origin-left bg-gradient-to-r from-blue to-blue/20 @4xl:block" />
            </div>
          </div>
          {quads.map((q, i) => (
            <div key={q.k} className={`quad rounded-xl bg-white/[.055] p-4 @4xl:p-5 ${["@4xl:col-start-1 @4xl:row-start-1", "@4xl:col-start-3 @4xl:row-start-1", "@4xl:col-start-1 @4xl:row-start-2", "@4xl:col-start-3 @4xl:row-start-2"][i]}`}>
              <p className="flex items-center gap-2.5 font-display text-[17px] font-semibold @4xl:text-[21px]"><Icon name={q.icon} className="size-5 text-violet-lit" />{q.title}</p>
              <dl className="mt-2.5 space-y-1.5 text-[14px] @4xl:text-[16.5px]">
                {q.rows.map(([a, b]) => (
                  <div key={a} className="row flex justify-between gap-4"><dt className="text-mute">{a}</dt><dd className="text-right font-semibold">{b}</dd></div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        <div className="plan mt-4 hidden grid-cols-4 gap-2 text-[15px] font-semibold @4xl:grid">
          {["Identity", "Visibility", "Demand", "Automation"].map((s, i) => (
            <div key={s}><i className="block h-1.5 origin-left rounded-full bg-gradient-to-r from-violet to-blue" style={{ opacity: 1 - i * 0.16 }} /><span className="mt-1.5 block">{s}</span></div>
          ))}
        </div>
      </div>
    </div>
  );
}
