"use client";
import { useRef } from "react";
import { clamp, mix, smooth, useFrame } from "@/components/motion/motion";
import { Icon, type IconName } from "@/components/interfaces/parts";

const notes: { title: string; icon: IconName; rows: [string, string][] }[] = [
  { title: "Business", icon: "target", rows: [["Best margin", "Vases, gift sets"], ["Capacity", "40 pieces a week"], ["Repeat buyers", "1 in 3"]] },
  { title: "Audience", icon: "user", rows: [["Who", "New homeowners"], ["Why", "Gifts, first proper table"], ["Barrier", "Never heard of us"]] },
  { title: "Competition", icon: "eye", rows: [["On the map", "5 of 6 nearby shops"], ["With a website", "4 of 6"], ["Gap", "Nobody shows the making"]] },
  { title: "Goals", icon: "bolt", rows: [["This quarter", "Be found locally"], ["Six months", "40% sold online"], ["Year one", "A second kiln"]] },
];
const stops = ["Identity", "Visibility", "Demand", "Automation"];

const Board = () => (
  <>
    <svg className="torch-wires" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none"><path d="M50 42C40 42 36 24 25 24M50 42C60 42 64 20 75 20M50 42C40 42 36 62 25 62M50 42C60 42 64 58 75 58" /><path className="route" d="M4 92C16 80 22 80 30 88S46 96 54 86 72 78 78 84 90 84 97 74" /></svg>
    <span className="torch-core">Your<br />Business</span>
    {notes.map((n, i) => (
      <div key={n.title} className="torch-note" data-i={i}>
        <p className="font-display flex items-center gap-2 text-[1.2em]"><Icon name={n.icon} className="size-[1.1em]" />{n.title}</p>
        <dl>{n.rows.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
      </div>
    ))}
    <ol className="torch-stops">{stops.map((s) => <li key={s}><i />{s}</li>)}</ol>
  </>
);

/** A dark room with the whole plan on the wall. A lamp searches it, then the lights come on. The pointer can hold the lamp. */
export default function Torch() {
  const ref = useRef<HTMLDivElement>(null), hand = useRef({ x: 50, y: 40, until: 0 });
  const at = useRef({ x: 20, y: 24, r: 16 });
  useFrame(ref, (t, dt) => {
    const c = t % 12, full = smooth(c, 4.6, 5.9) * (1 - smooth(c, 11.2, 12)), held = performance.now() < hand.current.until;
    const x = held ? hand.current.x : 50 + 33 * Math.sin(c * 1.05 - 1.4), y = held ? hand.current.y : 44 + 27 * Math.sin(c * 1.9 - 1), k = dt ? clamp(dt * (held ? 14 : 5)) : 1;
    const a = at.current;
    a.x = mix(a.x, x, k); a.y = mix(a.y, y, k); a.r = mix(16, 130, held ? 0 : dt ? full : 1);
    ref.current!.querySelectorAll<HTMLElement>(".lit, .torch-glow").forEach((l) => { l.style.cssText = `--lx:${a.x.toFixed(2)}%;--ly:${a.y.toFixed(2)}%;--lr:max(${a.r.toFixed(1)}cqw, 7rem)`; });
  }, 9);
  return (
    <div ref={ref} aria-hidden className="torch" onPointerMove={(e) => {
      if (e.pointerType !== "mouse") return;
      const r = ref.current!.getBoundingClientRect();
      hand.current = { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100, until: performance.now() + 1600 };
    }}>
      <div className="torch-board dim"><Board /></div>
      <div className="torch-board lit"><Board /></div>
      <span className="torch-glow" />
    </div>
  );
}
