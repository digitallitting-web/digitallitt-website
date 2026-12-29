import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { Panels } from "@/components/plan/Panels";
import { Plan } from "@/components/plan/Plan";
import { ClosingCta, PageIntro } from "@/components/ui/PageIntro";
import { site } from "@/config/site";
import { byGroup, groups, services } from "@/content/services";
import { pageMeta } from "@/lib/seo";
import "@/components/plan/plan.css";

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
      <section id="plan" aria-labelledby="plan-title" className="plan-sec screen"><div className="wrap"><Plan /></div></section>
      {groups.map((g, k) => (
        <section key={g.name} id={anchor(g.name)} aria-labelledby={`${anchor(g.name)}-t`} className={`py-11 lg:py-14 ${k % 2 ? "" : "bg-char"}`}>
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-1.5">
              <h2 id={`${anchor(g.name)}-t`} className="t-1">{g.name}</h2>
              <p className="lede max-w-[44ch] md:text-right">{g.text}</p>
            </div>
            <div className="mt-6"><Panels label={g.name} items={byGroup(g.name).map((x) => ({ slug: x.slug, name: x.name, line: x.line, scene: x.scene, delivers: x.delivers.map((d) => d.title) }))} /></div>
          </div>
        </section>
      ))}
      <ClosingCta title="Not sure where to start? Ask us." place="services" />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: "Digital marketing services", itemListElement: services.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.name, url: `${site.url}/services/${s.slug}` })) }} />
    </>
  );
}
