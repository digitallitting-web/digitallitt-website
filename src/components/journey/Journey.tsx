"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/config/site";
import { chapters, LAST, type Chapter } from "@/content/chapters";
import { track } from "@/lib/analytics";
import { Arrow } from "@/components/ui/Arrow";
import { clamp, journey, step } from "./clock";
import { useMode } from "./ModeSwitch";
import { goToChapter, scroller, scrollTo, timeAt, TOTAL } from "./scroll";

const Stage = dynamic(() => import("./Stage"), { ssr: false });
const LiteScene = dynamic(() => import("./lite/LiteScene"), { ssr: false });

export function Journey() {
  const mode = useMode();
  const [failed, setFailed] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(true);
  const root = useRef<HTMLDivElement>(null);

  // scroll position -> chapter time
  useEffect(() => {
    if (mode !== "cinematic" || failed) return;
    gsap.registerPlugin(ScrollTrigger);
    const st = ScrollTrigger.create({
      trigger: root.current, start: "top top", end: "bottom bottom",
      onUpdate: (s) => (journey.target = timeAt(s.progress)),
      onRefresh: (s) => (journey.target = timeAt(s.progress)),
      onToggle: (s) => setActive(s.isActive || s.progress === 0),
    });
    journey.set(timeAt(st.progress));
    // links such as /#seo open the journey at that chapter
    const jump = () => { const i = chapters.findIndex((c) => `#${c.id}` === location.hash); if (i >= 0) goToChapter(i, undefined, true); };
    jump();
    addEventListener("hashchange", jump);
    let stop = () => {};
    // Lenis only softens the mouse wheel. The page still scrolls natively and nothing is ever locked.
    if (matchMedia("(pointer: fine)").matches) {
      import("lenis").then(({ default: Lenis }) => {
        const lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1, smoothWheel: true, anchors: { offset: -60 } });
        const tick = (time: number) => lenis.raf(time * 1000);
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(tick);
        scroller.lenis = lenis;
        stop = () => { gsap.ticker.remove(tick); lenis.destroy(); scroller.lenis = null; };
      });
    }
    return () => { st.kill(); stop(); removeEventListener("hashchange", jump); };
  }, [mode, failed]);

  // darkens the side the copy sits on, only while there is a bright scene behind it
  useEffect(() => journey.subscribe((t) => {
    const k = Math.max(step(t, 0.36, 0.52) * (1 - step(t, 1.93, 1.99)) * 0.84, step(t, 6.36, 6.46) * (1 - step(t, 6.86, 6.95)) * 0.86, step(t, 8.05, 8.2) * (1 - step(t, 8.9, 8.97)) * 0.72);
    root.current?.style.setProperty("--scrim", k.toFixed(3));
    root.current?.style.setProperty("--fin", step(t, 14.68, 14.85).toFixed(3));
  }), []);

  // how far people travel is the one number worth knowing about a page like this
  useEffect(() => {
    let far = -1;
    return journey.subscribe((t) => {
      const i = Math.min(LAST, Math.floor(t + 0.02));
      if (i > far && t > 0.2) { far = i; track("journey_chapter", { chapter: chapters[i].id, number: i + 1 }); }
    });
  }, []);

  const fail = useCallback((why: string) => {
    track("journey_fallback", { reason: why });
    delete document.documentElement.dataset.cinematic;
    setFailed(why);
    scrollTo(0, true);
  }, []);
  const cinematic = mode === "cinematic" && !failed;
  const lite = mode === "lite" || !!failed;

  return (
    <div id="journey" ref={root} className="relative" data-ready={ready || undefined}>
      <div className="j-view">
        <div className="j-stage">
          <picture>
            <source media="(max-aspect-ratio: 1/1)" srcSet="/photos/hero-portrait.webp" />
            <img src="/photos/hero.webp" alt="" fetchPriority="high" className="j-poster size-full object-cover" />
          </picture>
          {cinematic && <div className="j-canvas absolute inset-0"><Stage active={active} onReady={() => setReady(true)} onProgress={setProgress} onFail={fail} /></div>}
        </div>
        <div className="j-scrim" aria-hidden />
        {chapters.map((c, i) => <Copy key={c.id} c={c} i={i} cinematic={cinematic} visual={lite && i > 0 ? <LiteScene i={i} /> : i > 0 ? <div className="j-visual" /> : null} />)}
        {cinematic && !ready && <p role="status" className="absolute bottom-[calc(5.2vh+4.4rem)] right-[1.4rem] z-20 flex items-center gap-3 text-[15px] text-soft/85"><span className="block h-0.5 w-28 overflow-hidden rounded bg-white/15"><i className="lit-line block origin-left transition-transform duration-500" style={{ transform: `scaleX(${Math.max(0.06, progress)})` }} /></span>Lighting the street</p>}
        {cinematic && <Navigator />}
        {cinematic && <a href="#ecosystem" className="j-skip" onClick={() => track("journey_skip", { from: Math.floor(journey.t) + 1 })}>Skip Experience</a>}
      </div>
      <div className="j-track" style={{ height: `${(TOTAL - 1) * 100}vh` }} aria-hidden />
      {lite && <LiteBar />}
    </div>
  );
}

/** visible between a and b of each chapter; the first and last hold longer */
const windows = chapters.map((_, i) => (i === 0 ? [0.42, 0.5, 0.92, 0.98] : i === LAST ? [0.72, 0.84, 9, 10] : [0.05, 0.14, 0.9, 0.97]).map((x) => x + i) as [number, number, number, number]);

