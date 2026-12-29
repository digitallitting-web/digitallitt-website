import Link from "next/link";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbs } from "@/lib/seo";

export function Trail({ items }: { items: [string, string][] }) {
  return (
    <>
      <nav aria-label="Breadcrumb" className="text-[.975rem] font-semibold text-mute">
        <ol className="flex flex-wrap items-center gap-x-3">
          {items.map(([n, h], i) => (
            <li key={h} className="flex items-center gap-3">
              {i > 0 && <span aria-hidden className="h-px w-4 bg-soft/35" />}
              {i === items.length - 1 ? <span aria-current="page" className="py-2 text-soft">{n}</span> : <Link href={h} className="inline-block py-2 hover:text-white">{n}</Link>}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd data={breadcrumbs(items)} />
    </>
  );
}

export function PageIntro({ title, text, trail, children }: { title: string; text?: string; trail: [string, string][]; children?: ReactNode }) {
  return (
    <header className="wrap pb-16 pt-[calc(var(--header)+3rem)] lg:pb-24 lg:pt-[calc(var(--header)+5.5rem)]">
      <Trail items={trail} />
      <h1 className="t-hero mt-6 max-w-[17ch]">{title}</h1>
      {text && <p className="lede mt-7 max-w-[56ch] !text-[clamp(1.12rem,1.5vw,1.45rem)]">{text}</p>}
      {children}
    </header>
  );
}

export function ClosingCta({ title = "Tell us where you want to be.", place }: { title?: string; place: string }) {
  return (
    <section className="relative overflow-hidden border-t border-soft/10 bg-char py-20 lg:py-28">
      <div className="wrap flex flex-wrap items-end justify-between gap-x-12 gap-y-8">
        <h2 className="t-1 max-w-[16ch]">{title}</h2>
        <Link href={`/contact?from=${place}`} className="btn btn-primary">Let&rsquo;s Talk</Link>
      </div>
    </section>
  );
}
