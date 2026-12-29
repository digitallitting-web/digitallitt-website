"use client";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CampaignDashboard, DisplayAd, FeedAd, SearchAd, segments, VideoAd } from "@/components/interfaces/ads";
import { AttributionBoard, FunnelBoard, RevenueBoard } from "@/components/interfaces/analytics";
import { Lockup, LogoConstruction, palette, TypeSpecimen } from "@/components/interfaces/branding";
import { CopyDoc, GradeWipe, VideoEditor } from "@/components/interfaces/content";
import { ConvertedToast, EnquiryDemo, LandingVariant, LeadCard, ReminderAd, stages, TrackingLog, WhatsAppPreview, Workflow, lead } from "@/components/interfaces/convert";
import { Icon, Photo } from "@/components/interfaces/parts";
import { LocalResults, SearchBar, SeoResults, SignalCard } from "@/components/interfaces/search";
import { AudienceInsights, FacebookScreen, InstagramScreen, LinkedInScreen, ReelScreen, TikTokScreen, YouTubeScreen } from "@/components/interfaces/social";
import { StrategyWall } from "@/components/interfaces/strategy";
import { SitePage } from "@/components/interfaces/website";
import { Clock, ClockContext, clamp, useClockEffect } from "../clock";

/**
 * The journey for phones, tablets, reduced motion and browsers without WebGL.
 * Each beat owns a small clock and plays once, from `a` to `b`, when the element comes into view, so the same interfaces
 * run here at their natural size, without a 3D scene behind them. Nothing is tied to the scroll position.
 */
export function Beat({ a, b, h, className = "", children }: { a: number; b: number; h?: number | string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const clock = useMemo(() => new Clock(), []);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current!, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // never longer than five seconds, so nothing moves for long beside the text
    clock.load(a, b, clamp((b - a) * 9, 1.8, 5), still ? 1 : 0);
    let raf = 0, last = 0;
    const run = (now: number) => {
      clock.tick(Math.min(0.05, (now - last) / 1000));
      last = now;
      raf = clock.state === "playing" ? requestAnimationFrame(run) : 0;
    };
    const mount = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); mount.disconnect(); } }, { rootMargin: "60% 0px" });
    const start = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      start.disconnect();
      clock.play();
      last = performance.now();
      raf = requestAnimationFrame(run);
    }, { rootMargin: "0px 0px -18% 0px", threshold: 0.2 });
    mount.observe(el);
    if (!still) start.observe(el);
    return () => { mount.disconnect(); start.disconnect(); cancelAnimationFrame(raf); };
  }, [a, b, clock]);
  return <div ref={ref} aria-hidden className={className} style={{ height: h }}><ClockContext.Provider value={clock}>{near && children}</ClockContext.Provider></div>;
}

export const Phone = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`relative mx-auto h-[600px] w-[288px] overflow-hidden rounded-[44px] border-[7px] border-[#2a2933] bg-[#101016] shadow-[0_30px_80px_rgb(123_77_255/.28)] ${className}`}>{children}</div>
);
/** The walk into Digitallitt. Fetched only when it is about to be seen, and stops when it leaves the screen. */
function WalkClip() {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false), [held, setHeld] = useState(false);
  useEffect(() => {
    const v = ref.current!;
    const far = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); far.disconnect(); } }, { rootMargin: "40% 0px" });
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting && !v.dataset.held) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.25 });
    far.observe(v); seen.observe(v);
    return () => { far.disconnect(); seen.disconnect(); };
  }, []);
  const toggle = () => { const v = ref.current!; if (v.paused) { delete v.dataset.held; setHeld(false); v.play().catch(() => {}); } else { v.dataset.held = "1"; setHeld(true); v.pause(); } };
  return (
    <div className="motion-reduce:hidden">
      <video ref={ref} className="aspect-[4/5] w-full bg-char object-cover" src={near ? "/photos/walk.mp4" : undefined} poster="/photos/walk.webp" muted loop playsInline autoPlay preload="none" aria-hidden />
      <button type="button" onClick={toggle} className="glass absolute right-4 top-4 z-10 grid size-11 place-items-center rounded-full" aria-label={held ? "Play the film" : "Pause the film"}>{held ? <Icon name="play" fill className="size-5" /> : <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" /></svg>}</button>
    </div>
  );
}
/** a row you swipe; every card keeps its real size */
export const Row = ({ children, label }: { children: ReactNode; label: string }) => (
  <div role="group" aria-label={label} tabIndex={0} className="-mx-[var(--gutter)] flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--gutter)] pb-3 [scrollbar-width:none] [&>*]:shrink-0 [&>*]:snap-center">{children}</div>
);

