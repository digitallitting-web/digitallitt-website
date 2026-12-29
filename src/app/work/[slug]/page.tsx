import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { ClosingCta, Trail } from "@/components/ui/PageIntro";
import { serviceBySlug } from "@/content/services";
import { projectBySlug, projects } from "@/content/work";
import { site } from "@/config/site";
import { pageMeta } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const p = projectBySlug((await params).slug);
  return p ? pageMeta({ title: p.demonstration ? `${p.title} (demonstration)` : `${p.title}, ${p.client}`, description: p.summary, path: `/work/${p.slug}`, image: p.cover, type: "article" }) : {};
}

export default async function CaseStudy({ params }: Props) {
  const p = projectBySlug((await params).slug);
  if (!p) notFound();
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  return (
    <article>
      <header className="wrap pt-[calc(var(--header)+1.25rem)] lg:pt-[calc(var(--header)+2.25rem)]">
        <Trail items={[["Home", "/"], ["Our Work", "/work"], [p.title, `/work/${p.slug}`]]} />
        <h1 className="t-hero mt-3 max-w-[18ch]">{p.title}</h1>
        <div className="mt-5 grid gap-x-16 gap-y-5 lg:grid-cols-[1.4fr_1fr]">
          <p className="lede max-w-[50ch]">{p.summary}</p>
          <dl className="space-y-1.5">
            <div className="flex gap-4"><dt className="w-20 text-mute">Client</dt><dd className="font-bold">{p.demonstration ? "Demonstration, no real client" : p.client}</dd></div>
            <div className="flex gap-4"><dt className="w-20 text-mute">Work</dt><dd className="font-bold">{p.disciplines.join(", ")}</dd></div>
          </dl>
        </div>
      </header>
      <div className="wrap mt-8"><div className="relative aspect-[4/3] overflow-hidden rounded-2xl md:aspect-[2.2/1]"><Image src={p.cover} alt={p.coverAlt} fill priority sizes="(min-width: 1472px) 1330px, 92vw" className="object-cover" style={{ objectPosition: `50% ${p.coverAt ?? "50%"}` }} /></div></div>
      <section className="wrap grid gap-x-16 gap-y-9 py-14 lg:grid-cols-[1fr_1.55fr]">
        <div><h2 className="t-2">The brief</h2><p className="lede mt-5 max-w-[42ch]">{p.brief}</p></div>
        <ol className="border-t border-soft/15">
          {p.approach.map((a) => <li key={a.title} className="grid gap-x-10 gap-y-2 border-b border-soft/15 py-5 md:grid-cols-[1fr_1.5fr]"><h3 className="t-3">{a.title}</h3><p className="text-mute">{a.text}</p></li>)}
        </ol>
      </section>
      <div className="wrap grid gap-6 md:grid-cols-2">
        {p.gallery.map((g) => <div key={g.src} className={`relative overflow-hidden rounded-2xl ${g.wide ? "aspect-[3/2] md:col-span-2 md:aspect-[2.2/1]" : "aspect-[4/3]"}`}><Image src={g.src} alt={g.alt} fill sizes={g.wide ? "92vw" : "(min-width: 768px) 46vw, 92vw"} className="object-cover" style={{ objectPosition: `50% ${g.at ?? "50%"}` }} /></div>)}
      </div>
      {p.results && p.results.length > 0 && (
        <section className="wrap pt-24"><h2 className="t-2">Results</h2><dl className="mt-8 grid gap-8 sm:grid-cols-3">{p.results.map((r) => <div key={r.label}><dd className="t-1">{r.value}</dd><dt className="mt-2 font-bold">{r.label}</dt><dd className="text-[.95rem] text-mute">Source: {r.source}</dd></div>)}</dl></section>
      )}
      {p.quote && <figure className="wrap pt-24"><blockquote className="t-2 max-w-[26ch]">{p.quote.text}</blockquote><figcaption className="mt-6 text-mute">{p.quote.name}, {p.quote.role}</figcaption></figure>}
      <nav aria-label="Related pages" className="wrap flex flex-wrap items-center justify-between gap-x-10 gap-y-4 py-12">
        <ul className="flex flex-wrap gap-x-8 gap-y-2">{p.services.map((s) => <li key={s}><Link className="link" href={`/services/${s}`}>{serviceBySlug(s)!.name}</Link></li>)}</ul>
        <Link href={`/work/${next.slug}`} className="btn btn-ghost">Next: {next.title}</Link>
      </nav>
      <ClosingCta place={`work-${p.slug}`} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "CreativeWork", name: p.title, description: p.summary, image: `${site.url}${p.cover}`, url: `${site.url}/work/${p.slug}`, creator: { "@id": `${site.url}/#organisation` } }} />
    </article>
  );
}
