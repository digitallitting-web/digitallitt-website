"use client";
import { useRef } from "react";
import { demo } from "@/config/site";
import { useCue } from "./clock";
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

export function SiteBrowser(props: { from?: number; to?: number }) {
  return <Browser url={demo.domain}><SitePage {...props} /></Browser>;
}

