import Link from "next/link";
import { notFound } from "next/navigation";
import { AskButton } from "@/components/assistant/AskButton";
import { JsonLd } from "@/components/JsonLd";
import { Lights } from "@/components/scene/Lights";
import { Scene } from "@/components/scene/Scene";
import { ContactSection } from "@/components/sections/ContactSection";
import { DemoStage } from "@/components/sections/DemoStage";
import { FaqSection } from "@/components/sections/Faq";
import { Trail } from "@/components/ui/PageIntro";
import { insights } from "@/content/insights";
import { serviceBySlug, services } from "@/content/services";
import { projects } from "@/content/work";
import { site } from "@/config/site";
import { pageMeta } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => services.map((s) => ({ slug: s.slug }));
/** "Lead generation" becomes "lead generation" inside a sentence; SEO and CRM stay as they are */
const inText = (t: string) => t.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase());
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const s = serviceBySlug((await params).slug);
  return s ? pageMeta({ title: s.metaTitle, description: s.metaDescription, path: `/services/${s.slug}` }) : {};
}

/** Every service page has the same order, so visitors can compare: what it is, what is included, an example, the steps, questions. */
export default async function ServicePage({ params }: Props) {
  const s = serviceBySlug((await params).slug);
  if (!s) notFound();
  const url = `${site.url}/services/${s.slug}`;
  const work = projects.find((p) => p.services.includes(s.slug)), reading = insights.find((i) => i.service === s.slug);
  const parts = [["overview", "Overview"], ["included", "What's included"], ["example", "Example"], ["process", "How we work"], ["faq", "FAQ"]];
  const facts = [["Best for", s.fit], ["Starts with", s.starts], ["You keep", s.keep]];
  return (
    <>
      <header className="wrap grid items-center gap-x-14 gap-y-8 pb-10 pt-[calc(var(--header)+1rem)] lg:min-h-[min(calc(100svh-3.5rem),52rem)] lg:grid-cols-[1.12fr_1fr] lg:pb-8">
        <div>
          <Trail items={[["Home", "/"], ["Services", "/services"], [s.short, `/services/${s.slug}`]]} />
          <h1 className="t-hero mt-2.5 !text-[clamp(2.1rem,min(3.9vw,7.4svh),3.9rem)]">{s.name}</h1>
          <p className="t-2 mt-3 font-display text-violet-lit">{s.headline}</p>
          <p className="lede mt-4 max-w-[54ch]">{s.promise}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#contact" className="btn btn-primary">Talk to us about {inText(s.short)}</a>
            <AskButton className="btn btn-ghost" place={`service:${s.slug}`}>Ask a question</AskButton>
          </div>
          <dl className="mt-8 grid gap-x-8 gap-y-3 border-t border-soft/15 pt-5 sm:grid-cols-3">
            {facts.map(([t, d]) => <div key={t} className="grid grid-cols-[6.5rem_1fr] sm:block"><dt className="text-[.88rem] text-mute">{t}</dt><dd className="text-[.96rem] font-semibold leading-snug sm:mt-1">{d}</dd></div>)}
          </dl>
        </div>
        <Lights className="row-start-1 lg:col-start-2">
          <Scene id={s.scene} pair priority sizes="(min-width: 1024px) 42vw, 88vw" className="ml-auto !aspect-[5/4] rounded-3xl max-lg:mt-2 lg:!aspect-square lg:max-w-[min(100%,72svh)]" />
        </Lights>
      </header>

      <nav aria-label="On this page" className="sticky top-[calc(var(--header)-1px)] z-30 border-y border-soft/12 bg-obsidian/95 backdrop-blur-md">
        <ul className="wrap flex gap-x-7 overflow-x-auto text-[.93rem] font-semibold [scrollbar-width:none]">{parts.map(([id, t]) => <li key={id} className="shrink-0"><a href={`#${id}`} className="block py-3 text-mute transition-colors hover:text-white">{t}</a></li>)}</ul>
      </nav>

      <section id="overview" aria-labelledby="overview-t" className="scroll-mt-12 py-12 lg:py-16">
        <div className="wrap grid gap-x-16 gap-y-9 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <h2 id="overview-t" className="t-1">{s.what.q}</h2>
            <p className="mt-5 max-w-[62ch] text-[1.08rem] leading-relaxed">{s.what.a}</p>
            <p className="lede mt-4 max-w-[62ch]">{s.intro}</p>
          </div>
          <div className="lg:pt-2">
            <h3 className="t-2">When you need it</h3>
            <ul className="mt-4 border-t border-soft/15">{s.signs.map((x) => <li key={x} className="border-b border-soft/15 py-3.5">{x}</li>)}</ul>
          </div>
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

      <section id="example" aria-labelledby="example-t" className="scroll-mt-12 py-12 lg:py-16">
        <div className="wrap grid items-center gap-x-16 gap-y-9 lg:grid-cols-[1fr_1.45fr]">
          <div>
            <h2 id="example-t" className="t-1 max-w-[16ch]">{s.demo.title}</h2>
            <p className="lede mt-4 max-w-[46ch]">{s.demo.text}</p>
            <p className="mt-5 max-w-[46ch] text-[.92rem] text-mute">An illustration with an invented shop and example figures. No partnership with any platform shown is implied.</p>
            {(work || reading) && <p className="mt-6 flex flex-col items-start gap-2">{work && <Link className="link" href={`/work/${work.slug}`}>Example project: {work.title}</Link>}{reading && <Link className="link" href={`/insights/${reading.slug}`}>Read: {reading.title}</Link>}</p>}
          </div>
          <DemoStage id={s.scene} />
        </div>
      </section>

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
