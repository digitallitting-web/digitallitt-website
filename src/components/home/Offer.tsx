"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Act } from "@/components/motion/Act";
import { motionOn } from "@/components/motion/motion";
import { menu } from "@/content/menu";
import { offer, tints } from "@/content/home";
import type { SceneId } from "@/content/scenes";

const info = Object.fromEntries(menu.map((m) => [m.scene, m])) as Record<SceneId, (typeof menu)[number]>;

/** All thirteen services, readable in ten seconds. Pointing at one gives the screen its colour and shows its picture. */
export function Offer() {
  const [at, setAt] = useState<SceneId | null>(null), box = useRef<HTMLDivElement>(null), pic = useRef<HTMLDivElement>(null), goal = useRef({ x: 0, y: 0 });
  // the picture follows the pointer with a little weight
  useEffect(() => {
    if (!at) return;
    let raf = 0; const el = pic.current!, p = { x: goal.current.x, y: goal.current.y };
    const run = () => { const k = motionOn() ? 0.14 : 1; p.x += (goal.current.x - p.x) * k; p.y += (goal.current.y - p.y) * k; el.style.translate = `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`; raf = requestAnimationFrame(run); };
    run();
    return () => cancelAnimationFrame(raf);
  }, [at]);
  const place = (x: number, y: number) => { const r = box.current!.getBoundingClientRect(), half = 130; goal.current = { x: Math.min(r.width - half - 16, Math.max(half + 16, x - r.left + 40)), y: y - r.top + (y - r.top > r.height * 0.52 ? -175 : 175) }; };
  let n = 0;
  return (
    <Act id="services" labelledby="offer-title" name="What we do" className="offer on-light" style={at ? { "--bg": tints[at][0], "--ink": tints[at][1] } as CSSProperties : undefined}>
      <div ref={box} className="offer-box" data-at={at ?? undefined} onPointerMove={(e) => { if (e.pointerType === "mouse") place(e.clientX, e.clientY); }}>
        <div className="wrap">
          <h2 id="offer-title" className="offer-label">What we do</h2>
          <div className="offer-text">
            {offer.map((o) => (
              <p key={o.lead}>{o.lead}{" "}
                {o.items.map(([id, word], i) => (
                  <span key={id}>{i > 0 && (i === o.items.length - 1 ? " and " : ", ")}
                    <Link href={`/services/${info[id].slug}`} data-id={id} data-now={at === id || undefined} style={{ "--i": n++ } as CSSProperties}
                      onPointerEnter={(e) => { if (e.pointerType === "mouse") { place(e.clientX, e.clientY); setAt(id); } }} onPointerLeave={() => setAt(null)}
                      onFocus={(e) => { if (!e.currentTarget.matches(":focus-visible")) return; const r = e.currentTarget.getBoundingClientRect(); place(r.right, r.top + r.height / 2); setAt(id); }} onBlur={() => setAt(null)}>
                      <span className="offer-word whitespace-nowrap"><span className="offer-pic" aria-hidden><Image src={`/scenes/${id}.webp`} alt="" width={96} height={96} /></span>{word.split(" ")[0]}</span>{word.includes(" ") && <span className="offer-word">{word.slice(word.indexOf(" "))}</span>}</Link></span>
                ))}.
              </p>
            ))}
          </div>
          <p className="offer-foot" aria-hidden={!at || undefined}>{at ? `${info[at].line}.` : <><span className="max-lg:hidden">Point at a service to see it, or open one for the details.</span><span className="lg:hidden">Tap a service for the details.</span></>}</p>
        </div>
        <div ref={pic} className="offer-float" aria-hidden>{at && <Image key={at} src={`/scenes/${at}.webp`} alt="" width={520} height={520} />}</div>
      </div>
    </Act>
  );
}