function Copy({ c, i, cinematic, visual }: { c: Chapter; i: number; cinematic: boolean; visual: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!cinematic) return;
    const paint = (el: HTMLElement | null, a: number, y: number) => {
      if (!el) return;
      el.style.opacity = a < 0.005 ? "0" : a.toFixed(3);
      el.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
      el.style.pointerEvents = a > 0.5 ? "auto" : "none";
    };
    const nodes = [ref.current, intro.current];
    const off = journey.subscribe((t) => {
      const w = windows[i], a = step(t, w[0], w[1]), b = step(t, w[2], w[3]);
      paint(ref.current, a * (1 - b), (1 - a) * 34 - b * 34);
      if (i === 0) { const o = step(t, 0.12, 0.3); paint(intro.current, 1 - o, -o * 50); }
    });
    return () => { off(); nodes.forEach((n) => n?.removeAttribute("style")); };
  }, [cinematic, i]);
  // tabbing into a chapter that is off screen brings it on screen
  const focus = () => { if (cinematic && Math.abs(journey.t - i - 0.4) > 0.6) goToChapter(i); };

  return (
    <section id={c.id} aria-labelledby={`${c.id}-title`} className={`j-chapter j-${c.align}`} onFocus={focus}>
      {i === 0 && (
        <div ref={intro} className="j-intro">
          <h1 className="t-hero max-w-[11ch] sm:max-w-none">{site.headline.split(". ").map((s, k) => <span key={k} className="block">{s}{k === 0 ? "." : ""}</span>)}</h1>
          <div className="j-intro-foot">
            <p className="max-w-[42ch] text-[1.12rem] leading-relaxed text-soft/90">{site.supporting}</p>
            <div className="j-intro-cta mt-6 flex flex-wrap items-center gap-3">
              <Link href="/contact" className="btn btn-primary" onClick={() => track("cta_click", { place: "hero", label: "Start Your Growth Journey" })}>Start Your Growth Journey</Link>
              <a href="#ecosystem" className="btn btn-ghost" onClick={() => track("journey_skip", { from: 0 })}>Skip Experience</a>
            </div>
          </div>
          <p className="j-cue"><span className="block h-10 w-0.5 overflow-hidden rounded bg-white/20"><i className="j-drip lit-line block h-full w-full" /></span>Scroll to transform your business.</p>
        </div>
      )}
      <div ref={ref} className="j-copy">
        <p className="j-count"><span className="tabular-nums">{String(i + 1).padStart(2, "0")}</span><i className="lit-line w-9" />{i === 0 || i === LAST ? c.service : <><span className="sr-only">of</span>{chapters.length}</>}</p>
        {i > 0 && i < LAST && <p className="font-display text-[1.28rem] font-semibold leading-tight tracking-tight text-violet-lit">{c.service}</p>}
        <h2 id={`${c.id}-title`} className="t-chapter">{c.title}</h2>
        <p className="lede max-w-[42ch] !text-soft/85">{c.body}</p>
        <p className="sr-only">{c.alt}</p>
        {c.slug && <Link href={`/services/${c.slug}`} className="link inline-flex w-fit items-center gap-2 text-soft" onClick={() => track("service_click", { place: "journey", service: c.slug! })}>Explore this service<span className="sr-only">: {c.service}</span><Arrow /></Link>}
        {i === LAST && (
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            <Link href="/contact" className="btn btn-primary" onClick={() => track("cta_click", { place: "journey_end", label: "Let's Grow Your Business" })}>Let&apos;s Grow Your Business</Link>
            <Link href="/services" className="btn btn-ghost">Explore Our Services</Link>
          </div>
        )}
        {c.note && <p className="j-note">{c.note}</p>}
      </div>
      {visual}
    </section>
  );
}

/** chapter navigation and scroll progress in one: a line of light with fifteen stops */
function Navigator() {
  const fill = useRef<HTMLElement>(null), box = useRef<HTMLElement>(null);
  const [at, setAt] = useState(0);
  useEffect(() => journey.subscribe((t) => {
    if (fill.current) fill.current.style.transform = `scaleY(${clamp(t / chapters.length)})`;
    setAt(Math.min(LAST, Math.floor(t + 0.02)));
  }), []);
  return (
    <nav ref={box} aria-label="Journey chapters" className="j-nav group">
      <span className="absolute inset-y-0 right-[5px] w-px bg-white/20" aria-hidden /><i ref={fill as React.RefObject<HTMLElement>} className="j-nav-fill" aria-hidden />
      <ol className="flex h-full flex-col justify-between">
        {chapters.map((c, i) => (
          <li key={c.id}>
            <button type="button" aria-current={i === at ? "step" : undefined} onClick={() => goToChapter(i)} className="j-stop">
              <span className="j-stop-label">{c.nav}</span><i className={i <= at ? "on" : ""} aria-hidden />
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function LiteBar() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    let id = 0;
    const run = () => {
      id = 0;
      const r = document.getElementById("journey")?.getBoundingClientRect();
      if (r && ref.current) { const p = clamp(-r.top / (r.height - innerHeight)); ref.current.style.transform = `scaleX(${p})`; ref.current.style.opacity = p > 0 && p < 1 ? "1" : "0"; }
    };
    const on = () => { id ||= requestAnimationFrame(run); };
    addEventListener("scroll", on, { passive: true });
    return () => { removeEventListener("scroll", on); cancelAnimationFrame(id); };
  }, []);
  return <i ref={ref} className="lit-line fixed inset-x-0 top-0 z-[60] block origin-left opacity-0" aria-hidden />;
}
