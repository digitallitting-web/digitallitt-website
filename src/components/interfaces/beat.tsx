"use client";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { motionOn } from "@/components/motion/motion";
import { Clock, ClockContext, clamp, useClockEffect } from "./clock";
import { lead, stages } from "./convert";

/** Plays a demonstration interface once, from `a` to `b`, when it comes into view. Nothing is tied to the scroll position. */
export function Beat({ a, b, h, className = "", children }: { a: number; b: number; h?: number | string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const clock = useMemo(() => new Clock(), []);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current!, still = !motionOn();
    // never longer than five seconds, so nothing moves for long beside the text
    clock.load(a, b, clamp((b - a) * 9, 1.8, 5), still ? 1 : 0);
    let raf = 0, last = 0;
    const run = (now: number) => {
      clock.tick(Math.min(0.05, (now - last) / 1000));
      last = now;
      raf = clock.state === "playing" ? requestAnimationFrame(run) : 0;
    };
    const mount = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); mount.disconnect(); } }, { rootMargin: "60% 0px" });
    const start = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      start.disconnect();
      clock.play();
      last = performance.now();
      raf = requestAnimationFrame(run);
    }, { rootMargin: "0px 0px -18% 0px", threshold: 0.2 });
    mount.observe(el);
    if (!still) start.observe(el);
    return () => { mount.disconnect(); start.disconnect(); cancelAnimationFrame(raf); };
  }, [a, b, clock]);
  return <div ref={ref} aria-hidden className={className} style={{ height: h }}><ClockContext.Provider value={clock}>{near && children}</ClockContext.Provider></div>;
}

export const Phone = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`relative mx-auto h-[600px] w-[288px] overflow-hidden rounded-[44px] border-[7px] border-[#2a2933] bg-[#101016] shadow-[0_30px_80px_rgb(123_77_255/.28)] ${className}`}>{children}</div>
);
/** the lead steps down the pipeline */
export function Pipeline() {
  const ref = useRef<HTMLOListElement>(null);
  useClockEffect((t) => {
    const k = clamp((t - 12.05) / 0.75) * 5;
    ref.current?.querySelectorAll<HTMLElement>("li").forEach((li, i) => li.toggleAttribute("data-on", i <= Math.round(k)));
    const c = ref.current?.querySelector<HTMLElement>(".run");
    if (c) c.style.transform = `translateY(${k * 100}%)`;
  });
  return (
    <ol ref={ref} className="relative">
      <span className="run pointer-events-none absolute inset-x-0 top-0 z-10 block h-[58px] pl-9"><span className="flex h-[46px] items-center justify-between rounded-xl bg-gradient-to-r from-violet to-[#3f6cff] px-4 text-[15px] font-bold text-white shadow-[0_10px_34px_rgb(123_77_255/.6)]">{lead.name}<span className="font-semibold opacity-90">{lead.want}</span></span></span>
      {stages.map((s) => (
        <li key={s} className="group relative flex h-[58px] items-start pl-9 pt-3 text-[16px] font-semibold text-mute data-[on]:text-soft">
          <span className="absolute left-[7px] top-0 h-full w-0.5 bg-white/12 group-last-of-type:h-5 group-data-[on]:bg-violet" /><span className="absolute left-0 top-[15px] size-4 rounded-full border-[3px] border-obsidian bg-char-3 group-data-[on]:bg-violet-lit" />{s}
        </li>
      ))}
    </ol>
  );
}