/** the lead steps down the pipeline */
export function Pipeline() {
  const ref = useRef<HTMLOListElement>(null);
  useClockEffect((t) => {
    const k = clamp((t - 12.05) / 0.75) * 5;
    ref.current?.querySelectorAll<HTMLElement>("li").forEach((li, i) => li.toggleAttribute("data-on", i <= Math.round(k)));
    const c = ref.current?.querySelector<HTMLElement>(".run");
    if (c) c.style.transform = `translateY(${k * 100}%)`;
  });
  return (
    <ol ref={ref} className="relative">
      <span className="run pointer-events-none absolute inset-x-0 top-0 z-10 block h-[58px] pl-9"><span className="flex h-[46px] items-center justify-between rounded-xl bg-gradient-to-r from-violet to-[#3f6cff] px-4 text-[15px] font-bold text-white shadow-[0_10px_34px_rgb(123_77_255/.6)]">{lead.name}<span className="font-semibold opacity-90">{lead.want}</span></span></span>
      {stages.map((s) => (
        <li key={s} className="group relative flex h-[58px] items-start pl-9 pt-3 text-[16px] font-semibold text-mute data-[on]:text-soft">
          <span className="absolute left-[7px] top-0 h-full w-0.5 bg-white/12 group-last-of-type:h-5 group-data-[on]:bg-violet" /><span className="absolute left-0 top-[15px] size-4 rounded-full border-[3px] border-obsidian bg-char-3 group-data-[on]:bg-violet-lit" />{s}
        </li>
      ))}
    </ol>
  );
}

const Rays = () => (
  <svg viewBox="0 0 300 60" className="mx-auto -my-1 h-14 w-full" fill="none" aria-hidden><path d="M150 0C150 30 40 20 40 60M150 0C150 30 110 25 110 60M150 0C150 30 190 25 190 60M150 0C150 30 260 20 260 60" stroke="#7b4dff" strokeWidth="2" /></svg>
);

