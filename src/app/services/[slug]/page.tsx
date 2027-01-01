import Link from "next/link";
import { notFound } from "next/navigation";
import { AskButton } from "@/components/assistant/AskButton";
import { JsonLd } from "@/components/JsonLd";
import { Lights } from "@/components/scene/Lights";
import { Scene } from "@/components/scene/Scene";
import { Trades } from "@/components/home/Trades";
import { ContactSection } from "@/components/sections/ContactSection";
import { FaqSection } from "@/components/sections/Faq";
import { SegmentHero } from "@/components/segments/Segment";
import { Trail } from "@/components/ui/PageIntro";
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

/** Every service page has the same order, so visitors can compare: its moving picture, what it is, what is included, examples from three trades, the steps, questions. */
export default async function ServicePage({ params }: Props) {
  const s = serviceBySlug((await params).slug);
  if (!s) notFound();
  const url = `${site.url}/services/${s.slug}`;
  const work = projects.find((p) => p.services.includes(s.slug)), reading = insights.find((i) => i.service === s.slug);
  const parts = [["overview", "Overview"], ["included", "What's included"], ["examples", "Examples"], ["process", "How we work"], ["faq", "FAQ"]];
  const facts = [["Best for", s.fit], ["Starts with", s.starts], ["You keep", s.keep]];
  return (
    <>
      <SegmentHero id={s.scene} trail={<Trail items={[["Home", "/"], ["Services", "/services"], [s.short, `/services/${s.slug}`]]} />}
        actions={<><a href="#contact" className="btn btn-main">Talk to us about it</a><AskButton className="link" place={`service:${s.slug}`}>Ask a question</AskButton></>} />

      <nav aria-label="On this page" className="sticky top-[calc(var(--header)-1px)] z-30 border-y border-soft/12 bg-obsidian/95 backdrop-blur-md">
        <ul className="wrap flex gap-x-7 overflow-x-auto text-[.93rem] font-semibold [scrollbar-width:none]">{parts.map(([id, t]) => <li key={id} className="shrink-0"><a href={`#${id}`} className="block py-3 text-mute transition-colors hover:text-white">{t}</a></li>)}</ul>
      </nav>

      <section id="overview" aria-labelledby="overview-t" className="scroll-mt-12 py-12 lg:py-16">
        <div className="wrap grid gap-x-16 gap-y-9 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <h2 id="overview-t" className="t-1">{s.what.q}</h2>
            <p className="mt-5 max-w-[62ch] text-[1.08rem] leading-relaxed">{s.what.a}</p>
            <p className="lede mt-4 max-w-[62ch]">{s.intro}</p>
            {(work || reading) && <p className="mt-5 flex flex-wrap gap-x-8 gap-y-2">{work && <Link className="link" href={`/work/${work.slug}`}>Example project: {work.title}</Link>}{reading && <Link className="link" href={`/insights/${reading.slug}`}>Read: {reading.title}</Link>}</p>}
          </div>
          <div className="lg:pt-2">
            <h3 className="t-2">When you need it</h3>
            <ul className="mt-4 border-t border-soft/15">{s.signs.map((x) => <li key={x} className="border-b border-soft/15 py-3.5">{x}</li>)}</ul>
          </div>
          <dl className="grid gap-x-10 gap-y-4 rounded-3xl bg-char-2 p-6 sm:grid-cols-3 lg:col-span-2 lg:p-8">
            {facts.map(([t, d]) => <div key={t}><dt className="text-[.92rem] text-mute">{t}</dt><dd className="mt-1 text-[1.05rem] font-semibold leading-snug">{d}</dd></div>)}
          </dl>
        </div>
      </section>

      <section id="included" aria-labelledby="included-t" className="scroll-mt-12 bg-char py-12 lg:py-16">
        <div className="wrap">
          <h2 id="included-t" className="t-1">What&rsquo;s included</h2>
          <ul className="mt-8 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
            {s.delivers.map((d) => (
              <li key={d.title} className="grid content-start border-t-2 border-violet pt-4 sm:row-span-3 sm:grid-rows-subgrid sm:gap-0">
                <h3 className="t-3">{d.title}</h3>
                <p className="mt-2 text-mute">{d.text}</p>
                <ul className="mt-4 space-y-2 text-[.96rem] font-semibold">{d.list.map((x) => <li key={x} className="flex gap-2.5"><svg viewBox="0 0 20 20" className="mt-1 size-4 shrink-0 text-violet-lit" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m3.5 10.5 4 4 9-9.5" /></svg>{x}</li>)}</ul>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Trades id={s.scene} />

      <section id="process" aria-labelledby="process-t" className="on-light scroll-mt-12 bg-chalk py-12 text-obsidian lg:py-16">
        <div className="wrap">
          <h2 id="process-t" className="t-1">How we work</h2>
          <ol className="mt-8 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
            {s.process.map((p, i) => (
              <li key={p.title}>
                <span aria-hidden className="mb-4 flex items-center"><i className="size-3 shrink-0 rounded-full bg-violet" /><i className={`h-0.5 flex-1 ${i === s.process.length - 1 ? "bg-gradient-to-r from-violet to-transparent" : "bg-violet lg:-mr-8"}`} /></span>
                <h3 className="t-2 !text-[clamp(1.3rem,1.7vw,1.7rem)]">{p.title}</h3>
                <p className="mt-1.5 text-[#4b4858]">{p.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 grid gap-x-12 gap-y-3 border-t border-obsidian/20 pt-6 lg:grid-cols-[auto_1fr]">
            <h3 className="t-3">What we report</h3>
            <ul className="flex flex-wrap gap-x-9 gap-y-2 font-semibold lg:justify-end">{s.measures.map((m) => <li key={m}>{m}</li>)}</ul>
          </div>
        </div>
      </section>

      <FaqSection faqs={s.faqs} title="Questions people ask" className="!min-h-0 scroll-mt-12 !py-12 lg:!py-16">
        <p className="lede mt-4 max-w-[32ch]">Yours is not here? The assistant answers straight away.</p>
        <AskButton className="btn btn-ghost mt-5" place={`service-faq:${s.slug}`}>Ask a question</AskButton>
      </FaqSection>

      <section aria-labelledby="related-t" className="pb-14 lg:pb-16">
        <div className="wrap">
          <h2 id="related-t" className="t-2">Works well with</h2>
          <Lights className="mt-6">
            <ul className="grid gap-x-7 gap-y-5 md:grid-cols-3">
              {s.related.map((r) => { const x = serviceBySlug(r)!; return (
                <li key={r} className="group relative grid grid-cols-[6rem_1fr] items-center gap-x-5">
                  <Scene id={x.scene} pair live={false} sizes="96px" className="rounded-xl" />
                  <div><h3 className="t-3"><Link href={`/services/${r}`} className="after:absolute after:inset-0 after:content-['']">{x.name}</Link></h3><p className="mt-1 text-[.94rem] leading-snug text-mute">{x.line}</p></div>
                </li>
              ); })}
            </ul>
          </Lights>
        </div>
      </section>
      <ContactSection preselect={s.slug} source={`service:${s.slug}`} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Service", name: s.name, description: s.metaDescription, url, serviceType: s.name, image: `${site.url}/scenes/${s.scene}.webp`, provider: { "@id": `${site.url}/#organisation` }, hasOfferCatalog: { "@type": "OfferCatalog", name: s.name, itemListElement: s.delivers.map((d) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: d.title, description: d.text } })) } }} />
    </>
  );
}
