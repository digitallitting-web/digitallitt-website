"use client";
import gsap from "gsap";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { site } from "@/config/site";
import { chapters, LAST, type Chapter } from "@/content/chapters";
import { track } from "@/lib/analytics";
import { Arrow } from "@/components/ui/Arrow";
import { clamp, journey, mix, step } from "./clock";
import { deck } from "./deck";
import { useMode } from "./ModeSwitch";
import { goToChapter, position, scroller, scrollTo, settle, stops } from "./scroll";

const Stage = dynamic(() => import("./Stage"), { ssr: false });
const LiteScene = dynamic(() => import("./lite/LiteScene"), { ssr: false });

export function Journey() {
  const mode = useMode();
  const [failed, setFailed] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(true);
  const root = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null);
  const cinematic = mode === "cinematic" && !failed;
  const lite = mode === "lite" || !!failed;

  useEffect(() => {
    if (!cinematic) return;
    // links such as /#seo open the journey at that chapter
    const jump = () => { const i = chapters.findIndex((c) => `#${c.id}` === location.hash); if (i >= 0) goToChapter(i, true); };
    jump();
    addEventListener("hashchange", jump);
    // nothing is drawn while the journey is off screen
    const seen = new IntersectionObserver(([e]) => setActive(e.isIntersecting));
    seen.observe(root.current!);
    let stop = () => {};
    // Lenis only softens the mouse wheel. The page still scrolls natively and nothing is ever locked.
    if (matchMedia("(pointer: fine)").matches) {
      import("lenis").then(({ default: Lenis }) => {
        const lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1, smoothWheel: true, anchors: true });
        const tick = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        scroller.lenis = lenis;
        const calm = settle();
        stop = () => { calm(); gsap.ticker.remove(tick); lenis.destroy(); scroller.lenis = null; };
      });
    }
    return () => { seen.disconnect(); stop(); removeEventListener("hashchange", jump); };
  }, [cinematic]);

  // darkens the side the copy sits on, only while there is a bright scene behind it
  useEffect(() => journey.subscribe((t) => {
    const k = Math.max(step(t, 0.36, 0.52) * (1 - step(t, 1.93, 1.99)) * mix(0.84, 0.5, step(t, 1.5, 1.7)), step(t, 6.36, 6.46) * (1 - step(t, 6.86, 6.95)) * 0.86, step(t, 8.05, 8.2) * (1 - step(t, 8.9, 8.97)) * 0.72);
    stage.current?.querySelector<HTMLElement>(":scope > .j-scrim")?.style.setProperty("--scrim", k.toFixed(3));
  }), []);

  const fail = useCallback((why: string) => {
    track("journey_fallback", { reason: why });
    delete document.documentElement.dataset.cinematic;
    setFailed(why);
    scrollTo(0, true);
  }, []);

  return (
    <div id="journey" ref={root} className="relative" data-ready={ready || undefined}>
      <picture className="j-poster">
        <source media="(max-aspect-ratio: 1/1)" srcSet="/photos/hero-portrait.webp" />
        <img src="/photos/hero.webp" alt="" fetchPriority="high" className="size-full object-cover" />
      </picture>
      {cinematic && (
        <>
          <div ref={(el) => { stage.current = deck.stage = el; }} className="j-stage">
            <div className="j-canvas absolute inset-0"><Stage active={active} onReady={() => setReady(true)} onProgress={setProgress} onFail={fail} /></div>
            <div className="j-scrim" aria-hidden />
          </div>
          {stops.map((_, n) => <div key={n} ref={(el) => { if (el) deck.stills.set(n, el); return () => void deck.stills.delete(n); }} className="j-still" style={{ top: `${n * 100}vh` }} aria-hidden inert />)}
        </>
      )}
      {chapters.map((c, i) => <Section key={c.id} c={c} i={i} cinematic={cinematic} visual={lite && i > 0 ? <LiteScene i={i} /> : i > 0 ? <div className="j-visual" /> : null} />)}
      {cinematic && (
        <div className="j-rail">
          <div className="j-hud">
            {!ready && <p role="status" className="absolute bottom-[calc(5.2vh+4.4rem)] right-[1.4rem] flex items-center gap-3 text-[15px] text-soft/85"><span className="block h-0.5 w-28 overflow-hidden rounded bg-white/15"><i className="lit-line block origin-left transition-transform duration-500" style={{ transform: `scaleX(${Math.max(0.06, progress)})` }} /></span>Lighting the street</p>}
            <Navigator />
            <a href="#ecosystem" className="j-skip" onClick={() => track("journey_skip", { from: stops[Math.max(0, deck.live)].chapter + 1 })}>Skip Experience</a>
            {ready && <PlayButton />}
          </div>
        </div>
      )}
      {lite && <LiteBar />}
    </div>
  );
}

/** one section: the copy scrolls with the page and arrives when it is reached */
function Section({ c, i, cinematic, visual }: { c: Chapter; i: number; cinematic: boolean; visual: React.ReactNode }) {
  const copy = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = copy.current!;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      el.dataset.in = "";
      // how far people travel is the one number worth knowing about a page like this
      track("journey_chapter", { chapter: c.id, number: i + 1 });
      io.disconnect();
    }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, [c.id, i]);

  return (
    <section id={c.id} aria-labelledby={`${c.id}-title`} className={`j-chapter j-${c.align}`}>
      {i === 0 && (
        <div className="j-intro">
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
      <div ref={copy} className="j-copy">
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
  const fill = useRef<HTMLElement>(null);
  const [at, setAt] = useState(0);
  useEffect(() => {
    let id = 0;
    const run = () => {
      id = 0;
      const x = position();
      if (fill.current) fill.current.style.transform = `scaleY(${clamp((x - 1) / LAST)})`;
      setAt(clamp(Math.round(x) - 1, 0, LAST));
    };
    const on = () => { id ||= requestAnimationFrame(run); };
    on();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(id); };
  }, []);
  return (
    <nav aria-label="Journey chapters" className="j-nav group">
      <span className="absolute inset-y-0 right-[5px] w-px bg-white/20" aria-hidden /><i ref={fill} className="j-nav-fill" aria-hidden />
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

const glyph = { pause: "M7 5h3.6v14H7zM13.4 5H17v14h-3.6z", play: "M8 5.2v13.6L19 12z", again: "M12 5a7 7 0 1 1-6.7 5l2 .6A4.9 4.9 0 1 0 12 7.1V10L7.4 6 12 2z" };
/** pauses the section on screen, or plays it again once it has finished */
function PlayButton() {
  const state = useSyncExternalStore(journey.watch, () => journey.state, () => "ready" as const);
  const [icon, label] = state === "done" ? [glyph.again, "Play this section again"] : state === "paused" ? [glyph.play, "Play"] : [glyph.pause, "Pause"];
  return <button type="button" className="j-play" onClick={() => deck.replay()} aria-label={label} title={label}><svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden><path d={icon} /></svg></button>;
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
