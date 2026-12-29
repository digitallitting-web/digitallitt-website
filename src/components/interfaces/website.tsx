"use client";
import { useRef } from "react";
import { demo } from "@/config/site";
import { useCue } from "@/components/journey/clock";
import { Browser, Icon, Mark, Photo } from "./parts";
import { Lockup } from "./branding";

/** The demo client's website. One responsive component: the laptop, tablet and phone all render it at their own width. */
export function SitePage({ from, to }: { from?: number; to?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from ?? 5.36, to ?? 5.62, (tl, $) => {
    tl.from($(".s-nav"), { opacity: 0, y: -14, duration: 0.2 }, 0)
      .from($(".s-photo"), { clipPath: "inset(100% 0 0 0)", scale: 1.12, duration: 0.5 }, 0.05)
      .from($(".s-line"), { yPercent: 110, duration: 0.35, stagger: 0.08 }, 0.25)
      .from($(".s-cta"), { opacity: 0, y: 12, duration: 0.2, stagger: 0.08 }, 0.55)
      .from($(".s-card"), { opacity: 0, y: 28, duration: 0.3, stagger: 0.07 }, 0.6);
  });
  return (
    <div ref={ref} className="@container size-full overflow-hidden bg-chalk text-bottle">
      <div className="relative flex h-[62%] flex-col overflow-hidden bg-kiln @2xl:h-[70%]">
        <Photo name="p-hero" className="s-photo absolute inset-x-0 top-0 h-[78%] w-full object-[46%_70%] [mask-image:linear-gradient(#000_74%,transparent)] @xl:inset-y-0 @xl:left-auto @xl:right-0 @xl:h-full @xl:w-[74%] @xl:object-[40%_60%] @xl:[mask-image:linear-gradient(90deg,transparent,#000_22%)]" />
        <div className="s-nav relative flex items-center justify-between px-[4cqw] py-[2.4cqw] text-chalk">
          <span className="flex items-center gap-2 font-display text-[max(15px,1.9cqw)] font-bold tracking-tight"><Mark className="size-[1.15em]" />{demo.name}</span>
          <span className="hidden gap-[2.6cqw] text-[max(13px,1.35cqw)] font-semibold @xl:flex"><span>Shop</span><span>Workshops</span><span>Our story</span><span>Visit</span></span>
          <Icon name="menu" className="size-5 @xl:hidden" />
        </div>
        <div className="relative mt-auto px-[4cqw] pb-[4cqw] text-chalk">
          <p className="font-display text-[max(30px,6.4cqw)] font-bold leading-[.94] tracking-[-.05em]">
            <span className="block overflow-hidden pb-[.08em]"><span className="s-line block">Made slowly.</span></span>
            <span className="block overflow-hidden pb-[.08em]"><span className="s-line block">Used daily.</span></span>
          </p>
          <span className="s-cta mt-[1.8cqw] inline-flex items-center rounded-full bg-chalk px-[max(16px,1.8cqw)] py-[max(8px,.9cqw)] text-[max(13px,1.35cqw)] font-bold text-bottle">Shop the collection</span>
        </div>
      </div>
      <div className="grid h-[38%] grid-cols-2 gap-[2cqw] p-[4cqw] @xl:grid-cols-4 @2xl:h-[30%] @2xl:py-[2.2cqw]">
        {[["p-vase", "Bottle vase"], ["p-moon", "Moon jar"], ["p-cups", "Stacking cups"], ["p-table", "Table set"]].map(([p, n], i) => (
          <div key={p} className={`s-card flex min-h-0 flex-col ${i > 1 ? "hidden @xl:flex" : ""}`}>
            <Photo name={p} sm className="min-h-0 w-full flex-1 rounded-[max(6px,.7cqw)]" />
            <p className="pt-1.5 text-[max(12.5px,1.25cqw)] font-bold">{n}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/** exploded layers: structure and interface, stacked in depth in front of the finished page */
export function WireLayer({ from = 5.2, to = 5.36 }: { from?: number; to?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from, to, (tl, $) => {
    const g = $(".w") as unknown as SVGGeometryElement[];
    g.forEach((e) => e.setAttribute("pathLength", "1"));
    tl.fromTo(g, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, stagger: 0.03, ease: "power1.inOut" }, 0);
  });
  const r = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`;
  return (
    <div ref={ref} className="size-full">
      <svg viewBox="0 0 1000 640" className="size-full" fill="none" stroke="#9b86ff" strokeWidth="2.5" aria-hidden>
        {[r(2, 2, 996, 636), r(40, 28, 150, 30), r(560, 34, 80, 18), r(660, 34, 80, 18), r(760, 34, 80, 18), r(860, 34, 100, 18), r(40, 280, 470, 60), r(40, 352, 400, 60), r(40, 430, 170, 38), "M540 90 960 450M960 90 540 450", r(540, 90, 420, 360), ...[0, 1, 2, 3].map((i) => r(40 + i * 235, 490, 215, 120))].map((d) => <path key={d} className="w" d={d} />)}
      </svg>
    </div>
  );
}

export function UiLayer({ from = 5.28, to = 5.42 }: { from?: number; to?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from, to, (tl, $) => {
    tl.from($(".u"), { opacity: 0, scale: 0.86, duration: 0.35, stagger: 0.06 }, 0);
  });
  return (
    <div ref={ref} className="relative size-full font-display text-chalk">
      <span className="u absolute left-[4%] top-[4.5%] rounded-lg bg-violet px-4 py-2 text-[17px] font-semibold">Navigation</span>
      <span className="u absolute left-[4%] top-[44%] rounded-lg bg-blue px-4 py-2 text-[17px] font-semibold">Headline</span>
      <span className="u absolute left-[4%] top-[67%] rounded-full bg-chalk px-5 py-2.5 text-[17px] font-semibold text-bottle">Call to action</span>
      <span className="u absolute right-[4%] top-[14%] rounded-lg bg-violet px-4 py-2 text-[17px] font-semibold">Photography</span>
      <span className="u absolute bottom-[5%] left-[4%] rounded-lg bg-blue px-4 py-2 text-[17px] font-semibold">Products</span>
      <span className="u absolute bottom-[5%] right-[4%] rounded-lg bg-violet px-4 py-2 text-[17px] font-semibold">Enquiry form</span>
    </div>
  );
}

export function SiteBrowser(props: { from?: number; to?: number }) {
  return <Browser url={demo.domain}><SitePage {...props} /></Browser>;
}

const nets = ["Instagram", "Facebook", "LinkedIn", "YouTube", "TikTok"];
/** the website footer whose social links open the next scene */
export function SiteFooter({ from = 7.0, to = 7.28 }: { from?: number; to?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from, to, (tl, $) => {
    tl.from($(".net"), { opacity: 0.4, duration: 0.2, stagger: 0.08 }, 0.1).to($(".net"), { backgroundColor: "#ee5a2c", color: "#07070b", duration: 0.15, stagger: 0.08 }, 0.35);
  });
  return (
    <div ref={ref} className="flex size-full flex-col justify-between rounded-[14px] bg-bottle p-8 text-chalk">
      <div className="flex items-start justify-between gap-6">
        <Lockup className="text-[30px]" />
        <p className="max-w-[24ch] text-right text-[16px] opacity-85">{demo.street}, your city. Open 10 to 6, Tuesday to Sunday.</p>
      </div>
      <div>
        <p className="font-display text-[34px] font-semibold leading-tight tracking-tight">Follow the making</p>
        <div className="mt-4 flex flex-wrap gap-3">
          {nets.map((n) => <span key={n} className="net rounded-full border border-chalk/40 px-5 py-2.5 text-[17px] font-bold">{n}</span>)}
        </div>
      </div>
    </div>
  );
}
