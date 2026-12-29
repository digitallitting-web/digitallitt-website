import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { ContactSection } from "@/components/sections/ContactSection";
import { ServiceDemo } from "@/components/sections/ServiceDemo";
import { Arrow } from "@/components/ui/Arrow";
import { Trail } from "@/components/ui/PageIntro";
import { chapters } from "@/content/chapters";
import { insights } from "@/content/insights";
import { serviceBySlug, services } from "@/content/services";
import { projects } from "@/content/work";
import { site } from "@/config/site";
import { pageMeta } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => services.map((s) => ({ slug: s.slug }));
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const s = serviceBySlug((await params).slug);
  return s ? pageMeta({ title: s.metaTitle, description: s.metaDescription, path: `/services/${s.slug}` }) : {};
}

export default async function ServicePage({ params }: Props) {
  const s = serviceBySlug((await params).slug);
  if (!s) notFound();
  const url = `${site.url}/services/${s.slug}`;
  const chapter = chapters.find((c) => c.id === s.chapter);
  const work = projects.filter((p) => p.services.includes(s.slug));
  const reading = insights.filter((i) => i.service === s.slug);
  return (
    <>
      <section className="wrap grid gap-x-16 gap-y-14 pb-24 pt-[calc(var(--header)+3rem)] lg:grid-cols-[1.05fr_1fr] lg:pb-32 lg:pt-[calc(var(--header)+4.5rem)]">
        <div>
          <Trail items={[["Home", "/"], ["Services", "/services"], [s.short, `/services/${s.slug}`]]} />
          <p className="mt-7 font-display text-[1.2rem] font-semibold tracking-tight text-violet-lit">{s.name}</p>
          <h1 className="t-1 mt-3 max-w-[15ch]">{s.title}</h1>
          <p className="lede mt-7 max-w-[52ch]">{s.intro}</p>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a href="#contact" className="btn btn-primary">Talk about {s.short}</a>
            <Link href={`/#${s.chapter}`} className="link">Watch this chapter</Link>
          </div>
          <div className="mt-16 max-w-[34rem]">
            <h2 className="t-3">You may recognise this</h2>
            <ul className="mt-5 border-t border-soft/15">{s.signs.map((x) => <li key={x} className="border-b border-soft/15 py-4 text-[1.1rem]">{x}</li>)}</ul>
          </div>
        </div>
        <div className="lg:sticky lg:top-28 lg:self-start">
          <ServiceDemo chapter={s.chapter} />
          <p className="mt-4 text-[.95rem] text-mute">{chapter?.note ?? "Demonstration for a fictional shop."}</p>
        </div>
      </section>

      <section className="bg-char py-24 lg:py-28" aria-labelledby="delivers">
        <div className="wrap grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_2fr]">
          <h2 id="delivers" className="t-2 max-w-[12ch]">What you get</h2>
          <dl className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
            {s.delivers.map((d) => <div key={d.title}><dt className="t-3 font-display font-semibold">{d.title}</dt><dd className="mt-2.5 text-mute">{d.text}</dd></div>)}
          </dl>
        </div>
      </section>

      <section className="on-light bg-soft py-24 text-obsidian lg:py-28" aria-labelledby="process">
        <div className="wrap">
          <h2 id="process" className="t-2">How it runs</h2>
          <ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {s.process.map((p, i) => (
              <li key={p.title}>
                <span aria-hidden className="mb-6 flex items-center"><i className="size-3 shrink-0 rounded-full bg-violet" /><i className={`h-0.5 flex-1 ${i === s.process.length - 1 ? "bg-gradient-to-r from-violet to-transparent" : "bg-violet lg:-mr-8"}`} /></span>
                <h3 className="font-display text-[1.45rem] font-semibold tracking-tight">{p.title}</h3>
                <p className="mt-2 text-[#4b4858]">{p.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-16 grid gap-x-16 gap-y-5 border-t border-obsidian/15 pt-10 lg:grid-cols-[1fr_2fr]">
            <h2 className="t-3">What we measure</h2>
            <ul className="flex flex-wrap gap-x-10 gap-y-3 text-[1.1rem] font-bold">{s.measures.map((m) => <li key={m}>{m}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="py-24 lg:py-28" aria-labelledby="faq">
        <div className="wrap grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_2fr]">
          <h2 id="faq" className="t-2 max-w-[12ch]">Questions people ask</h2>
          <div className="border-t border-soft/15">
            {s.faqs.map((f) => (
              <details key={f.q} className="faq group border-b border-soft/15">
                <summary className="flex min-h-16 cursor-pointer items-center justify-between gap-6 py-5 font-display text-[1.25rem] font-semibold leading-snug tracking-tight">{f.q}<Arrow dir="down" className="size-5 shrink-0 text-violet-lit transition-transform duration-300 group-open:rotate-180" /></summary>
                <p className="max-w-[62ch] pb-7 text-[1.1rem] text-mute">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
        <div className="wrap mt-24 grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_2fr]">
          <h2 className="t-2 max-w-[12ch]">Works well with</h2>
          <ul className="border-t border-soft/15">
            {s.related.map((r) => { const x = serviceBySlug(r)!; return (
              <li key={r} className="border-b border-soft/15"><Link href={`/services/${r}`} className="row-link group flex items-center justify-between gap-6 py-6"><span><b className="t-3 block font-display font-semibold">{x.name}</b><span className="mt-1 block text-mute">{x.line}</span></span><Arrow className="size-6 shrink-0 text-violet-lit transition-transform duration-300 group-hover:translate-x-1.5" /></Link></li>
            ); })}
          </ul>
        </div>
        {(work.length > 0 || reading.length > 0) && (
          <p className="wrap mt-14 flex flex-wrap gap-x-8 gap-y-2">
            {work.slice(0, 2).map((p) => <Link key={p.slug} className="link" href={`/work/${p.slug}`}>See it in &ldquo;{p.title}&rdquo;</Link>)}
            {reading.slice(0, 1).map((i) => <Link key={i.slug} className="link" href={`/insights/${i.slug}`}>Read &ldquo;{i.title}&rdquo;</Link>)}
          </p>
        )}
      </section>
      <div className="border-t border-soft/10"><ContactSection preselect={s.slug} source={`service:${s.slug}`} /></div>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Service", name: s.name, description: s.metaDescription, url, serviceType: s.name, provider: { "@id": `${site.url}/#organisation` }, hasOfferCatalog: { "@type": "OfferCatalog", name: s.name, itemListElement: s.delivers.map((d) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: d.title, description: d.text } })) } }} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: s.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
    </>
  );
}
