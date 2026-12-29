"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { motionOn } from "@/components/motion/motion";

/** Switches the lamps on, one photograph after another, when the set comes into view. Small animations run only while it is visible. */
export function Lights({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!, tiles = [...el.querySelectorAll<HTMLElement>(".tile")];
    const still = !motionOn();
    const timers: ReturnType<typeof setTimeout>[] = [];
    // each photograph watches for itself, so on a phone the lower ones wait until they are reached
    const lamps = new IntersectionObserver((es) => {
      es.filter((e) => e.isIntersecting).forEach((e, i) => {
        lamps.unobserve(e.target);
        // long pictures inside the screens are fetched only now
        e.target.querySelectorAll<SVGImageElement>("image[data-href]").forEach((i) => i.setAttribute("href", i.dataset.href!));
        timers.push(setTimeout(() => ((e.target as HTMLElement).dataset.lit = ""), still ? 0 : 160 + i * 230));
      });
    }, { threshold: 0.35 });
    const near = new IntersectionObserver(([e]) => el.toggleAttribute("data-near", e.isIntersecting));
    tiles.forEach((t) => lamps.observe(t));
    near.observe(el);
    return () => { lamps.disconnect(); near.disconnect(); timers.forEach(clearTimeout); };
  }, []);
  return <div ref={ref} data-lights="" className={className}>{children}</div>;
}
