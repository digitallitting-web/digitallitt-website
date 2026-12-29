"use client";
import { useRef } from "react";
import { demo } from "@/config/site";
import { useCue } from "./clock";
import { Icon, Photo } from "./parts";

const clips: [string, number][] = [["p-raw", 13], ["p-vase", 18], ["p-hero", 26], ["p-cups", 15], ["p-shelf", 28]];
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
          {["p-raw", "p-vase", "p-hero", "p-cups", "p-shelf"].map((p) => <Photo key={p} name={p} sm className="frame absolute inset-0 size-full" />)}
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
