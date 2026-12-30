"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { demo } from "@/config/site";
import { useMotion } from "@/components/motion/motion";

/** four identities for the same shop. `ink` is readable on `ground`, `second` on `paper`, `on` on `sign`. */
const skins = [
  { name: "Kiln", ground: "#ee5a2c", ink: "#190a04", paper: "#f6f1e7", second: "#16372e", spot: "#ee5a2c", sign: "#16372e", on: "#f6f1e7", dot: "#ee5a2c", face: "font-display" },
  { name: "Bottle", ground: "#14372d", ink: "#f3efe6", paper: "#e9f0dc", second: "#14372d", spot: "#7fb069", sign: "#9ccc7c", on: "#10291f", dot: "#f3efe6", face: "font-sans font-extrabold tracking-tight" },
  { name: "Lilac", ground: "#c9baff", ink: "#1b1140", paper: "#ffffff", second: "#4a25cf", spot: "#7b4dff", sign: "#4a25cf", on: "#ffffff", dot: "#c9baff", face: "font-display italic" },
  { name: "Butter", ground: "#f4c44e", ink: "#2b1a00", paper: "#fffaf0", second: "#a3261d", spot: "#e2492f", sign: "#a3261d", on: "#fff3d6", dot: "#f4c44e", face: "font-sans font-bold uppercase tracking-[.08em] !text-[.8em]" },
];

function Logo({ i }: { i: number }) {
  return (
    <svg viewBox="0 0 100 100" className="size-full" aria-hidden>
      {i === 0 && <><circle cx="50" cy="29" r="21" fill="var(--spot)" /><path d="M0 50h100a50 50 0 0 1-100 0z" fill="var(--mark)" /></>}
      {i === 1 && <><path d="M50 96C18 78 14 40 50 4c36 36 32 74 0 92Z" fill="var(--mark)" /><path d="M50 92V36M50 62 30 44M50 74l22-18" stroke="var(--spot)" strokeWidth="6" fill="none" strokeLinecap="round" /></>}
      {i === 2 && <><path d="M36 6h28v14c0 8 26 16 26 44a40 32 0 0 1-80 0c0-28 26-36 26-44z" fill="var(--mark)" /><circle cx="50" cy="62" r="13" fill="var(--spot)" /></>}
      {i === 3 && <>{[0, 45, 90, 135].map((a) => <rect key={a} x="42" y="2" width="16" height="96" rx="8" fill="var(--mark)" transform={`rotate(${a} 50 50)`} />)}<circle cx="50" cy="50" r="17" fill="var(--spot)" /></>}
    </svg>
  );
}
const Name = ({ i, className = "" }: { i: number; className?: string }) => <span className={`${skins[i].face} ${className}`}>{demo.name}</span>;

/** The whole screen changes identity: background, sign, bag, cards and app icon follow one choice. */
export default function Rebrand() {
  const ref = useRef<HTMLDivElement>(null), on = useMotion();
  const [at, setAt] = useState(0), [was, setWas] = useState(0), [mine, setMine] = useState(false);
  const pick = (i: number) => { if (i !== at) { setWas(at); setAt(i); } };
  const s = skins[at];
  useEffect(() => {
    const sec = ref.current!.closest("section")!;
    sec.style.setProperty("--ink", s.ink);
    sec.style.setProperty("--ink-2", s.ink);
    sec.style.setProperty("--accent", s.ink);
    sec.style.setProperty("--on-ink", s.ground);
  }, [s]);
  useEffect(() => {
    if (mine || !on) return;
    const t = setInterval(() => { if (ref.current!.closest("section")!.hasAttribute("data-on")) { setWas(at); setAt((at + 1) % skins.length); } }, 3600);
    return () => clearInterval(t);
  }, [at, mine, on]);
  return (
    <div ref={ref} className="skin" style={{ "--paper": s.paper, "--second": s.second, "--sign": s.sign, "--on-sign": s.on, "--mark": s.second, "--spot": s.spot, "--ground2": s.ground, "--inkc": s.ink } as CSSProperties}>
      <span aria-hidden className="skin-bg" style={{ background: skins[was].ground }} />
      <span aria-hidden key={at} className="skin-bg skin-new" style={{ background: s.ground, "--at": at } as CSSProperties} />
      <div aria-hidden className="kit">
        <div className="kit-sign"><span className="size-[1.25em] shrink-0" style={{ "--mark": s.on, "--spot": s.dot } as CSSProperties}><Logo i={at} /></span><Name i={at} /></div>
        <div className="kit-bag"><i /><span className="block w-[46%]"><Logo i={at} /></span><Name i={at} className="mt-[.5em] text-[1em]" /></div>
        <div className="kit-card back"><span className="block w-[24%]" style={{ "--mark": s.on, "--spot": s.dot } as CSSProperties}><Logo i={at} /></span></div>
        <div className="kit-card front"><Name i={at} className="text-[1.15em]" /><span className="mt-auto block text-[.72em] font-semibold leading-snug opacity-80">Handmade homeware<br />{demo.street}</span></div>
        <div className="kit-app"><Logo i={at} /></div>
        <div className="kit-type"><span className={`${s.face} !text-[4.2em] leading-none !normal-case`}>Aa</span><span className="grid grid-cols-2 gap-[.4em]">{[s.ground, s.second, s.spot, s.paper].map((c, i) => <i key={i} className="size-[1.25em] rounded-full ring-1 ring-black/10" style={{ background: c }} />)}</span></div>
      </div>
      <div role="group" aria-label="Try another identity" className="skin-pick">
        {skins.map((k, i) => <button key={k.name} type="button" aria-pressed={i === at} onClick={() => { setMine(true); pick(i); }} className="skin-btn"><i style={{ background: k.ground }} />{k.name}</button>)}
      </div>
    </div>
  );
}
