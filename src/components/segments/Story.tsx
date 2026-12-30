"use client";
import { Children, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useMotion } from "@/components/motion/motion";
import { track } from "@/lib/analytics";
import "./story.css";

/**
 * One group of services on one screen, told like a story: swipe sideways, press a name, or let it move on by itself.
 * It moves on only while it is on screen and until somebody touches it, and stops at the last slide.
 */
export function Story({ id, name, text, tabs, children }: { id: string; name: string; text: string; tabs: string[]; children: ReactNode }) {
  const root = useRef<HTMLElement>(null), rail = useRef<HTMLDivElement>(null), [at, setAt] = useState(0), [auto, setAuto] = useState(true), on = useMotion();
  useEffect(() => {
    const el = root.current!, r = rail.current!;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute("data-on", e.isIntersecting), { rootMargin: "-40% 0px -40% 0px" });
    io.observe(el);
    const sync = () => setAt(Math.round(r.scrollLeft / (r.scrollWidth / r.children.length)));
    r.addEventListener("scroll", sync, { passive: true });
    return () => { io.disconnect(); r.removeEventListener("scroll", sync); };
  }, []);
  const go = (i: number) => { const r = rail.current!; r.scrollTo({ left: (r.children[i] as HTMLElement).offsetLeft, behavior: on ? "smooth" : "auto" }); };
  const stop = () => setAuto(false), slides = Children.toArray(children), running = auto && on;
  return (
    <section ref={root} id={id} aria-labelledby={`${id}-t`} className="story" data-auto={running || undefined}>
      <div className="wrap story-bar">
        <div><h2 id={`${id}-t`} className="t-2">{name}</h2><p>{text}</p></div>
        <ol aria-label={`Services in ${name}`}>
          {tabs.map((t, i) => (
            <li key={t} data-now={i === at || undefined} data-done={i < at || undefined}>
              <button type="button" aria-current={i === at || undefined} onClick={() => { stop(); go(i); track("story_tab", { service: t }); }}><i aria-hidden><b onAnimationEnd={() => { if (i < tabs.length - 1) go(i + 1); else stop(); }} /></i>{t}</button>
            </li>
          ))}
        </ol>
      </div>
      <div ref={rail} className="story-rail" style={{ "--n": slides.length } as CSSProperties} onPointerDown={stop} onKeyDown={stop} onFocus={stop} onWheel={(e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) stop(); }}>
        {slides.map((s, i) => <div key={i} className="story-slide">{s}</div>)}
      </div>
    </section>
  );
}
