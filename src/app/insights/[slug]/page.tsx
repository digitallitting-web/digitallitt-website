import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { ClosingCta, Trail } from "@/components/ui/PageIntro";
import { insightBySlug, insights } from "@/content/insights";
import { serviceBySlug } from "@/content/services";
import { site } from "@/config/site";
import { longDate, pageMeta } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => insights.map((i) => ({ slug: i.slug }));
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const i = insightBySlug((await params).slug);
  return i ? pageMeta({ title: i.title, description: i.summary, path: `/insights/${i.slug}`, image: i.image, type: "article" }) : {};
}

export default async function InsightPage({ params }: Props) {
  const i = insightBySlug((await params).slug);
  if (!i) notFound();
  const s = serviceBySlug(i.service)!;
  const more = insights.filter((x) => x !== i).slice(0, 2);
  return (
    <>
      <article className="wrap pb-14 pt-[calc(var(--header)+1.25rem)] lg:pt-[calc(var(--header)+2.25rem)]">
        <Trail items={[["Home", "/"], ["Insights", "/insights"], [i.title, `/insights/${i.slug}`]]} />
        <h1 className="t-1 mt-3 max-w-[24ch]">{i.title}</h1>
        <p className="mt-3 text-[.94rem] font-semibold text-mute"><time dateTime={i.date}>{longDate(i.date)}</time>, {i.minutes} minute read</p>
        <div className="relative mt-6 aspect-[3/2] overflow-hidden rounded-2xl md:aspect-[21/9]"><Image src={i.image} alt={i.imageAlt} fill priority sizes="92vw" className="object-cover" /></div>
        <div className="mt-10 grid gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,42rem)_1fr]">
          <div className="prose">
            {i.body.map((b, k) => b.h ? <h2 key={k}>{b.h}</h2> : b.list ? <ul key={k}>{b.list.map((x) => <li key={x}>{x}</li>)}</ul> : <p key={k}>{b.p}</p>)}
          </div>
          <aside className="space-y-10 lg:sticky lg:top-28 lg:self-start lg:justify-self-end lg:pl-8">
            <div className="max-w-[20rem]"><h2 className="t-3">Want this done for you?</h2><p className="mt-2 text-mute">{s.line}.</p><Link href={`/services/${s.slug}`} className="link mt-3 inline-block">{s.name}</Link></div>
            <div className="max-w-[20rem]"><h2 className="t-3">Read next</h2><ul className="mt-2">{more.map((m) => <li key={m.slug}><Link className="block py-2.5 font-semibold text-mute hover:text-white" href={`/insights/${m.slug}`}>{m.title}</Link></li>)}</ul></div>
          </aside>
        </div>
      </article>
      <ClosingCta place={`insight-${i.slug}`} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: i.title, description: i.summary, datePublished: i.date, image: `${site.url}${i.image}`, mainEntityOfPage: `${site.url}/insights/${i.slug}`, author: { "@id": `${site.url}/#organisation` }, publisher: { "@id": `${site.url}/#organisation` } }} />
    </>
  );
}
