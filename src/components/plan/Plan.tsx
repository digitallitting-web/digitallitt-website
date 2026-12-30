"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useMotion } from "@/components/motion/motion";
import { Arrow } from "@/components/ui/Arrow";
import { menu, menuBySlug } from "@/content/menu";
import type { SceneId } from "@/content/scenes";
import { goals, segments } from "@/content/segments";
import { track } from "@/lib/analytics";

/** where every service hangs in the dark room, in percent: 4 + 5 + 4 on wide screens, 3 + 2 + 3 + 2 + 3 on phones. Neighbours in a plan stay close. */
const wide: Record<SceneId, [number, number]> = { strategy: [20, 17], branding: [40, 13], website: [60, 17], content: [80, 13], local: [10, 47], seo: [30, 50], analytics: [50, 46], management: [70, 50], marketing: [90, 46], crm: [20, 82], leads: [40, 79], conversion: [60, 83], performance: [80, 79] };
const tall: Record<SceneId, [number, number]> = { strategy: [17, 9], branding: [50, 7], content: [83, 9], website: [33.5, 28], management: [66.5, 28], seo: [17, 48], leads: [50, 47], marketing: [83, 48], local: [33.5, 68], conversion: [66.5, 68], analytics: [17, 88], crm: [50, 87], performance: [83, 88] };

/** a soft line through the chosen lamps */
const wire = (pts: [number, number][]) => pts.map(([x, y], i) => {
  if (!i) return `M${x} ${y}`;
  const [a, b] = pts[i - 1], my = (b + y) / 2 + (Math.abs(b - y) < 8 ? 9 : 0);
  return `C${a + (x - a) * 0.25} ${my} ${a + (x - a) * 0.75} ${my} ${x} ${y}`;
}).join("");

/** Thirteen services hang as unlit lamps. Choose what you want, and the ones we would switch on light up in order. */
export function Plan({ h: H = "h2", trail }: { h?: "h2" | "h1"; trail?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null), on = useMotion();
  const [at, setAt] = useState(0), [mine, setMine] = useState(false), [seen, setSeen] = useState(false);
  const path = goals[at].path, L = H === "h1" ? "h2" : "h3";
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { ref.current!.toggleAttribute("data-on", e.isIntersecting); if (e.isIntersecting) setSeen(true); }, { threshold: 0.3 });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (mine || !on || !seen) return;
    const t = setInterval(() => { if (ref.current!.hasAttribute("data-on")) setAt((v) => (v + 1) % goals.length); }, 5200);
    return () => clearInterval(t);
  }, [mine, on, seen]);
  useEffect(() => {
    // on a phone the wishes are one swiped row: keep the chosen one in sight without moving the page
    const row = ref.current!.querySelector<HTMLElement>(".plan-goals")!, b = row.children[at] as HTMLElement;
    if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: b.offsetLeft - 24, behavior: on ? "smooth" : "auto" });
  }, [at, on]);
  const slugs = path.map((id) => segments[id].slug), names = slugs.map((s) => menuBySlug(s)!.short);
  return (
    <div ref={ref} className="plan" data-seen={seen || undefined}>
      <div className="plan-ask">
        {trail && <div className="mb-3">{trail}</div>}
        <H id="plan-title"><span className="seg-label">Digital marketing services<span className="sr-only">: </span></span><span className="t-1 mt-2 block">What would you like to happen?</span></H>
        <p className="lede mt-3 max-w-[40ch]">Pick a wish. The services we would switch on for it light up, in the order we would do them.</p>
        <ul className="plan-goals" onPointerDown={() => setMine(true)}>
          {goals.map((g, i) => <li key={g.want}><button type="button" aria-pressed={i === at} onClick={() => { setMine(true); setAt(i); track("plan_goal", { goal: g.want }); }}>{g.want}</button></li>)}
        </ul>
        <p className="plan-sum" aria-live={mine ? "polite" : "off"}><b>Your order:</b> {names.join(", then ")}.</p>
        <Link href={`/contact?services=${slugs.join(",")}`} className="btn btn-primary mt-4" onClick={(e) => {
          const c = document.getElementById("contact");
          track("plan_talk", { goal: goals[at].want });
          if (!c) return;
          e.preventDefault();
          dispatchEvent(new CustomEvent("plan", { detail: slugs }));
          c.scrollIntoView();
        }}>Talk about this plan <Arrow /></Link>
      </div>
      <div className="plan-room">
        {([["plan-wire wide", wide], ["plan-wire tall", tall]] as const).map(([c, pos]) => <svg key={c} aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className={c}><path key={at} d={wire(path.map((id) => pos[id]))} pathLength="1" vectorEffect="non-scaling-stroke" style={{ "--n": path.length } as CSSProperties} /></svg>)}
        <ul>
          {menu.map((m, i) => {
            const k = path.indexOf(m.scene), [x, y] = wide[m.scene], [tx, ty] = tall[m.scene];
            return (
              <li key={m.slug} data-s={m.scene} className="lampli" data-lit={k >= 0 || undefined} style={{ "--x": `${x}%`, "--y": `${y}%`, "--tx": `${tx}%`, "--ty": `${ty}%`, "--k": Math.max(0, k), "--i": i } as CSSProperties}>
                <span className="lamp-pic">
                  <Image src={`/scenes/${m.scene}-off.webp`} alt="" width={320} height={320} sizes="(min-width: 1024px) 160px, 100px" />
                  <Image src={`/scenes/${m.scene}.webp`} alt="" width={320} height={320} sizes="(min-width: 1024px) 160px, 100px" className="lit" />
                </span>
                {k >= 0 && <span key={`${at}`} className="lamp-no font-display"><span className="sr-only">Step </span>{k + 1}</span>}
                <L><Link href={`/services/${m.slug}`}>{m.short}{m.name !== m.short && <span className="sr-only">: {m.name}</span>}</Link></L>
                <p>{m.line}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
