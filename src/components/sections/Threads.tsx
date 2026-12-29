"use client";
import { useEffect, useRef } from "react";
import { threadColors } from "@/content/segments";
import { mix, smooth, useFrame } from "@/components/motion/motion";

const N = 44;

/** Six threads in a knot, one for every supplier a business usually has. They pull straight into one set of lines. The pointer can pluck them. */
export function Threads({ className }: { className: string }) {
  const ref = useRef<SVGSVGElement>(null), hand = useRef({ x: -9, y: -9 }), k = useRef(0);
  useEffect(() => {
    const el = ref.current!, move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); hand.current = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; };
    const out = () => { hand.current = { x: -9, y: -9 }; };
    el.addEventListener("pointermove", move); el.addEventListener("pointerleave", out);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", out); };
  }, []);
  useFrame(ref, (t, dt) => {
    k.current = dt ? smooth(t, 0.9, 4.2) : 1;
    ref.current!.childNodes.forEach((p, i) => {
      const y1 = (i + 0.5) / 6;
      let d = "";
      for (let j = 0; j <= N; j++) {
        const u = j / N, settle = smooth(u, 0.45, 0.98), loose = mix(1, 0.34, k.current) * (1 - settle), a = u * 9 + i * 2.1;
        const knotX = 0.33 + 0.25 * Math.sin(a * 1.15 + t * 0.35 + i) + 0.05 * Math.sin(a * 2.7), knotY = 0.5 + 0.36 * Math.cos(a * 0.92 + i * 1.3 + t * 0.28) + 0.07 * Math.sin(a * 2.3);
        // once pulled straight, the threads keep a small breath of movement
        let x = mix(u, knotX, loose), y = mix(mix(0.5 + (y1 - 0.5) * 0.35, y1, smooth(u, 0.05, 0.8)), knotY, loose) + 0.012 * Math.sin(u * 7 + t * 1.4 + i) * (1 - settle);
        const dx = x - hand.current.x, dy = y - hand.current.y, q = Math.hypot(dx, dy);
        if (q < 0.16) y += Math.sign(dy || 1) * (0.16 - q) * 0.5 * (1 - settle);
        x = Math.min(1, x);
        d += `${j ? "L" : "M"}${(x * 1000).toFixed(1)} ${(y * 1000).toFixed(1)}`;
      }
      (p as SVGPathElement).setAttribute("d", d);
    });
  }, 6);
  return <svg ref={ref} aria-hidden viewBox="0 0 1000 1000" preserveAspectRatio="none" className={`threads ${className}`}>{threadColors.map((c) => <path key={c} stroke={c} strokeLinejoin="round" />)}</svg>;
}
