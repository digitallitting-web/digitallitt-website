"use client";
import { useRef } from "react";
import { demo } from "@/config/site";
import { count, useCue } from "@/components/journey/clock";
import { Icon, Mark, Photo, type IconName } from "./parts";

function type(el: HTMLElement | undefined, text: string) {
  return (p: number) => {
    if (el) el.textContent = text.slice(0, Math.round(text.length * p));
  };
}

export function SearchBar({ from = 3.0, to = 3.24, query = demo.query }: { from?: number; to?: number; query?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from, to, (tl, $) => {
    const write = type($(".q")[0], query);
    const o = { p: 0 };
    tl.fromTo(o, { p: 0 }, { p: 1, duration: 0.85, ease: "none", onUpdate: () => write(o.p), onStart: () => write(0) }, 0).from($(".go"), { scale: 0.6, opacity: 0.3, duration: 0.12 }, 0.86);
  });
  return (
    <div ref={ref} className="flex size-full items-center gap-[min(1rem,3cqw)] rounded-full bg-white px-[min(1.75rem,5cqw)] text-[#1b1a22]">
      <Icon name="search" className="size-[min(1.75rem,7cqw)] text-[#6a6777]" strokeWidth={1.9} />
      <p className="flex min-w-0 flex-1 items-center whitespace-nowrap font-sans text-[clamp(15px,4.3cqw,30px)] font-medium tracking-[-.01em]">
        <span className="q whitespace-nowrap">{query}</span><span className="caret ml-0.5 inline-block h-[1.15em] w-[2.5px] bg-violet" />
      </p>
      <span className="go grid size-12 shrink-0 place-items-center rounded-full bg-violet text-white"><Icon name="search" className="size-5" strokeWidth={2.4} /></span>
    </div>
  );
}

const Stars = ({ n = 5, className = "" }: { n?: number; className?: string }) => (
  <span className={`stars inline-flex gap-0.5 text-[#e79a1c] ${className}`}>
    {Array.from({ length: 5 }, (_, i) => <Icon key={i} name="star" fill className={`star size-4 ${i < n ? "" : "opacity-25"}`} strokeWidth={0} />)}
  </span>
);

const local = [
  { name: demo.name, meta: `Homeware shop, ${demo.street}`, open: "Open, closes 6 pm", mine: true },
  { name: "Listing two", meta: "Gift shop, 0.8 km", open: "Open, closes 5 pm" },
  { name: "Listing three", meta: "Furniture shop, 1.4 km", open: "Closed, opens 10 am" },
];

