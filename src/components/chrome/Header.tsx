"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { byGroup, groups } from "@/content/services";
import { track } from "@/lib/analytics";
import { Arrow } from "@/components/ui/Arrow";
import { Wordmark } from "./Wordmark";

const nav = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services", mega: true },
  { href: "/work", label: "Our Work" },
  { href: "/insights", label: "Insights" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const path = usePathname();
  const [mega, setMega] = useState(false);
  const [menu, setMenu] = useState(false);
  const [solid, setSolid] = useState(false);
  const megaId = useId();
  const root = useRef<HTMLElement>(null);
  const megaBtn = useRef<HTMLButtonElement>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // close everything after a navigation
  const [seen, setSeen] = useState(path);
  if (seen !== path) {
    setSeen(path);
    setMega(false);
    setMenu(false);
  }

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!mega && !menu) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (mega) megaBtn.current?.focus();
      else menuBtn.current?.focus();
      setMega(false);
      setMenu(false);
    };
    const out = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setMega(false);
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", out);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", out);
    };
  }, [mega, menu]);

  useEffect(() => {
    document.documentElement.style.overflow = menu ? "hidden" : "";
    return () => void (document.documentElement.style.overflow = "");
  }, [menu]);

  const hover = (open: boolean) => (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMega(open), open ? 90 : 220);
  };
  const over = path.startsWith("/services/");
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <header ref={root} className="fixed inset-x-0 top-0 z-50">
      <div aria-hidden className={`pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-obsidian/80 to-transparent transition-opacity duration-300 ${solid || over || mega || menu || path === "/" ? "opacity-0" : "opacity-100"}`} />
      <div className={`relative transition-colors duration-300 ${mega || menu ? "bg-obsidian" : solid || over ? "bg-obsidian/92 backdrop-blur-md" : ""}`}>
        <div className="wrap flex h-[var(--header)] items-center justify-between gap-6">
          <Link href="/" className="-my-2 py-2" aria-label="Digitallitt, home">
            <Wordmark className="h-[1.45rem] w-auto min-[380px]:h-[1.65rem]" />
          </Link>
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1 text-[0.925rem] font-semibold">
              {nav.map((n) =>
                n.mega ? (
                  <li key={n.href} onPointerEnter={hover(true)} onPointerLeave={hover(false)} className="flex items-center">
                    <Link href={n.href} aria-current={active(n.href) ? "page" : undefined} className="rounded-full py-2 pl-3.5 pr-0.5 text-soft/85 hover:text-white aria-[current=page]:text-white">
                      {n.label}
                    </Link>
                    <button ref={megaBtn} type="button" aria-expanded={mega} aria-controls={megaId} onClick={() => setMega((v) => !v)} className="grid size-9 place-items-center rounded-full text-soft/85 hover:text-white">
                      <span className="sr-only">{mega ? "Close" : "Open"} services menu</span>
                      <svg viewBox="0 0 12 12" className={`size-3 transition-transform duration-300 ${mega ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="m2 4 4 4 4-4" />
                      </svg>
                    </button>
                    <div id={megaId} hidden={!mega} className="absolute inset-x-0 top-full hidden border-t border-soft/10 bg-obsidian pb-7 pt-6 text-base font-normal lg:block [&[hidden]]:!hidden">
                      <div className="wrap grid grid-cols-4 gap-x-10">
                        {groups.map((g) => (
                          <div key={g.name}>
                            <p className="font-display text-[1.2rem]">{g.name}</p>
                            <div className="lit-line mb-2.5 mt-2.5 opacity-80" />
                            <ul>
                              {byGroup(g.name).map((s) => (
                                <li key={s.slug}>
                                  <Link href={`/services/${s.slug}`} className="group -mx-2.5 flex items-center gap-3 rounded-xl p-2.5 hover:bg-char-2">
                                    <Image src={`/scenes/${s.scene}.webp`} alt="" width={52} height={52} loading="lazy" className="size-[3.25rem] shrink-0 rounded-lg" />
                                    <span><span className="block text-[.92rem] font-bold leading-snug">{s.name}</span><span className="mt-0.5 block text-[.84rem] leading-snug text-mute">{s.line}</span></span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                      <div className="wrap mt-4">
                        <Link href="/services" className="link inline-flex items-center gap-2">
                          See all services <Arrow />
                        </Link>
                      </div>
                    </div>
                  </li>
                ) : (
                  <li key={n.href}>
                    <Link href={n.href} aria-current={active(n.href) ? "page" : undefined} className="block rounded-full px-3.5 py-2 text-soft/85 hover:text-white aria-[current=page]:text-white">
                      {n.label}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </nav>
          <div className="flex items-center gap-2 min-[380px]:gap-3">
            <Link href="/contact" onClick={() => track("cta_click", { location: "header" })} className="btn btn-primary !min-h-10 !px-4 !py-1.5 !text-[.9rem]">
              Let&rsquo;s Talk
            </Link>
            <button ref={menuBtn} type="button" onClick={() => setMenu((v) => !v)} aria-expanded={menu} aria-controls="mobile-menu" className="grid size-11 place-items-center rounded-full border border-soft/25 lg:hidden">
              <span className="sr-only">{menu ? "Close menu" : "Open menu"}</span>
              <span aria-hidden className="relative block h-2.5 w-5">
                <span className={`absolute inset-x-0 top-0 h-0.5 rounded bg-soft transition-transform duration-300 ${menu ? "translate-y-1 rotate-45" : ""}`} />
                <span className={`absolute inset-x-0 bottom-0 h-0.5 rounded bg-soft transition-transform duration-300 ${menu ? "-translate-y-1 -rotate-45" : ""}`} />
              </span>
            </button>
          </div>
        </div>
      </div>

      <div id="mobile-menu" hidden={!menu} className="fixed inset-x-0 bottom-0 top-[var(--header)] overflow-y-auto overscroll-contain bg-obsidian lg:!hidden">
        <nav aria-label="Mobile" className="wrap pb-14 pt-4">
          <ul className="divide-y divide-soft/10 border-b border-soft/10">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} aria-current={active(n.href) ? "page" : undefined} className="font-display block py-3 text-[1.5rem] aria-[current=page]:text-violet-lit">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          {groups.map((g) => (
            <div key={g.name} className="mt-8">
              <p className="font-display text-[1.15rem] text-violet-lit">{g.name}</p>
              <ul className="mt-1">
                {byGroup(g.name).map((s) => (
                  <li key={s.slug}>
                    <Link href={`/services/${s.slug}`} className="flex min-h-11 items-center gap-3 py-1.5 font-semibold text-soft/90">
                      <Image src={`/scenes/${s.scene}.webp`} alt="" width={40} height={40} loading="lazy" className="size-10 shrink-0 rounded-lg" />{s.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </header>
  );
}
