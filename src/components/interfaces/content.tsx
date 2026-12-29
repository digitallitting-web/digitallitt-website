"use client";
import { useRef } from "react";
import { demo } from "@/config/site";
import { useCue } from "@/components/journey/clock";
import { Icon, Photo } from "./parts";

/** raw frame on the left, graded frame wiping in from the right */
export function GradeWipe({ from = 6.12, to = 6.5 }: { from?: number; to?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from, to, (tl, $) => {
    tl.fromTo($(".graded"), { clipPath: "inset(0 0% 0 100%)" }, { clipPath: "inset(0 0% 0 0%)", duration: 0.8, ease: "power1.inOut" }, 0.1)
      .fromTo($(".bar"), { left: "100%" }, { left: "0%", duration: 0.8, ease: "power1.inOut" }, 0.1)
      .to($(".bar"), { opacity: 0, duration: 0.05 }, 0.9);
  });
  return (
    <div ref={ref} className="relative size-full overflow-hidden rounded-[14px] bg-black text-chalk">
      <Photo name="p-raw" className="absolute inset-0 size-full" />
      <Photo name="p-hero" className="graded absolute inset-0 size-full" />
      <span className="bar absolute inset-y-0 w-0.5 bg-white shadow-[0_0_18px_4px_rgb(123_77_255/.9)]" />
      <span className="absolute left-4 top-4 rounded-md bg-black/60 px-3 py-1 text-[14px] font-bold">Raw</span>
      <span className="absolute right-4 top-4 rounded-md bg-violet px-3 py-1 text-[14px] font-bold">Graded</span>
    </div>
  );
}

const clips: [string, number][] = [["p-raw", 13], ["p-vase", 18], ["p-hero", 26], ["p-cups", 15], ["p-owner", 28]];
export function VideoEditor({ from = 6.34, to = 6.72 }: { from?: number; to?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from, to, (tl, $) => {
    tl.from($(".clip"), { opacity: 0, y: 24, duration: 0.18, stagger: 0.06 }, 0)
      .fromTo($(".head"), { left: "0%" }, { left: "78%", duration: 0.65, ease: "none" }, 0.3)
      .from($(".sub"), { opacity: 0, y: 8, duration: 0.08, stagger: 0.14 }, 0.38);
    $(".frame").forEach((f, i) => i && tl.fromTo(f, { opacity: 0 }, { opacity: 1, duration: 0.02 }, 0.3 + i * 0.12));
  });
  return (
    <div ref={ref} className="flex size-full flex-col gap-3 rounded-[14px] bg-[#121118] p-4 text-soft">
      <div className="flex min-h-0 flex-1 gap-4">
        <div className="relative aspect-[9/14] h-full shrink-0 overflow-hidden rounded-lg bg-black">
          {["p-raw", "p-vase", "p-hero", "p-cups", "p-owner"].map((p) => <Photo key={p} name={p} sm className="frame absolute inset-0 size-full" />)}
          <div className="absolute inset-x-2 bottom-3 text-center font-display text-[15px] font-bold leading-tight text-white [text-shadow:0_1px_8px_rgb(0_0_0/.8)]">
            <p className="sub">One bowl.</p><p className="sub">Two firings.</p>
          </div>
        </div>
        <div className="min-w-0 flex-1 text-[14.5px]">
          <p className="font-display text-[19px] font-semibold leading-tight">Opening the kiln, 15 seconds</p>
          <p className="mt-1 text-mute">Vertical, 9:16</p>
          <ul className="mt-3 space-y-1.5">
            {["Hook in the first second", "Captions for silent viewing", "Ends on the shopfront"].map((x) => <li key={x} className="sub flex gap-2"><Icon name="check" className="mt-0.5 size-4 text-good" strokeWidth={2.4} />{x}</li>)}
          </ul>
        </div>
      </div>
      <div className="relative rounded-lg bg-black/40 p-2">
        <div className="flex h-12 gap-1">{clips.map(([p, w], i) => <Photo key={i} name={p} sm className="clip h-full min-w-0 rounded" style={{ width: `${w}%` }} />)}</div>
        <svg viewBox="0 0 400 24" preserveAspectRatio="none" className="clip mt-1.5 h-6 w-full text-blue" aria-hidden>
          {Array.from({ length: 100 }, (_, i) => {
            const h = 3 + 9 * Math.abs(Math.sin(i * 0.9) * Math.sin(i * 0.23 + 1));
            return <rect key={i} x={i * 4} y={12 - h} width="2.4" height={(h * 2).toFixed(1)} rx="1.2" fill="currentColor" opacity=".8" />;
          })}
        </svg>
        <span className="head absolute inset-y-1 w-0.5 bg-white"><i className="absolute -left-1 -top-1 size-2.5 rounded-full bg-white" /></span>
      </div>
    </div>
  );
}

