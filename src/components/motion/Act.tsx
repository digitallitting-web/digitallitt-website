"use client";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/** A section that knows when it is on screen: `data-seen` stays once it has been reached, `data-on` only while it is visible. The styles do the rest. */
export function Act({ children, id, labelledby, className = "", enter, name, style }: { children: ReactNode; id?: string; labelledby: string; className?: string; /** how the section arrives */ enter?: string; /** short name for the page guide */ name: string; style?: CSSProperties }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const io = new IntersectionObserver(([e]) => {
      el.toggleAttribute("data-on", e.isIntersecting);
      if (e.isIntersecting) el.dataset.seen = "";
    }, { rootMargin: "-22% 0px -22% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <section ref={ref} id={id} aria-labelledby={labelledby} data-act={name} data-enter={enter} className={className} style={style}>{children}</section>;
}
