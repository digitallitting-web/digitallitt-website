"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, type CSSProperties } from "react";
import { MotionSwitch } from "@/components/motion/MotionSwitch";
import { Words } from "@/components/motion/Words";
import { motionOn, useFrame } from "@/components/motion/motion";
import { AskButton } from "@/components/assistant/AskButton";
import { site } from "@/config/site";
import { acts, LENGTH, OPENING, paint, SWELL, TOTAL, type Pen } from "./film";
import { Scenery, Toppings } from "./Scenery";
import "./banner.css";

const last = acts.length - 1;
const colours = (i: number) => ({ "--bg": acts[i].bg, "--ink": acts[i].ink }) as CSSProperties;

/** The words of the banner. The second copy, in the colours of the next scene, is uncovered by the growing dot. */
function Copy({ real, onJump }: { real?: boolean; onJump?: (i: number) => void }) {
  return (
    <div className="bn-copy" aria-hidden={!real || undefined} inert={!real}>
      {real ? <h1 id="hero-title" className="bn-title"><Words>Your Business.</Words> <span className="block"><Words from={2}>Our Digital Universe.</Words></span></h1>
        : <p className="bn-title"><Words>Your Business.</Words> <span className="block"><Words from={2}>Our Digital Universe.</Words></span></p>}
      <p style={{ "--d": 480 } as CSSProperties} className="late bn-lede">{site.supporting}</p>
      <div style={{ "--d": 600 } as CSSProperties} className="late bn-buttons">
        <Link href="/contact" className="btn bn-main">Let&rsquo;s Talk</Link>
        <Link href="/services" className="btn bn-side">See our services</Link>
      </div>
      <ol className="bn-acts" aria-label="Scenes of the film">
        {acts.map((a, i) => <li key={a.id}><button type="button" onClick={() => onJump?.(i)}><i><b /></i><span>{a.name}</span></button></li>)}
      </ol>
    </div>
  );
}

export function Banner() {
  const root = useRef<HTMLElement>(null), shift = useRef(0), shown = useRef(-1), time = useRef(0);
  const size = useRef({ w: 1, h: 1, x: 0, y: 0, k: 1 }), parts = useRef(new Map<string, SVGElement>());

  const show = useCallback((T: number) => {
    const el = root.current!, now = ((T % TOTAL) + TOTAL) % TOTAL, i = Math.floor(now / LENGTH), s = now - i * LENGTH, next = (i + 1) % acts.length;
    const here = el.querySelector<HTMLElement>(".bn-here")!, then = el.querySelector<HTMLElement>(".bn-then")!;
    if (shown.current !== i) {
      shown.current = i;
      [[here, i], [then, next]].forEach(([l, n]) => { const a = acts[n as number]; (l as HTMLElement).style.setProperty("--bg", a.bg); (l as HTMLElement).style.setProperty("--ink", a.ink); });
      el.querySelectorAll<SVGElement>("[data-scene]").forEach((g) => g.toggleAttribute("data-live", g.dataset.scene === acts[i].id));
      el.querySelectorAll<HTMLElement>(".bn-acts").forEach((list) => [...list.children].forEach((li, n) => { (li as HTMLElement).style.setProperty("--p", n < i ? "1" : "0"); li.toggleAttribute("data-now", n === i); }));
    }
    const pen: Pen = (n) => { let e = parts.current.get(n); if (!e) parts.current.set(n, (e = el.querySelector<SVGElement>(`[data-k="${n}"]`)!)); return e; };
    const [dx, dy, dr] = paint(acts[i].id, s, pen), { w, h, x, y, k } = size.current;
    const X = x + dx * k, Y = y + dy * k, q = Math.min(1, Math.max(0, (s - LENGTH + SWELL) / SWELL)), far = Math.hypot(Math.max(X, w - X), Math.max(Y, h - Y)) + 4;
    // a short breath in, then it grows until it covers everything
    const R = Math.max(0, dr * k * (1 - 0.22 * Math.sin(Math.min(1, q * 3.2) * Math.PI))) + (far - dr * k) * q ** 2.6;
    then.style.clipPath = `circle(${R.toFixed(1)}px at ${X.toFixed(1)}px ${Y.toFixed(1)}px)`;
    el.querySelectorAll<HTMLElement>(".bn-acts").forEach((list) => (list.children[i] as HTMLElement).style.setProperty("--p", (s / LENGTH).toFixed(3)));
  }, []);

  useEffect(() => {
    const el = root.current!, stage = el.querySelector(".bn-stage")!;
    const fit = () => { if (!root.current) return; const a = el.getBoundingClientRect(), b = stage.getBoundingClientRect(); size.current = { w: a.width, h: a.height, x: b.left - a.left, y: b.top - a.top, k: b.width / 1000 }; show(time.current || OPENING + 1); };
    const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, [show]);
  useFrame(root, (t, dt) => { time.current = OPENING + t + shift.current; if (!dt && !motionOn()) time.current = OPENING + 1 + shift.current; show(time.current); }, 0);

  const jump = (i: number) => {
    const now = time.current % TOTAL;
    // with motion paused a scene is shown at the moment its picture is complete
    shift.current += i * LENGTH + (motionOn() ? 0 : 2.9) - now;
    if (!motionOn()) { time.current = i * LENGTH + 2.9; show(time.current); } else time.current += i * LENGTH - now;
  };
  return (
    <section id="start" aria-labelledby="hero-title" className="hero bn-hold">
      <div ref={root as never} className="bn">
        <div className="bn-layer bn-here" style={colours(last)}><Copy real onJump={jump} /></div>
        <Scenery />
        <div className="bn-layer bn-then" style={{ ...colours(0), clipPath: "circle(0)" }}><Copy /></div>
        <Toppings />
        <MotionSwitch className="bn-pause" />
      </div>
      <AskButton className="sr-only focus:not-sr-only" place="hero">Ask our assistant a question</AskButton>
    </section>
  );
}
