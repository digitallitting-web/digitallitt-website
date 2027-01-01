"use client";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Act } from "@/components/motion/Act";
import { Words } from "@/components/motion/Words";
import { useMotion } from "@/components/motion/motion";
import { clauses } from "@/content/home";

/** Why us: our terms in very small type, and a real magnifying glass to read them with. */
export function SmallPrint() {
  const [at, setAt] = useState(0), [auto, setAuto] = useState(true), on = useMotion(), box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!auto || !on) return;
    const t = setInterval(() => { if (box.current!.closest("[data-act]")!.hasAttribute("data-on")) setAt((i) => { if (i === clauses.length - 1) { setAuto(false); return i; } return i + 1; }); }, 3900);
    return () => clearInterval(t);
  }, [auto, on]);
  const pick = (i: number) => { setAuto(false); setAt(i); };
  // the glass follows the pointer to the nearest line
  const follow = (y: number) => { const r = box.current!.getBoundingClientRect(); pick(Math.min(clauses.length - 1, Math.max(0, Math.floor(((y - r.top) / r.height - .1) / .8 * clauses.length)))); };
  return (
    <Act id="why" labelledby="why-title" name="Why us" className="print on-light">
      <div className="wrap print-in">
        <div className="print-say">
          <p className="print-label rise">Why us</p>
          <h2 id="why-title" className="t-hero"><Words>Read our small print.</Words></h2>
          <p className="print-lede rise" style={{ "--d": 260 } as CSSProperties}>Small print is usually there to be missed. We hold a magnifying glass to ours.</p>
          <div className="print-tabs rise" style={{ "--d": 380 } as CSSProperties} role="group" aria-label="Choose a line to read">{clauses.map((c, i) => <button key={c.tab} type="button" aria-pressed={i === at} aria-controls={`clause-${i}`} onClick={() => pick(i)}>{c.tab}</button>)}</div>
        </div>
        <div ref={box} className="paper" style={{ "--at": at, "--n": clauses.length } as CSSProperties} onPointerMove={(e) => { if (e.pointerType === "mouse") follow(e.clientY); }} onPointerDown={(e) => follow(e.clientY)}>
          <div className="paper-sheet" aria-hidden><b>Terms</b>{clauses.map((c, i) => <p key={c.tab}>{i + 1}. {c.say} {c.text}</p>)}<i /></div>
          <div className="loupe">
            <div className="loupe-glass">
              <ol>{clauses.map((c, i) => <li key={c.tab} id={`clause-${i}`} data-now={i === at || undefined}><h3>{c.say}</h3><p>{c.text}</p></li>)}</ol>
            </div>
            <Image src="/photos/lens.webp" alt="" width={900} height={900} sizes="(min-width: 1024px) 52vw, 110vw" />
          </div>
        </div>
      </div>
    </Act>
  );
}
