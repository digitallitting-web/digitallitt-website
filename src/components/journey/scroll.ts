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

const starts = chapters.reduce<number[]>((a, c) => [...a, a[a.length - 1] + c.length], [0]);
/** scroll length of the whole journey in viewport heights */
export const TOTAL = starts[chapters.length];

/** progress 0..1 through the journey -> chapter time */
export function timeAt(p: number) {
  const x = Math.min(1, Math.max(0, p)) * TOTAL;
  let i = 0;
  while (i < chapters.length - 1 && x >= starts[i + 1]) i++;
  return i + (x - starts[i]) / chapters[i].length;
}
export function progressAt(t: number) {
  const i = Math.min(chapters.length - 1, Math.floor(t));
  return (starts[i] + (t - i) * chapters[i].length) / TOTAL;
}

/** goes to a chapter in whichever version of the journey is on the page */
export function goToChapter(i: number, t = i + (i === 0 ? 0 : 0.24), immediate = false) {
  const root = document.getElementById("journey");
  if (!root) return;
  if (document.documentElement.dataset.cinematic === undefined) {
    const el = document.getElementById(chapters[i].id);
    if (el) scrollTo(el);
    return;
  }
  const top = root.getBoundingClientRect().top + scrollY;
  scrollTo(top + progressAt(t) * (root.offsetHeight - innerHeight), immediate);
}
