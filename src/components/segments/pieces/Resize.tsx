"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { demo } from "@/config/site";
import { useMotion } from "@/components/motion/motion";
import { Icon, Mark, Photo } from "@/components/interfaces/parts";

const wide = [{ name: "Desktop", w: 100, px: 1280 }, { name: "Tablet", w: 56, px: 768 }, { name: "Phone", w: 27, px: 390 }];
/** on a phone the whole window is drawn at half size, so all three layouts still show */
const small = [wide[0], { ...wide[1], w: 62 }, { ...wide[2], w: 38 }];

/** One real responsive page: it lays itself out again for whatever width the window has. */
const Page = () => (
  <div className="mini">
    <div className="mini-hero">
      <Photo name="p-hero" className="mini-photo" />
      <div className="mini-nav"><span className="flex items-center gap-[.4em] font-display text-[1.25em]"><Mark className="size-[1em]" />{demo.name}</span><span className="mini-links"><b>Shop</b><b>Workshops</b><b>Visit</b></span><Icon name="menu" className="mini-menu size-[1.4em]" /></div>
      <div className="mini-text"><p className="font-display">Made slowly.<br />Used daily.</p><span>Shop the collection</span></div>
    </div>
    <div className="mini-grid">{([["p-vase", "Bottle vase"], ["p-moon", "Moon jar"], ["p-cups", "Stacking cups"], ["p-table", "Table set"]]).map(([p, n]) => <div key={p}><Photo name={p} sm className="min-h-0 w-full flex-1 rounded-[.5em]" /><b>{n}</b></div>)}</div>
  </div>
);

/** A browser window that is pulled from desktop to phone and back. Visitors can take the handle. */
export default function Resize() {
  const ref = useRef<HTMLDivElement>(null), on = useMotion(), [sizes] = useState(() => (innerWidth < 640 ? small : wide)), least = sizes[2].w;
  const [w, setW] = useState(100), [held, setHeld] = useState(false), [mine, setMine] = useState(false);
  useEffect(() => {
    if (mine || !on) return;
    const t = setInterval(() => {
      if (!ref.current!.closest("section")!.hasAttribute("data-on")) return;
      setW((v) => { const i = sizes.findIndex((s) => s.w === v); return sizes[(i + 1) % 3].w; });
    }, 2900);
    return () => clearInterval(t);
  }, [mine, on, sizes]);
  const pull = (x: number) => { const r = ref.current!.getBoundingClientRect(); setW(Math.min(100, Math.max(least, ((x - r.left - r.width / 2) / r.width) * 200))); };
  const near = sizes.reduce((a, s) => (Math.abs(s.w - w) < Math.abs(a.w - w) ? s : a));
  return (
    <div className="resize">
      <div ref={ref} className="resize-room">
        <div className="resize-scale"><div className="resize-win" data-held={held || undefined} data-size={near.name} style={{ "--w": w } as CSSProperties}>
          <div aria-hidden className="resize-bar"><i /><i /><i /><span>{demo.domain}</span></div>
          <div aria-hidden className="resize-body"><Page /></div>
          <button type="button" role="slider" aria-label="Width of the example website" aria-valuemin={least} aria-valuemax={100} aria-valuenow={Math.round(w)} aria-valuetext={near.name} className="resize-handle"
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setHeld(true); setMine(true); }}
            onPointerMove={(e) => held && pull(e.clientX)} onPointerUp={() => setHeld(false)} onPointerCancel={() => setHeld(false)}
            onKeyDown={(e) => { const d = { ArrowLeft: -6, ArrowRight: 6 }[e.key]; if (d) { e.preventDefault(); setMine(true); setW((v) => Math.min(100, Math.max(least, v + d))); } }}><i /></button>
        </div></div>
      </div>
      <div role="group" aria-label="Screen size" className="resize-sizes">{sizes.map((s) => <button key={s.name} type="button" aria-pressed={near.name === s.name} onClick={() => { setMine(true); setW(s.w); }}>{s.name}</button>)}<span aria-hidden className="tabular-nums">{Math.round(near.px * (w / near.w))} px</span></div>
    </div>
  );
}
