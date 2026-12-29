"use client";
import { useRef, type ReactNode } from "react";
import { demo } from "@/config/site";
import { count, useCue } from "@/components/journey/clock";
import { chart, Icon, Mark, Photo, type IconName } from "./parts";

const Avatar = ({ className = "size-9" }: { className?: string }) => <span className={`grid shrink-0 place-items-center rounded-full bg-kiln text-chalk ${className}`}><Mark className="size-[58%]" /></span>;

function Screen({ dark, children, label }: { dark?: boolean; children: ReactNode; label: string }) {
  return (
    <div className={`relative flex size-full flex-col overflow-hidden rounded-[34px] text-[14px] leading-tight ${dark ? "bg-black text-white" : "bg-white text-[#17161d]"}`}>
      <div className="flex h-11 shrink-0 items-center justify-between px-6 pt-1 text-[13px] font-bold"><span>9:41</span><span className="opacity-90">{label}</span></div>
      {children}
    </div>
  );
}
const Actions = ({ items }: { items: IconName[] }) => <span className="flex gap-3.5">{items.map((i) => <Icon key={i} name={i} className="size-5.5" />)}</span>;

export function InstagramScreen({ from = 7.42, to = 7.75 }: Cue) {
  const ref = useScreen(from, to);
  return (
    <div ref={ref} className="size-full"><Screen label="Instagram">
      <div className="px-4 pb-3 pt-1">
        <div className="flex items-center gap-3"><Avatar className="size-16 shrink-0" /><div className="grid flex-1 grid-cols-3 gap-1 text-center text-[12.5px]"><span><b className="block text-[16px]">86</b>posts</span><span><b className="block text-[16px]">4,218</b>followers</span><span><b className="block text-[16px]">312</b>following</span></div></div>
        <p className="mt-2.5 font-bold">{demo.name}</p><p className="mt-0.5 text-[13.5px]">Handmade homeware. Thrown, glazed and fired on {demo.street}.</p>
        <div className="mt-2.5 grid grid-cols-2 gap-2 text-center text-[13px] font-bold"><span className="rounded-lg bg-violet py-2 text-white">Follow</span><span className="rounded-lg bg-[#eeecf3] py-2">Message</span></div>
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-3 content-start gap-0.5">{["p-hero", "p-vase", "p-cups", "p-moon", "p-table", "p-owner", "p-pack", "p-inside", "p-shop"].map((p) => <Photo key={p} name={p} sm className="post aspect-[4/5] w-full" />)}</div>
    </Screen></div>
  );
}
export function FacebookScreen({ from = 7.45, to = 7.78 }: Cue) {
  const ref = useScreen(from, to);
  return (
    <div ref={ref} className="size-full"><Screen label="Facebook">
      <Photo name="p-shop" className="post h-32 w-full" />
      <div className="flex items-end gap-3 px-4"><Avatar className="-mt-7 size-16 ring-4 ring-white" /><div className="pb-1"><p className="text-[17px] font-bold">{demo.name}</p><p className="text-[13px] text-[#5d5a69]">Homeware shop</p></div></div>
      <div className="post mx-3 mt-3 rounded-xl border border-[#e5e3ec] p-3"><p className="font-bold">Saturday workshop</p><p className="mt-1 text-[13.5px] text-[#4d4a58]">Make your own cup with us. Two places left for this weekend.</p><Photo name="p-cups" sm className="mt-2.5 h-40 w-full rounded-lg" /><div className="mt-3 flex items-center justify-between"><span className="rounded-lg bg-blue px-4 py-2 font-bold text-white">Book a place</span><Actions items={["heart", "chat", "share"]} /></div></div>
      <div className="post mx-3 mt-3 rounded-xl border border-[#e5e3ec] p-3"><p className="font-bold">Opening hours</p><p className="mt-1 text-[13.5px] text-[#4d4a58]">Tuesday to Sunday, 10 am to 6 pm</p></div>
    </Screen></div>
  );
}
export function LinkedInScreen({ from = 7.48, to = 7.81 }: Cue) {
  const ref = useScreen(from, to);
  return (
    <div ref={ref} className="size-full"><Screen label="LinkedIn">
      <div className="h-16 bg-bottle" />
      <div className="px-4"><Avatar className="-mt-8 size-16 !rounded-lg ring-4 ring-white" /><p className="mt-2 text-[17px] font-bold">{demo.name}</p><p className="text-[13px] text-[#5d5a69]">Retail, handmade homeware</p></div>
      <div className="post mx-3 mt-3 rounded-xl border border-[#e5e3ec] p-3"><p className="text-[14px] leading-snug">We supply tableware to restaurants. This is how we take a plate from first sketch to the four hundredth copy.</p><Photo name="p-table" sm className="mt-2.5 h-44 w-full rounded-lg" /><p className="mt-2 font-bold">From sketch to service: a case study</p></div>
      <div className="post mx-3 mt-3 rounded-xl border border-[#e5e3ec] p-3"><p className="font-bold">We are hiring a glaze technician</p><p className="mt-1 text-[13.5px] text-[#4d4a58]">Part time, on site</p></div>
    </Screen></div>
  );
}
export function YouTubeScreen({ from = 7.5, to = 7.84 }: Cue) {
  const ref = useScreen(from, to);
  return (
    <div ref={ref} className="size-full"><Screen label="YouTube">
      <div className="post relative"><Photo name="p-inside" className="h-52 w-full" /><span className="absolute inset-0 grid place-items-center"><span className="grid size-14 place-items-center rounded-full bg-black/65 text-white"><Icon name="play" fill className="size-6" /></span></span><i className="absolute bottom-0 left-0 h-1 w-1/3 bg-kiln" /></div>
      <div className="px-4 pt-3"><p className="text-[17px] font-bold leading-snug">How a moon jar is made, start to finish</p><div className="mt-3 flex items-center gap-2.5"><Avatar /><b>{demo.name}</b><span className="ml-auto rounded-full bg-[#17161d] px-4 py-2 text-[13px] font-bold text-white">Subscribe</span></div></div>
      <div className="mt-4 space-y-3 px-4">{([["p-moon", "Glazing without drips"], ["p-pack", "Packing an order, no plastic"], ["p-vase", "Choosing a vase for a small room"]]).map(([p, t]) => <div key={p} className="post flex gap-3"><Photo name={p} sm className="h-16 w-28 rounded-md" /><p className="pt-1 font-bold leading-snug">{t}</p></div>)}</div>
    </Screen></div>
  );
}
export function TikTokScreen({ from = 7.52, to = 7.86 }: Cue) {
  const ref = useScreen(from, to);
  return (
    <div ref={ref} className="size-full"><Screen dark label="TikTok">
      <Photo name="p-vase" className="post absolute inset-0 size-full" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/70" />
      <div className="absolute bottom-24 right-3 grid gap-5">{(["heart", "chat", "save", "share"] as const).map((i) => <Icon key={i} name={i} fill={i === "heart"} className="size-8" />)}</div>
      <div className="absolute inset-x-4 bottom-7 pr-14"><p className="text-[16px] font-bold">@{demo.handle}</p><p className="mt-1 leading-snug">Watch the glaze change colour in the kiln</p></div>
    </Screen></div>
  );
}

