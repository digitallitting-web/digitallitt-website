import { JsonLd } from "@/components/JsonLd";
import { Plan } from "@/components/plan/Plan";
import { Segment } from "@/components/segments/Segment";
import { Story } from "@/components/segments/Story";
import { FirstMonths } from "@/components/sections/FirstMonths";
import { Piles } from "@/components/sections/Piles";
import { ClosingCta, Trail } from "@/components/ui/PageIntro";
import { site } from "@/config/site";
import { byGroup, groups, services } from "@/content/services";
import { pageMeta } from "@/lib/seo";
import "@/components/plan/plan.css";

export const metadata = pageMeta({ title: "Digital Marketing Services in Hyderabad", description: "All thirteen Digitallitt services: strategy, branding, website design, content, SEO, local SEO, social media, paid ads, lead generation, CRM and analytics.", path: "/services" });
const anchor = (g: string) => g.toLowerCase().replace(/\W+/g, "-");

/** First the question what a visitor wants, then the four groups, one screen each, with the services side by side, how the work begins and what it is paid for. */
export default function Services() {
  return (
    <div data-screens="">
      <section id="plan" aria-labelledby="plan-title" className="plan-sec screen"><div className="wrap"><Plan h="h1" trail={<Trail items={[["Home", "/"], ["Services", "/services"]]} />} /></div></section>
      {groups.map((g) => (
        <Story key={g.name} id={anchor(g.name)} name={g.name} text={g.text} tabs={byGroup(g.name).map((s) => s.short)}>
          {byGroup(g.name).map((s) => <Segment key={s.slug} id={s.scene} />)}
        </Story>
      ))}
      <FirstMonths />
      <Piles />
      <ClosingCta title="Not sure where to start? Ask us." place="services" />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: "Digital marketing services", itemListElement: services.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.name, url: `${site.url}/services/${s.slug}` })) }} />
    </div>
  );
}
