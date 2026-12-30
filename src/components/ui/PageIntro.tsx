import Link from "next/link";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/JsonLd";
import { AskButton } from "@/components/assistant/AskButton";
import { breadcrumbs } from "@/lib/seo";

export function Trail({ items }: { items: [string, string][] }) {
  return (
    <>
      <nav aria-label="Breadcrumb" className="text-[.9rem] font-semibold text-mute">
        <ol className="flex flex-wrap items-center gap-x-3">
          {items.map(([n, h], i) => (
            <li key={h} className="flex items-center gap-3">
              {i > 0 && <span aria-hidden className="h-px w-4 bg-soft/35" />}
              {i === items.length - 1 ? <span aria-current="page" className="py-1.5 text-soft">{n}</span> : <Link href={h} className="inline-block py-1.5 hover:text-white">{n}</Link>}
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
    <header className="wrap pb-9 pt-[calc(var(--header)+1.25rem)] lg:pb-12 lg:pt-[calc(var(--header)+2.25rem)]">
      <Trail items={trail} />
      <div className="mt-3 grid items-end gap-x-14 gap-y-4 lg:grid-cols-[1.35fr_1fr]">
        <h1 className="t-hero max-w-[18ch]">{title}</h1>
        {text && <p className="lede max-w-[50ch] lg:pb-2">{text}</p>}
      </div>
      {children}
    </header>
  );
}

export function ClosingCta({ title = "Tell us where you want to be.", place }: { title?: string; place: string }) {
  return (
    <section className="scroll-mt-[var(--header)] border-t border-soft/10 bg-char py-12 lg:py-16">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-12 gap-y-6">
        <h2 className="t-1 max-w-[20ch]">{title}</h2>
        <div className="flex flex-wrap gap-3">
          <Link href={`/contact?from=${place}`} className="btn btn-primary">Let&rsquo;s Talk</Link>
          <AskButton className="btn btn-ghost" place={place}>Ask the assistant</AskButton>
        </div>
      </div>
    </section>
  );
}