const plan: Record<number, [string, string, string]> = {
  2: ["Reel", "The first throw", "bg-kiln text-obsidian"], 4: ["Article", "Caring for glazes", "bg-[#2a2740] text-soft"], 8: ["Post", "Meet the maker", "bg-bottle text-chalk"],
  10: ["Reel", "Opening the kiln", "bg-kiln text-obsidian"], 13: ["Email", "First look", "bg-violet text-white"], 16: ["Story", "Studio visit", "bg-bottle text-chalk"], 18: ["Article", "Setting a table", "bg-[#2a2740] text-soft"],
};
export function ContentCalendar({ from = 6.5, to = 6.82 }: { from?: number; to?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from, to, (tl, $) => {
    tl.from($(".item"), { opacity: 0, scale: 0.5, duration: 0.2, stagger: 0.09, ease: "back.out(1.6)" }, 0.05);
  });
  return (
    <div ref={ref} className="@container size-full">
      <div className="flex size-full flex-col rounded-[14px] bg-[#f5f4f9] p-4 text-[#1b1a22]">
        <p className="flex items-center gap-2 font-display text-[19px] font-semibold"><Icon name="cal" className="size-5 text-violet" />Content calendar</p>
        <div className="mt-2 grid grid-cols-5 gap-1.5 text-[12.5px] font-bold text-[#6a6777]">{["Mon", "Tue", "Wed", "Thu", "Fri"].map((d) => <span key={d}>{d}</span>)}</div>
        <div className="mt-1 grid min-h-0 flex-1 grid-cols-5 grid-rows-4 gap-1.5">
          {Array.from({ length: 20 }, (_, i) => (
            <div key={i} className="min-h-0 rounded-md bg-white p-1">
              {plan[i] && <div className={`item size-full overflow-hidden rounded px-1.5 py-1 text-[11.5px] font-bold leading-tight ${plan[i][2]}`}>{plan[i][0]}<span className="hidden font-semibold opacity-90 @md:block">{plan[i][1]}</span></div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CopyDoc({ from = 6.3, to = 6.6 }: { from?: number; to?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from, to, (tl, $) => {
    tl.fromTo($(".old span"), { scaleX: 0 }, { scaleX: 1, duration: 0.2, stagger: 0.08 }, 0.2).from($(".new"), { opacity: 0, y: 12, duration: 0.25, stagger: 0.12 }, 0.45);
  });
  return (
    <div ref={ref} className="size-full rounded-[14px] bg-chalk p-5 text-bottle">
      <p className="text-[14px] font-bold opacity-75">Caption, second draft</p>
      <p className="old mt-2 text-[16px] leading-snug opacity-70">
        <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:100%_1.5px] bg-center bg-no-repeat">We are pleased to announce our new product range.</span>
      </p>
      <p className="new mt-3 font-display text-[25px] font-semibold leading-[1.1] tracking-tight">Fourteen hours in the fire. Forty years on your table.</p>
      <p className="new mt-3 text-[14.5px] font-semibold">{demo.name}, open today until 6.</p>
    </div>
  );
}
