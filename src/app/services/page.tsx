import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { Lights } from "@/components/scene/Lights";
import { Scene } from "@/components/scene/Scene";
import { ClosingCta, PageIntro } from "@/components/ui/PageIntro";
import { site } from "@/config/site";
import { byGroup, groups, services } from "@/content/services";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Digital Marketing Services: Brand, SEO & Ads", description: "All thirteen Digitallitt services: strategy, branding, website design, content, SEO, local SEO, social media, paid ads, lead generation, CRM and analytics.", path: "/services" });
const anchor = (g: string) => g.toLowerCase().replace(/\W+/g, "-");

export default function Services() {
  return (
    <>
      <PageIntro title="Digital marketing services, from first plan to final report." text="Take one service or the whole system. Each is useful alone, and each gets better when the next one is connected." trail={[["Home", "/"], ["Services", "/services"]]}>
        <nav aria-label="Service groups" className="mt-7">
          <ul className="flex flex-wrap gap-2.5">{groups.map((g) => <li key={g.name}><a href={`#${anchor(g.name)}`} className="btn btn-ghost !min-h-10 !px-4 !py-1.5 !text-[.92rem]">{g.name}</a></li>)}</ul>
        </nav>
      </PageIntro>
      {groups.map((g, k) => (
        <section key={g.name} id={anchor(g.name)} aria-labelledby={`${anchor(g.name)}-t`} className={`py-11 lg:py-14 ${k % 2 ? "" : "bg-char"}`}>
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-1.5">
              <h2 id={`${anchor(g.name)}-t`} className="t-1">{g.name}</h2>
              <p className="lede max-w-[44ch] md:text-right">{g.text}</p>
            </div>
            <Lights className="mt-7">
              <ul className={`grid gap-x-10 gap-y-8 ${byGroup(g.name).length === 3 ? "lg:grid-cols-3 lg:gap-x-8" : "lg:grid-cols-2"}`}>
                {byGroup(g.name).map((s, _, all) => (
                  <li key={s.slug} className={`group relative grid grid-cols-[6.5rem_1fr] items-start gap-x-4 sm:grid-cols-[13rem_1fr] sm:gap-x-6 ${all.length === 3 ? "lg:grid-cols-[clamp(8rem,11vw,11rem)_1fr] lg:gap-x-5" : ""}`}>
                    <Scene id={s.scene} pair sizes="(min-width: 640px) 208px, 104px" className="rounded-xl" />
                    <div>
                      <h3 className="t-3"><Link href={`/services/${s.slug}`} className="after:absolute after:inset-0 after:content-['']">{s.name}</Link></h3>
                      <p className="mt-1.5 text-[.96rem] leading-snug text-mute">{s.line}.</p>
                      <ul className="mt-3 hidden space-y-1 text-[.94rem] sm:block">{s.delivers.map((d) => <li key={d.title} className="flex gap-2.5"><span aria-hidden className="mt-[.72em] h-0.5 w-3 shrink-0 bg-violet-lit" />{d.title}</li>)}</ul>
                      <p className="mt-2.5 text-[.92rem] font-bold text-violet-lit transition-colors group-hover:text-white sm:mt-3.5">What&rsquo;s included</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Lights>
          </div>
        </section>
      ))}
      <ClosingCta title="Not sure where to start? Ask us." place="services" />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: "Digital marketing services", itemListElement: services.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.name, url: `${site.url}/services/${s.slug}` })) }} />
    </>
  );
}
