"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

/** The model fills a wide screen. On a phone it is wider than the screen, starts at Charminar and can be pushed sideways, by finger or with the arrow keys. */
export function Panorama({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null), [wide, setWide] = useState(false), [ready, setReady] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    el.scrollLeft = el.scrollWidth * 0.42 - el.clientWidth / 2;
    const look = new ResizeObserver(() => setWide(getComputedStyle(el).overflowX === "auto" && el.scrollWidth > el.clientWidth + 1));
    look.observe(el);
    // the names wait for the picture
    const img = el.querySelector("img")!, show = () => setReady(true);
    if (img.complete && img.naturalWidth) show(); else img.addEventListener("load", show, { once: true });
    return () => { look.disconnect(); img.removeEventListener("load", show); };
  }, []);
  return <div ref={ref} className="pano" data-ready={ready || undefined} {...(wide && { tabIndex: 0, role: "group", "aria-label": "Model of Hyderabad, scrolls sideways" })}><div className="pano-pic">{children}</div></div>;
}