type Cue = { from?: number; to?: number };
function useScreen(from: number, to: number) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from, to, (tl, $) => {
    tl.from($(".post"), { opacity: 0, y: 26, duration: 0.3, stagger: 0.06 }, 0);
  });
  return ref;
}

/** one reel, reaching further and further */
export function ReelScreen({ from = 8.1, to = 8.8 }: Cue) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from, to, (tl, $) => {
    const n = $(".n");
    tl.add(count(n[0], 1240, 48600, undefined, 0.85), 0.05).add(count(n[1], 38, 3914, undefined, 0.8), 0.1).add(count(n[2], 4, 286, undefined, 0.75), 0.15).add(count(n[3], 2, 742, undefined, 0.7), 0.2)
      .to($(".hrt"), { color: "#ff5a48", scale: 1.18, duration: 0.06 }, 0.12).to($(".hrt"), { scale: 1, duration: 0.06 }, 0.18)
      .fromTo($(".prog"), { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "none" }, 0)
      .from($(".cm"), { opacity: 0, y: 18, duration: 0.12, stagger: 0.14 }, 0.3)
      .fromTo($(".v2"), { opacity: 0 }, { opacity: 1, duration: 0.05 }, 0.42);
  });
  return (
    <div ref={ref} className="size-full"><Screen dark label="Reels">
      <Photo name="p-vase" className="absolute inset-0 size-full" /><Photo name="p-moon" className="v2 absolute inset-0 size-full" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent via-40% to-black/80" />
      <span className="absolute left-5 top-13 flex items-center gap-2 text-[17px] font-bold"><Icon name="eye" className="size-5" /><span className="n tabular-nums">48,600</span> views</span>
      <div className="absolute bottom-20 right-3 grid justify-items-center gap-4 text-[13px] font-bold">
        {(["heart", "chat", "save"] as const).map((i) => <span key={i} className="grid justify-items-center gap-1"><Icon name={i} fill={i === "heart"} className={`size-8 ${i === "heart" ? "hrt" : ""}`} /><span className="n tabular-nums">0</span></span>)}
      </div>
      <div className="absolute inset-x-4 bottom-6 pr-16">
        <div className="space-y-1.5 text-[13.5px]">{["Where is this shop?", "Bought one last week, love it", "Do you post abroad?"].map((c) => <p key={c} className="cm w-fit rounded-full bg-black/55 px-3 py-1.5">{c}</p>)}</div>
        <p className="mt-3 text-[16px] font-bold">@{demo.handle}</p><p className="mt-0.5">Opening the kiln, part three</p>
        <i className="prog mt-3 block h-0.5 origin-left bg-white" />
      </div>
    </Screen></div>
  );
}