const scenes: Record<number, ReactNode> = {
  1: (
    <>
      <div className="relative -mx-[var(--gutter)] overflow-hidden sm:mx-0 sm:rounded-2xl">
        <WalkClip />
        <Photo name="agency-night" className="hidden aspect-[4/5] w-full motion-reduce:block" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-obsidian to-transparent" />
      </div>
      <Beat a={1.12} b={1.85} h="auto" className="relative -mt-32 min-h-[41rem] overflow-hidden rounded-2xl ring-1 ring-violet-lit/25 sm:min-h-[30rem]"><StrategyWall /></Beat>
    </>
  ),
  2: (
    <>
      <Beat a={2.18} b={2.62} className="aspect-[9/7] overflow-hidden rounded-2xl bg-[#0f0c1c]"><LogoConstruction solid /></Beat>
      <div className="grid grid-cols-2 gap-3">
        <Beat a={2.4} b={2.66} h={300}><TypeSpecimen /></Beat>
        <ul className="grid gap-3" aria-hidden>{palette.map((c) => <li key={c.name} className="flex items-end justify-between rounded-2xl p-3.5 text-[15px] font-bold" style={{ background: c.hex, color: c.ink }}>{c.name}<span className="text-[13px] font-semibold">{c.hex}</span></li>)}</ul>
      </div>
      <figure aria-hidden className="relative overflow-hidden rounded-2xl"><Photo name="p-pack" className="aspect-[4/5] w-full" /><span className="absolute bottom-4 left-4 rounded-full bg-chalk px-4 py-2 text-[17px] text-bottle"><Lockup /></span></figure>
    </>
  ),
  3: (
    <>
      <Beat a={3.0} b={3.24} h={72} className="@container"><SearchBar /></Beat>
      <Beat a={3.42} b={3.9} h={945}><LocalResults /></Beat>
    </>
  ),
  4: (
    <>
      <Beat a={4.05} b={4.85} h={598}><SeoResults /></Beat>
      <div className="grid gap-3 sm:grid-cols-2">{[0, 1, 2, 3].map((i) => <Beat key={i} a={4.1 + i * 0.16} b={4.32 + i * 0.16} h={i ? 112 : 136}><SignalCard i={i} /></Beat>)}</div>
    </>
  ),
  5: <Beat a={5.34} b={5.66} h={600}><Phone><SitePage /></Phone></Beat>,
  6: (
    <>
      <Beat a={6.1} b={6.5} className="aspect-[8/5] overflow-hidden rounded-2xl"><GradeWipe /></Beat>
      <Beat a={6.32} b={6.72} h={420}><VideoEditor /></Beat>
      <Beat a={6.28} b={6.6} h={248}><CopyDoc /></Beat>
    </>
  ),
  7: (
    <Row label="The same brand on five platforms">
      {[InstagramScreen, FacebookScreen, LinkedInScreen, YouTubeScreen, TikTokScreen].map((S, i) => <Beat key={i} a={7.4 + i * 0.025} b={7.86} h={600}><Phone className="!shadow-none"><S /></Phone></Beat>)}
    </Row>
  ),
  8: (
    <>
      <Beat a={8.08} b={8.82} h={600}><Phone><ReelScreen /></Phone></Beat>
      <Beat a={8.33} b={8.86} h={390}><AudienceInsights /></Beat>
    </>
  ),
  9: (
    <>
      <div className="overflow-hidden">
        <Beat a={8.98} b={9.2} h={505} className="mx-auto w-[310px]"><FeedAd /></Beat>
        <Rays />
        <Row label="The same campaign in three more formats">
          {([[<SearchAd key="s" />, 320, 1], [<VideoAd key="v" />, 320, 2], [<DisplayAd key="d" />, 220, 3]] as [ReactNode, number, number][]).map(([n, w, k]) => <div key={k} style={{ width: w }}><div aria-hidden style={{ height: k === 3 ? 240 : 205 }}>{n}</div><p className="mt-3 flex items-center gap-2 text-[15px] font-semibold"><Icon name="target" className="size-5 text-violet-lit" />{segments[k].name}</p></div>)}
        </Row>
      </div>
      <Beat a={9.46} b={9.9} h={780} className="sm:!h-[600px]"><CampaignDashboard /></Beat>
    </>
  ),
  10: (
    <>
      <Row label="Two versions of one landing page">{(["A", "B"] as const).map((v) => <Beat key={v} a={10.03} b={10.52} h={620} className="w-[300px]"><LandingVariant v={v} /></Beat>)}</Row>
      <Beat a={10.46} b={10.68} h={600}><Phone><ReminderAd /></Phone></Beat>
      <Beat a={10.4} b={10.88} h={262}><TrackingLog /></Beat>
    </>
  ),
  11: (
    <>
      <Beat a={11.0} b={11.52} h={620}><EnquiryDemo /></Beat>
      <span className="lit-line mx-auto block h-20 !w-0.5" aria-hidden />
      <div aria-hidden className="mx-auto h-[220px] w-full max-w-[380px] shadow-[0_0_70px_rgb(123_77_255/.55)]"><LeadCard /></div>
    </>
  ),
  12: (
    <>
      <Beat a={12.02} b={12.85} h={352}><Pipeline /></Beat>
      <Beat a={12.1} b={12.9} h={452} className="rounded-2xl bg-char p-5"><Workflow /></Beat>
      <Beat a={12.28} b={12.62} h={560} className="mx-auto w-[300px]"><WhatsAppPreview /></Beat>
      <Beat a={12.82} b={12.93} h={92}><ConvertedToast /></Beat>
    </>
  ),
  13: (
    <>
      <Beat a={13.06} b={13.72} h={470}><RevenueBoard /></Beat>
      <div className="grid gap-3 md:grid-cols-2"><Beat a={13.18} b={13.74} h={430}><FunnelBoard /></Beat><Beat a={13.24} b={13.78} h={450}><AttributionBoard /></Beat></div>
    </>
  ),
  14: (
    <div className="relative -mx-[var(--gutter)] overflow-hidden sm:mx-0 sm:rounded-2xl">
      <Photo name="after-portrait" className="aspect-[3/4] w-full sm:hidden" />
      <Photo name="after" className="hidden aspect-video w-full sm:block" />
      <span aria-hidden className="absolute left-[8%] top-[52%] flex items-center gap-2 rounded-full bg-soft px-4 py-2 text-[15px] font-bold text-obsidian"><Icon name="chat" className="size-5" />New enquiry</span>
      <span aria-hidden className="absolute right-[6%] top-[64%] flex items-center gap-2 rounded-full bg-kiln px-4 py-2 text-[15px] font-bold text-obsidian"><Icon name="cal" className="size-5" />Workshop booked</span>
    </div>
  ),
};

export default function LiteScene({ i }: { i: number }) {
  return <div className="grid min-w-0 gap-4">{scenes[i]}</div>;
}
