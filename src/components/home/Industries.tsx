"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Act } from "@/components/motion/Act";
import { useMotion } from "@/components/motion/motion";
import { industries, inSentence } from "@/content/home";
import { menu } from "@/content/menu";
import type { SceneId } from "@/content/scenes";
import { Buildings } from "./Buildings";
import { paint } from "./paint";

const info = Object.fromEntries(menu.map((m) => [m.scene, m])) as Record<SceneId, (typeof menu)[number]>;
/** The trades we work for as a street. One building at a time is painted, and the text says what we would aim for there. */
export function Industries() {
  const [at, setAt] = useState(0), [auto, setAuto] = useState(true), on = useMotion(), street = useRef<HTMLDivElement>(null), now = industries[at];
  // the paint walks down the street once by itself, only while the section is on screen
  useEffect(() => {
    if (!auto || !on || at === industries.length - 1) return;
    const t = setInterval(() => { if (street.current!.closest("[data-act]")!.hasAttribute("data-on")) setAt((i) => Math.min(i + 1, industries.length - 1)); }, 3400);
    return () => clearInterval(t);
  }, [auto, on, at]);
  // on a phone the street follows
  useEffect(() => {
    const ul = street.current!, li = ul.querySelectorAll("li")[at];
    if (auto && at > 0 && ul.scrollWidth > ul.clientWidth + 4) ul.scrollTo({ left: li.offsetLeft - (ul.clientWidth - li.clientWidth) / 2, behavior: "smooth" });
  }, [at, auto]);
  const pick = (i: number) => { setAuto(false); setAt(i); };
  return (
    <Act id="industries" labelledby="ind-title" name="Who we work for" className="ind on-light" style={{ "--sky": paint[now.id][0] } as CSSProperties}>
      <Buildings />
      <div className="wrap ind-top">
        <h2 id="ind-title" className="ind-label">Industries we serve</h2>
        <div className="ind-say" key={now.id} id="ind-now">
          <h3 className="t-hero">{now.name}</h3>
          <p className="ind-aim">{now.aim}</p>
          <p className="ind-start">We would start with {now.start.map((id, i) => <span key={id}>{i > 0 && (i === now.start.length - 1 ? " and " : ", ")}<Link href={`/services/${info[id].slug}`}>{inSentence(id)}</Link></span>)}.</p>
        </div>
      </div>
      <div ref={street} className="street" style={{ "--n": at } as CSSProperties} onPointerDown={() => setAuto(false)}>
        <ul>
        {industries.map((x, i) => (
          <li key={x.id}>
            <button type="button" aria-pressed={i === at} aria-controls="ind-now" onClick={() => pick(i)} onPointerEnter={(e) => { if (e.pointerType === "mouse") pick(i); }}
              style={{ "--a": paint[x.id][1], "--b": paint[x.id][2], "--c": paint[x.id][3], "--i": i } as CSSProperties}>
              <span className="plot" aria-hidden><svg viewBox="0 0 240 320" className="plain"><use href={`#b-${x.id}`} /></svg><svg viewBox="0 0 240 320" className="painted"><use href={`#b-${x.id}`} /></svg></span>
              <span className="plate"><span>{x.name.split(" ").map((w, k) => <span key={k}>{k > 0 && " "}<span className="whitespace-nowrap">{w}</span></span>)}</span></span>
            </button>
          </li>
        ))}
        </ul>
        <i className="street-dot" aria-hidden />
      </div>
    </Act>
  );
}
