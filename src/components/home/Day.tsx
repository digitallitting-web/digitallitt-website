"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Act } from "@/components/motion/Act";
import { motionOn, useMotion } from "@/components/motion/motion";
import { day } from "@/content/home";
import { menu } from "@/content/menu";
import type { SceneId } from "@/content/scenes";

const info = Object.fromEntries(menu.map((m) => [m.scene, m])) as Record<SceneId, (typeof menu)[number]>;
const last = day.length - 1;

/** What we do, as one day at a small shop. The line at the bottom is the time of day: drag it, or press one of its four moments. */
export function Day() {
  const [hour, setHour] = useState(0), [auto, setAuto] = useState(true), [near, setNear] = useState(false), on = useMotion();
  const box = useRef<HTMLDivElement>(null), raf = useRef(0), now = useRef(0), at = Math.round(hour);
  const go = (to: number) => {
    cancelAnimationFrame(raf.current);
    const from = now.current, t0 = performance.now(), ms = 700 + 500 * Math.abs(to - from);
    const step = (t: number) => {
      const k = motionOn() ? Math.min(1, (t - t0) / ms) : 1;
      now.current = from + (to - from) * (k * k * (3 - 2 * k)); setHour(now.current);
      if (k < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  // the later hours are fetched when the section comes close
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "60% 0px" });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  // the day passes once by itself while the section is on screen, and stops for good at the first touch
  useEffect(() => {
    if (!auto || !on || at === last) return;
    const t = setTimeout(function wait() { if (box.current?.closest("[data-act]")?.hasAttribute("data-on")) go(at + 1); else timer = setTimeout(wait, 400); }, 4600);
    let timer = t;
    return () => clearTimeout(timer);
  }, [auto, on, at]);
  const pick = (i: number) => { setAuto(false); go(i); };
  return (
    <Act id="services" labelledby="day-title" name="What we do" className="day">
      <div ref={box} className="day-box" data-hour={day[at].id}>
        {day.map((m, i) => (
          <div key={m.id} className={`day-sky day-${m.id}`} style={{ opacity: i === 0 ? 1 : Math.min(1, Math.max(0, hour - i + 1)) }} aria-hidden={i !== at}>
            {(i === 0 || near) && <Image src={`/photos/shop-${m.id}.webp`} alt={`${m.alt}. Computer-generated image.`} fill sizes="(min-width: 1024px) 100vw, 190vw" />}
          </div>
        ))}
        <div className="wrap day-in">
          <h2 id="day-title" className="day-label rise">What we do</h2>
          <div className="day-say">
            {day.map((m, i) => (
              <div key={m.id} data-now={i === at || undefined} inert={i !== at}>
                <h3 className="t-hero">{m.say}</h3>
                <p className="day-text">{m.text}</p>
                <ul className="day-links">{m.items.map((id) => <li key={id}><Link href={`/services/${info[id].slug}`}>{info[id].short}</Link></li>)}</ul>
              </div>
            ))}
          </div>
          <div className="day-time">
            <input type="range" min={0} max={last} step={0.01} value={hour} aria-label="Time of day" aria-valuetext={`${day[at].time}: ${day[at].say}`} style={{ "--p": hour / last } as React.CSSProperties}
              onPointerDown={() => { setAuto(false); cancelAnimationFrame(raf.current); }} onPointerUp={() => go(Math.round(now.current))}
              onChange={(e) => { setAuto(false); cancelAnimationFrame(raf.current); now.current = +e.target.value; setHour(now.current); }}
              onKeyDown={(e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); pick(Math.min(last, Math.max(0, at + d))); } }} />
            <ul>{day.map((m, i) => <li key={m.id}><button type="button" aria-pressed={i === at} onClick={() => pick(i)}>{m.tab}</button></li>)}</ul>
          </div>
        </div>
      </div>
    </Act>
  );
}