const pts = [12, 13, 15, 14, 18, 21, 24, 30, 33, 41, 52, 64];
export const linePath = (d: number[], w: number, h: number, max = Math.max(...d)) => d.map((v, i) => `${i ? "L" : "M"}${((i / (d.length - 1)) * w).toFixed(1)} ${(h - (v / max) * h).toFixed(1)}`).join("");

export function AudienceInsights({ from = 8.35, to = 8.85 }: Cue) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from, to, (tl, $) => {
    tl.fromTo($(".wipe"), { clipPath: "inset(-10% 100% -10% 0)" }, { clipPath: "inset(-10% 0% -10% 0)", duration: 0.6, ease: "none" }, 0.1)
      .add(count($(".fol")[0], 1180, 4218, undefined, 0.65), 0.1)
      .from($(".bar i"), { scaleX: 0, duration: 0.3, stagger: 0.07 }, 0.4)
      .from($(".enddot"), { opacity: 0, duration: 0.05 }, 0.7);
  });
  return (
    <div ref={ref} className="flex size-full flex-col rounded-[14px] bg-char-2 p-5 text-soft">
      <p className="font-display text-[19px] font-semibold">Audience</p>
      <p className="mt-2 flex items-baseline gap-2"><span className="fol font-display text-[40px] font-semibold leading-none tracking-tight">4,218</span><span className="text-[14.5px] text-mute">followers, twelve weeks</span></p>
      <svg viewBox="0 0 300 92" className="mt-3 w-full overflow-visible" aria-hidden>
        <path d="M0 90.5H300" stroke="#33323f" />
        <g className="wipe"><path d={`${linePath(pts, 294, 80)}L294 90L0 90Z`} fill={chart.social} opacity=".12" transform="translate(0 4)" /><path d={linePath(pts, 294, 80)} transform="translate(0 4)" fill="none" stroke={chart.social} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" /></g>
        <circle className="enddot" cx="294" cy="4" r="5" fill={chart.social} stroke="#17171f" strokeWidth="2" />
      </svg>
      <ul className="mt-auto space-y-2 text-[14.5px]">
        {([["Nearby", 62], ["Gift buyers", 44], ["Home interest", 71]] as [string, number][]).map(([l, v]) => (
          <li key={l} className="bar grid grid-cols-[104px_1fr_40px] items-center gap-2"><span className="text-mute">{l}</span><span className="h-2 rounded-full bg-white/8"><i className="block h-2 origin-left rounded-full" style={{ width: `${v}%`, background: chart.social }} /></span><b className="text-right tabular-nums">{v}%</b></li>
        ))}
      </ul>
    </div>
  );
}