/** search results with local pack on the left and a business profile on the right */
export function LocalResults({ from = 3.42, to = 3.9 }: { from?: number; to?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from, to, (tl, $) => {
    tl.from($(".lrow"), { opacity: 0, y: 14, duration: 0.12, stagger: 0.05 }, 0)
      .from($(".gbp"), { opacity: 0, x: 30, duration: 0.18 }, 0.12)
      .from($(".gph"), { clipPath: "inset(0 100% 0 0)", duration: 0.22, stagger: 0.05 }, 0.22)
      .from($(".gname"), { opacity: 0, y: 8, duration: 0.12 }, 0.32)
      .from($(".gbp .star"), { opacity: 0.12, duration: 0.06, stagger: 0.03 }, 0.4)
      .from($(".act"), { opacity: 0, scale: 0.8, duration: 0.1, stagger: 0.04 }, 0.52)
      .from($(".gi"), { opacity: 0, x: -10, duration: 0.1, stagger: 0.06 }, 0.66);
  });
  return (
    <div ref={ref} className="@container size-full">
      <div className="flex size-full flex-col overflow-hidden rounded-[14px] bg-white text-[#1b1a22]">
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-[#e6e4ee] px-5">
          <span className="flex h-10 min-w-0 flex-1 items-center gap-2.5 truncate rounded-full border border-[#dcd9e6] px-4 text-[15px] shadow-sm @3xl:max-w-[480px]"><Icon name="search" className="size-4 text-violet" strokeWidth={2.2} />{demo.query}</span>
        </div>
        <div className="grid min-h-0 flex-1 gap-5 p-5 @max-3xl:auto-rows-max @3xl:grid-cols-[1fr_380px]">
          <div className="min-w-0 @max-3xl:order-2">
            <p className="text-[19px] font-bold tracking-tight">Places nearby</p>
            <ul className="mt-2 divide-y divide-[#ebe9f1]">
              {local.map((l) => (
                <li key={l.name} className={`lrow flex items-center justify-between gap-4 py-3.5 ${l.mine ? "" : "opacity-95"}`}>
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 text-[17px] font-bold">{l.mine && <Mark className="size-4.5" bowl="#ee5a2c" sun="#ee5a2c" />}{l.name}</p>
                    <p className="text-[14px] text-[#5d5a69]">{l.meta}</p>
                    <p className={`text-[14px] ${l.open.startsWith("Open") ? "text-[#137a4a]" : "text-[#a33]"}`}>{l.open}</p>
                  </div>
                  {l.mine ? <Photo name="p-shop" sm className="size-[72px] rounded-lg" /> : <span className="size-[72px] shrink-0 rounded-lg bg-[#eceaf2]" />}
                </li>
              ))}
            </ul>
            <div className="lrow mt-4 hidden @3xl:block">
              <p className="text-[13px] text-[#5d5a69]">{demo.domain}</p>
              <p className="text-[19px] font-semibold text-[#2a3fc4]">Handmade homeware, thrown and glazed in the shop</p>
              <p className="text-[14.5px] leading-snug text-[#4d4a58]">Vases, tableware and gifts made by hand. Visit the shop or order online.</p>
            </div>
          </div>
          <div className="gbp min-w-0 overflow-hidden rounded-xl border border-[#e1dfe9] @max-3xl:order-1">
            <div className="grid h-[168px] grid-cols-[1.6fr_1fr] grid-rows-[minmax(0,1fr)] gap-1 overflow-hidden">
              <Photo name="p-shop" className="gph size-full" />
              <span className="grid min-h-0 grid-rows-[repeat(2,minmax(0,1fr))] gap-1"><Photo name="p-moon" sm className="gph size-full min-h-0" /><Photo name="p-inside" sm className="gph size-full min-h-0" /></span>
            </div>
            <div className="p-4">
              <p className="gname font-display text-[24px] font-bold leading-tight tracking-tight">{demo.name}</p>
              <p className="gname mt-1 flex items-center gap-2 text-[14px] text-[#5d5a69]"><Stars /> Sample reviews</p>
              <div className="mt-3 grid grid-cols-4 gap-2 text-center text-[12.5px] font-bold text-[#4a2bd0]">
                {([["Website", "globe"], ["Directions", "route"], ["Call", "phone"], ["Save", "save"]] as [string, IconName][]).map(([l, i]) => (
                  <span key={l} className="act grid justify-items-center gap-1.5"><span className="grid size-10 place-items-center rounded-full bg-[#ece7ff]"><Icon name={i} className="size-4.5" /></span>{l}</span>
                ))}
              </div>
              <ul className="mt-3.5 space-y-1.5 border-t border-[#ebe9f1] pt-3 text-[14.5px]">
                <li className="gi"><b>Address</b> {demo.street}, your city</li>
                <li className="gi"><b>Hours</b> <span className="text-[#137a4a]">Open</span>, 10 am to 6 pm</li>
                <li className="gi"><b>Services</b> Workshops, gift wrapping, delivery</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const rows = ["An online marketplace", "A national homeware chain", "A gift guide", "A furniture retailer", "A design magazine", "A department store"];
const ROW = 74;

/** the listing climbs from seventh to first as the work behind it is done */
export function SeoResults({ from = 4.05, to = 4.85 }: { from?: number; to?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from, to, (tl, $) => {
    const mine = $(".mine")[0];
    const others = $(".other");
    const hops = 6;
    tl.to(mine, { scale: 1.02, boxShadow: "0 18px 50px rgb(76 38 200 / .32)", duration: 0.06 }, 0.06);
    for (let h = 0; h < hops; h++) {
      const at = 0.12 + h * 0.125;
      tl.to(mine, { y: -(h + 1) * ROW, duration: 0.1, ease: "power2.inOut" }, at);
      tl.to(others[5 - h], { y: ROW, duration: 0.1, ease: "power2.inOut" }, at);
      tl.set($(".pos"), { textContent: String(6 - h) }, at + 0.05);
    }
    tl.to(mine, { scale: 1, boxShadow: "0 6px 26px rgb(76 38 200 / .2)", duration: 0.08 }, 0.9);
  });
  return (
    <div ref={ref} className="@container size-full">
      <div className="flex size-full flex-col overflow-hidden rounded-[14px] bg-[#f5f4f9] text-[#1b1a22]">
        <div className="flex h-15 shrink-0 items-center px-5"><span className="flex h-10 w-full max-w-[460px] items-center gap-2.5 truncate rounded-full bg-white px-4 text-[15px] shadow-sm"><Icon name="search" className="size-4 text-violet" strokeWidth={2.2} />{demo.genericQuery}</span></div>
        <div className="relative mx-3 flex-1 @xl:mx-5" style={{ minHeight: ROW * 7 }}>
          {rows.map((r, i) => (
            <div key={r} className="other absolute inset-x-0 flex items-center gap-4 px-4" style={{ top: i * ROW, height: ROW - 8 }}>
              <span className="size-8 shrink-0 rounded-full bg-[#dedbe8]" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-semibold text-[#77748a]">{r}</span>
                <span className="mt-1.5 block h-2 rounded bg-[#e1dee9]" style={{ width: `${62 + ((i * 17) % 30)}%` }} />
              </span>
            </div>
          ))}
          <div className="mine absolute inset-x-0 z-10 flex items-center gap-4 rounded-xl bg-white px-4" style={{ top: 6 * ROW, height: ROW - 8 }}>
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-kiln"><Mark className="size-5 text-chalk" /></span>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block text-[12.5px] text-[#5d5a69]">{demo.domain}</span>
              <span className="block truncate text-[17px] font-bold text-[#2a3fc4]">Handmade ceramic vases | {demo.name}</span>
            </span>
            <span className="font-display text-[26px] font-bold tabular-nums tracking-tight text-violet">#<span className="pos">7</span></span>
          </div>
        </div>
      </div>
    </div>
  );
}

export const seoSignals: { group: string; icon: IconName; items: string[] }[] = [
  { group: "Technical", icon: "code", items: ["Pages load quickly", "Structured data added", "Crawl errors fixed"] },
  { group: "Keywords", icon: "target", items: ["Search intent mapped", "Titles rewritten"] },
  { group: "Content", icon: "file", items: ["Buying guide published", "Category pages expanded"] },
  { group: "Authority", icon: "link", items: ["Featured by local press", "Supplier links earned"] },
];

export function SignalCard({ i, from, to }: { i: number; from?: number; to?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const a = from ?? 4.1 + i * 0.16;
  useCue(ref, a, to ?? a + 0.2, (tl, $) => {
    tl.from($(".chk"), { scale: 0, duration: 0.3, stagger: 0.18, ease: "back.out(2)" }, 0.1).from($(".it"), { opacity: 0.35, duration: 0.3, stagger: 0.18 }, 0.1).add(count($(".pc")[0], 20, 100, (v) => `${Math.round(v)}%`, 0.9), 0);
  });
  const s = seoSignals[i];
  return (
    <div ref={ref} className="size-full rounded-2xl bg-[#1b1530] p-4 text-soft ring-1 ring-violet-lit/35">
      <p className="flex items-center gap-2 font-display text-[18px] font-semibold"><Icon name={s.icon} className="size-5 text-violet-lit" />{s.group}<span className="pc ml-auto font-sans text-[14px] tabular-nums text-mute">100%</span></p>
      <ul className="mt-2 space-y-1 text-[14.5px]">
        {s.items.map((x) => (
          <li key={x} className="it flex items-center gap-2"><span className="chk grid size-4.5 place-items-center rounded-full bg-good text-obsidian"><Icon name="check" className="size-3" strokeWidth={3} /></span>{x}</li>
        ))}
      </ul>
    </div>
  );
}
