import type Lenis from "lenis";
import { chapters } from "@/content/chapters";

/** Lenis when it is running (mouse and trackpad), native smooth scrolling otherwise */
export const scroller: { lenis: Lenis | null } = { lenis: null };

export function scrollTo(target: number | HTMLElement, immediate = false) {
  if (scroller.lenis) return scroller.lenis.scrollTo(target, { immediate, duration: 1.6, lock: false });
  const calm = immediate || matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (typeof target === "number") window.scrollTo({ top: target, behavior: calm ? "auto" : "smooth" });
  else target.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
}

/** A full-screen section of the 3D journey and the part of the clock it plays. The first chapter has two: the headline, then its copy. */
export type Stop = { chapter: number; from: number; to: number; seconds: number };
export const stops: Stop[] = [
  { chapter: 0, from: 0, to: 0.13, seconds: 9 },
  ...chapters.map((c, i) => ({ chapter: i, from: i + c.play[0], to: i + c.play[1], seconds: c.play[2] })),
];
/** the section a chapter opens with */
const stopOf = (chapter: number) => (chapter ? chapter + 1 : 0);

/** scroll position inside the 3D journey, in sections: 3.5 is halfway between the fourth and the fifth */
export function position() {
  const root = document.getElementById("journey");
  return root ? -root.getBoundingClientRect().top / innerHeight : 0;
}
export const goToStop = (n: number, immediate = false) => scrollTo(scrollY + (n - position()) * innerHeight, immediate);

/** goes to a chapter in whichever version of the journey is on the page */
export function goToChapter(i: number, immediate = false) {
  if (document.documentElement.dataset.cinematic !== undefined) return goToStop(stopOf(i), immediate);
  const el = document.getElementById(chapters[i].id);
  if (el) scrollTo(el, immediate);
}

/**
 * Finishes a scroll that has nearly arrived, so a section comes to rest filling the screen. It only ever continues in the
 * direction the visitor was already going, only after a wheel or key press, and any new input takes over at once.
 */
export function settle() {
  let rest = position(), input = 0, raf = 0, y = 0, still = 0, since = 0;
  const touch = () => { input = performance.now(); };
  const stopped = () => {
    const x = position(), dir = Math.sign(x - rest);
    rest = x;
    if (!dir || since - input > 2000) return;
    const n = dir > 0 ? Math.ceil(x) : Math.floor(x), gap = Math.abs(n - x);
    if (n >= 0 && n <= stops.length && gap > 0.002 && gap < 0.42) scroller.lenis?.scrollTo(scrollY + (n - x) * innerHeight, { duration: 0.9, lock: false });
  };
  // at rest means several frames without movement, not just a pause: on a slow machine one frame can take that long
  const look = (now: number) => {
    if (scrollY !== y) { y = scrollY; still = 0; since = now; } else still++;
    if (still < 6 || now - since < 130) raf = requestAnimationFrame(look);
    else { raf = 0; stopped(); }
  };
  const on = () => { if (!raf) { still = 0; since = performance.now(); raf = requestAnimationFrame(look); } };
  addEventListener("wheel", touch, { passive: true });
  addEventListener("keydown", touch);
  addEventListener("scroll", on, { passive: true });
  return () => { cancelAnimationFrame(raf); removeEventListener("wheel", touch); removeEventListener("keydown", touch); removeEventListener("scroll", on); };
}
