"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import film from "@/content/hero-film.json";
import { menu } from "@/content/menu";

const track = film.track as unknown as Record<string, [number, number][]>, beside = film.label as unknown as Record<string, [number, number]>;
/** where each object stands through the film, plus the side of it on which its name never covers another name */
const labels = menu.map((s) => ({ slug: s.slug, name: s.short, at: track[s.scene].map(([x, y]) => [x + beside[s.scene][0], y + beside[s.scene][1]]) }));
const { left, top, width, height } = film.region;

/**
 * The film lies exactly over the part of the still photograph that moves, so the rest stays at full quality and costs nothing.
 * It is fetched after the page has loaded, and never on a data-saving connection or when reduced motion is asked for.
 */
export function HeroStage() {
  const video = useRef<HTMLVideoElement>(null), box = useRef<HTMLDivElement>(null);
  const [src, setSrc] = useState<string>();
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const net = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || net?.saveData || /2g|3g/.test(net?.effectiveType ?? "")) return;
    const load = () => setTimeout(() => setSrc(innerWidth < 1024 ? "/scenes/hero-sm.mp4" : "/scenes/hero.mp4"), 350);
    if (document.readyState === "complete") { const t = load(); return () => clearTimeout(t); }
    addEventListener("load", load, { once: true });
    return () => removeEventListener("load", load);
  }, []);

  useEffect(() => {
    const v = video.current!;
    if (!src) return;
    let raf = 0;
    const tags = [...box.current!.querySelectorAll<HTMLElement>(".hero-label")];
    // the labels ride along with the objects they name
    const follow = () => {
      const u = v.duration ? v.currentTime / v.duration : 0, k = (u < 0.5 ? u * 2 : 2 - u * 2) * (labels[0].at.length - 1), i = Math.min(Math.floor(k), labels[0].at.length - 2), f = k - i;
      tags.forEach((t, n) => {
        const [a, b] = [labels[n].at[i], labels[n].at[i + 1]];
        t.style.left = `${((a[0] + (b[0] - a[0]) * f) * 100).toFixed(3)}%`;
        t.style.top = `${((a[1] + (b[1] - a[1]) * f) * 100).toFixed(3)}%`;
      });
      raf = requestAnimationFrame(follow);
    };
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting && !v.dataset.held) { v.play().then(() => (v.dataset.on = ""), () => {}); raf = requestAnimationFrame(follow); }
      else v.pause();
    }, { threshold: 0.05 });
    seen.observe(v);
    return () => { seen.disconnect(); cancelAnimationFrame(raf); };
  }, [src]);

  const toggle = () => {
    const v = video.current!;
    if (v.paused) { delete v.dataset.held; v.play().catch(() => {}); } else { v.dataset.held = "1"; v.pause(); }
    setPaused(v.paused);
  };
  return (
    <>
      <video ref={video} className="hero-film object-fill" style={{ left: `${left * 100}%`, top: `${top * 100}%`, width: `${width * 100}%`, height: `${height * 100}%` }} src={src} muted loop playsInline preload="auto" aria-hidden tabIndex={-1} onError={() => setSrc(undefined)} />
      <div ref={box} className="absolute inset-0 z-[1] hidden lg:block">
        <nav aria-label="Services in the picture">
          {labels.map((l) => (
            <Link key={l.slug} href={`/services/${l.slug}`} className="hero-label" style={{ left: `${l.at[0][0] * 100}%`, top: `${l.at[0][1] * 100}%` }}>{l.name}</Link>
          ))}
        </nav>
      </div>
      {src && (
        <button type="button" onClick={toggle} className="glass hero-pause z-[2] hidden size-11 place-items-center rounded-full lg:grid" aria-label={paused ? "Play the film" : "Pause the film"}>
          <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>{paused ? <path d="M8 5v14l11-7z" /> : <path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" />}</svg>
        </button>
      )}
    </>
  );
}
