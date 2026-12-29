"use client";
import gsap from "gsap";
import { createContext, useContext, useEffect, useLayoutEffect, useRef, type RefObject } from "react";

/**
 * One number drives the whole journey: `t`, measured in chapters (4.5 = halfway through chapter five).
 * Every animation is a pure function of it, which is what makes the film play backwards as cleanly as forwards.
 */
type Cue = { from: number; to: number; tl: gsap.core.Timeline; at: number };

export class Clock {
  t = 0;
  target = 0;
  /** chapters per second, smoothed; used for walk cycles and idle blending */
  speed = 0;
  private cues = new Set<Cue>();
  private subs = new Set<(t: number) => void>();

  addCue(from: number, to: number, tl: gsap.core.Timeline) {
    const cue: Cue = { from, to, tl, at: -1 };
    this.cues.add(cue);
    this.run(cue);
    return () => void this.cues.delete(cue);
  }
  subscribe(fn: (t: number) => void) {
    this.subs.add(fn);
    fn(this.t);
    return () => void this.subs.delete(fn);
  }
  private run(c: Cue) {
    const p = Math.min(1, Math.max(0, (this.t - c.from) / (c.to - c.from)));
    if (p === c.at) return;
    c.at = p;
    c.tl.progress(p);
  }
  private flush() {
    this.cues.forEach((c) => this.run(c));
    this.subs.forEach((f) => f(this.t));
  }
  set(t: number) {
    if (t === this.t) return;
    this.t = this.target = t;
    this.flush();
  }
  /** ease towards the scroll target; long jumps land quickly instead of replaying the film */
  tick(dt: number) {
    const d = this.target - this.t;
    if (Math.abs(d) < 0.0002) {
      this.speed *= Math.exp(-dt * 8);
      if (d !== 0) {
        this.t = this.target;
        this.flush();
      }
      return;
    }
    const before = this.t;
    this.t = Math.abs(d) > 1.6 ? this.target - Math.sign(d) * 0.35 : this.t + d * (1 - Math.exp(-dt * 7));
    this.speed += ((this.t - before) / Math.max(dt, 0.001) - this.speed) * (1 - Math.exp(-dt * 10));
    this.flush();
  }
}

export const journey = new Clock();
// lets tests and the browser console jump to any moment: __journey.set(4.5)
if (typeof window !== "undefined" && (process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_JOURNEY_DEBUG)) (window as unknown as { __journey: Clock }).__journey = journey;
export const ClockContext = createContext<Clock>(journey);
export const useClock = () => useContext(ClockContext);

/** Build a paused GSAP timeline whose progress follows the clock between two chapter positions. */
export function useCue<T extends HTMLElement>(ref: RefObject<T | null>, from: number, to: number, build: (tl: gsap.core.Timeline, $: (sel: string) => HTMLElement[], root: T) => void) {
  const clock = useClock();
  const fn = useRef(build);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let off = () => {};
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } });
      fn.current(tl, (s) => Array.from(el.querySelectorAll<HTMLElement>(s)), el);
      // a leading/trailing label guarantees progress 0..1 spans exactly 1 second of timeline
      tl.set({}, {}, 1);
      off = clock.addCue(from, to, tl);
    }, el);
    return () => {
      off();
      ctx.revert();
    };
  }, [clock, ref, from, to]);
}

export function useClockEffect(fn: (t: number) => void) {
  const clock = useClock();
  const f = useRef(fn);
  useEffect(() => clock.subscribe((t) => f.current(t)), [clock]);
}

/** counts inside a timeline: tl.add(count(el, 0, 12480), 0.2) */
export function count(el: Element | undefined, from: number, to: number, fmt: (v: number) => string = (v) => Math.round(v).toLocaleString("en-US"), duration = 0.5) {
  const o = { v: from };
  const paint = () => el && (el.textContent = fmt(o.v));
  return gsap.fromTo(o, { v: from }, { v: to, duration, ease: "power1.inOut", onUpdate: paint, onStart: paint });
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const ease = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
export const step = (t: number, a: number, b: number) => ease(ramp(t, a, b));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** rises between a and b, falls between c and d */
export const bell = (t: number, a: number, b: number, c: number, d: number) => step(t, a, b) * (1 - step(t, c, d));
