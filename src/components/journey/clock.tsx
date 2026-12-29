"use client";
import gsap from "gsap";
import { createContext, useContext, useEffect, useLayoutEffect, useRef, type RefObject } from "react";

/**
 * One number drives every scene: `t`, measured in chapters (4.5 = halfway through chapter five). Every animation is a pure
 * function of it. A section loads its part of the clock with `load` and plays it in real time; scrolling never moves it.
 */
type Cue = { from: number; to: number; tl: gsap.core.Timeline; at: number };
export type PlayState = "ready" | "playing" | "paused" | "done";

/** constant speed with a soft start and a softer landing, so people walk at an even pace */
const IN = 0.08, OUT = 0.2, V = 1 / (1 - (IN + OUT) / 2);
const pace = (u: number) => (u < IN ? (V * u * u) / (2 * IN) : u < 1 - OUT ? V * (u - IN / 2) : 1 - (V * (1 - u) * (1 - u)) / (2 * OUT));

export class Clock {
  t = 0;
  /** chapters per second, smoothed */
  speed = 0;
  state: PlayState = "ready";
  /** how much of the loaded part has played, 0..1 */
  played = 0;
  private part = { from: 0, to: 0, seconds: 1 };
  private cues = new Set<Cue>();
  private subs = new Set<(t: number) => void>();
  private watchers = new Set<() => void>();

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
  /** called whenever playback starts, stops or finishes */
  watch = (fn: () => void) => {
    this.watchers.add(fn);
    return () => void this.watchers.delete(fn);
  };
  private run(c: Cue) {
    const p = Math.min(1, Math.max(0, (this.t - c.from) / (c.to - c.from)));
    if (p === c.at) return;
    c.at = p;
    c.tl.progress(p);
  }
  private become(s: PlayState) {
    if (s === this.state) return;
    this.state = s;
    this.watchers.forEach((f) => f());
  }
  set(t: number) {
    if (t === this.t) return;
    this.t = t;
    this.cues.forEach((c) => this.run(c));
    this.subs.forEach((f) => f(t));
  }
  /** stands at `played` of the way through a part, without playing it yet */
  load(from: number, to: number, seconds: number, played = 0) {
    this.part = { from, to, seconds };
    this.played = played;
    this.speed = 0;
    this.set(from + (to - from) * pace(played));
    this.become(played >= 1 ? "done" : "ready");
  }
  play() {
    if (this.state !== "done") this.become("playing");
  }
  toggle() {
    if (this.state === "done") this.played = 0;
    this.become(this.state === "playing" ? "paused" : "playing");
  }
  tick(dt: number) {
    const before = this.t;
    if (this.state === "playing") {
      const { from, to, seconds } = this.part;
      this.played = Math.min(1, this.played + dt / seconds);
      this.set(from + (to - from) * pace(this.played));
      if (this.played >= 1) this.become("done");
    }
    this.speed += (Math.max(0, this.t - before) / Math.max(dt, 0.001) - this.speed) * (1 - Math.exp(-dt * 10));
  }
}

export const journey = new Clock();
// lets tests and the browser console jump to any moment of the section on screen: __journey.set(4.5)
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
