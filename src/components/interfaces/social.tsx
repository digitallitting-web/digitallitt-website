"use client";
import { useRef, type ReactNode } from "react";
import { demo } from "@/config/site";
import { count, useCue } from "./clock";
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
export function InstagramScreen({ from = 7.42, to = 7.75 }: Cue) {
  const ref = useScreen(from, to);
  return (
    <div ref={ref} className="size-full"><Screen label="Instagram">
      <div className="px-4 pb-3 pt-1">
        <div className="flex items-center gap-3"><Avatar className="size-16 shrink-0" /><div className="grid flex-1 grid-cols-3 gap-1 text-center text-[12.5px]"><span><b className="block text-[16px]">86</b>posts</span><span><b className="block text-[16px]">4,218</b>followers</span><span><b className="block text-[16px]">312</b>following</span></div></div>
        <p className="mt-2.5 font-bold">{demo.name}</p><p className="mt-0.5 text-[13.5px]">Handmade homeware. Thrown, glazed and fired on {demo.street}.</p>
        <div className="mt-2.5 grid grid-cols-2 gap-2 text-center text-[13px] font-bold"><span className="rounded-lg bg-violet py-2 text-white">Follow</span><span className="rounded-lg bg-[#eeecf3] py-2">Message</span></div>
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-3 content-start gap-0.5">{["p-hero", "p-vase", "p-cups", "p-moon", "p-table", "p-shelf", "p-pack", "p-raw", "p-box"].map((p) => <Photo key={p} name={p} sm className="post aspect-[4/5] w-full" />)}</div>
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

export const linePath = (d: number[], w: number, h: number, max = Math.max(...d)) => d.map((v, i) => `${i ? "L" : "M"}${((i / (d.length - 1)) * w).toFixed(1)} ${(h - (v / max) * h).toFixed(1)}`).join("");

