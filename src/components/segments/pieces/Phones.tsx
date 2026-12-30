"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { demo } from "@/config/site";
import { useMotion } from "@/components/motion/motion";
import { Icon, Mark, Photo, type IconName } from "@/components/interfaces/parts";

const Avatar = ({ className = "size-9" }: { className?: string }) => <span className={`grid shrink-0 place-items-center rounded-full bg-kiln text-white ${className}`}><Mark className="size-[58%]" /></span>;
const Bar = ({ items }: { items: IconName[] }) => <div className="flex gap-4 px-4 py-3">{items.map((i) => <Icon key={i} name={i} className="size-6" fill={i === "heart"} />)}</div>;

const platforms: { name: string; dark?: boolean; screen: ReactNode }[] = [
  { name: "Instagram", screen: <><div className="flex items-center gap-3 px-4 pb-3"><Avatar /><b>{demo.handle}</b></div><Photo name="p-hero" className="aspect-square w-full" /><Bar items={["heart", "chat", "share", "save"]} /><p className="px-4 leading-snug"><b>{demo.handle}</b> New range, fresh from the kiln.</p><div className="mt-4 grid grid-cols-3 gap-0.5">{["p-vase", "p-cups", "p-moon"].map((p) => <Photo key={p} name={p} sm className="aspect-square w-full" />)}</div></> },
  { name: "Facebook", screen: <><Photo name="p-shelf" sm className="h-28 w-full" /><div className="flex items-end gap-3 px-4"><Avatar className="-mt-6 size-16 ring-4 ring-white" /><b className="pb-1 text-[17px]">{demo.name}</b></div><div className="m-3 rounded-xl border border-[#e2e0ea] p-3"><b>Saturday workshop</b><p className="mt-1 leading-snug text-[#4d4a58]">New range, fresh from the kiln. Come and see it.</p><Photo name="p-hero" className="mt-2.5 h-44 w-full rounded-lg" /><p className="mt-3 rounded-lg bg-[#2c66d6] py-2 text-center font-bold text-white">Book a place</p></div></> },
  { name: "LinkedIn", screen: <><div className="h-16 bg-bottle" /><div className="px-4"><Avatar className="-mt-8 size-16 !rounded-lg ring-4 ring-white" /><p className="mt-2 text-[17px] font-bold">{demo.name}</p><p className="text-[#5d5a69]">Retail, handmade homeware</p></div><div className="m-3 rounded-xl border border-[#e2e0ea] p-3"><p className="leading-snug">New range, fresh from the kiln. How we take a plate from first sketch to the four hundredth copy.</p><Photo name="p-hero" className="mt-2.5 h-44 w-full rounded-lg" /></div></> },
  { name: "YouTube", screen: <><div className="relative"><Photo name="p-hero" className="h-52 w-full" /><span className="absolute inset-0 grid place-items-center"><span className="grid size-14 place-items-center rounded-full bg-black/65 text-white"><Icon name="play" fill className="size-6" /></span></span><i className="absolute bottom-0 left-0 h-1 w-2/5 bg-[#e8362c]" /></div><p className="px-4 pt-3 text-[17px] font-bold leading-snug">Fresh from the kiln: the new range, start to finish</p><div className="mt-3 flex items-center gap-2.5 px-4"><Avatar /><b>{demo.name}</b></div><div className="mt-4 space-y-3 px-4">{[["p-moon", "Glazing without drips"], ["p-pack", "Packing an order"]].map(([p, t]) => <div key={p} className="flex gap-3"><Photo name={p} sm className="h-16 w-28 rounded-md" /><b className="pt-1 leading-snug">{t}</b></div>)}</div></> },
  { name: "TikTok", dark: true, screen: <><Photo name="p-hero" className="absolute inset-0 size-full object-[36%_50%]" /><span className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/75" /><span className="absolute bottom-24 right-3 grid gap-5">{(["heart", "chat", "save", "share"] as const).map((i) => <Icon key={i} name={i} fill={i === "heart"} className="size-8" />)}</span><span className="absolute inset-x-4 bottom-8 pr-14"><b className="text-[16px]">@{demo.handle}</b><span className="mt-1 block leading-snug">Fresh from the kiln</span></span></> },
];

/** The same picture, cut and worded for five places, on a carousel of phones. */
export default function Phones() {
  const ref = useRef<HTMLDivElement>(null), on = useMotion(), x0 = useRef<number | null>(null);
  const [at, setAt] = useState(0), [mine, setMine] = useState(false), n = platforms.length;
  useEffect(() => {
    if (mine || !on) return;
    const t = setInterval(() => { if (ref.current!.closest("section")!.hasAttribute("data-on")) setAt((v) => (v + 1) % n); }, 2600);
    return () => clearInterval(t);
  }, [mine, on, n]);
  const go = (i: number) => { setMine(true); setAt((i + n) % n); };
  return (
    <div ref={ref} className="phones">
      <div aria-hidden className="phones-ring" onPointerDown={(e) => { x0.current = e.clientX; }} onPointerUp={(e) => { const d = e.clientX - (x0.current ?? e.clientX); x0.current = null; if (Math.abs(d) > 36) go(at + (d < 0 ? 1 : -1)); }}>
        {platforms.map((p, i) => {
          const d = ((i - at + n + 2) % n) - 2;
          return <div key={p.name} className="phone" data-dark={p.dark || undefined} onClick={() => d && go(i)} style={{ "--d": d, "--a": Math.abs(d), zIndex: 9 - Math.abs(d) } as CSSProperties}><div className="flex h-10 items-center justify-between px-6 text-[13px] font-bold"><span className="relative z-10">9:41</span></div>{p.screen}</div>;
        })}
      </div>
      <div role="group" aria-label="Platform" className="phones-tabs">{platforms.map((p, i) => <button key={p.name} type="button" aria-pressed={i === at} onClick={() => go(i)}>{p.name}</button>)}</div>
    </div>
  );
}
