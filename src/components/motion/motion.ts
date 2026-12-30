"use client";
import { useEffect, useRef, useSyncExternalStore, type RefObject } from "react";

/**
 * One switch for everything that moves. The class `motion` on <html> is set before first paint unless the visitor's system
 * asks for reduced motion or they paused it here before. Without it every segment simply shows its finished state.
 */
const root = () => document.documentElement;
const listeners = new Set<() => void>();
const subscribe = (f: () => void) => { listeners.add(f); return () => void listeners.delete(f); };
export const motionOn = () => root().classList.contains("motion");
export function toggleMotion() {
  const on = root().classList.toggle("motion");
  try { localStorage.setItem("motion", on ? "on" : "off"); } catch {}
  listeners.forEach((f) => f());
}
export const useMotion = () => useSyncExternalStore(subscribe, motionOn, () => true);

/** calls `fn` with the seconds since the element was first seen, on every frame while it is in view; `still` is the moment to show when nothing may move */
export function useFrame(ref: RefObject<Element | null>, fn: (t: number, dt: number) => void, still: number) {
  const latest = useRef(fn), on = useMotion();
  useEffect(() => { latest.current = fn; });
  useEffect(() => {
    if (!on) {
      // drawn again whenever the size changes, because that empties a canvas
      const ro = new ResizeObserver(() => { if (ref.current) latest.current(still, 0); });
      ro.observe(ref.current!);
      return () => ro.disconnect();
    }
    let raf = 0, last = 0, t = 0;
    const run = (now: number) => {
      if (!ref.current) return; // the page was left and is not tidied up yet
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now; t += dt;
      latest.current(t, dt);
      raf = requestAnimationFrame(run);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(run); }
    }, { threshold: 0.2 });
    io.observe(ref.current!);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [on, ref, still]);
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const smooth = (v: number, a = 0, b = 1) => { const x = clamp((v - a) / (b - a)); return x * x * (3 - 2 * x); };
