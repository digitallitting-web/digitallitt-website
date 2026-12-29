import type { Metadata } from "next";
import { AskButton } from "@/components/assistant/AskButton";
import { JsonLd } from "@/components/JsonLd";
import { Guide } from "@/components/motion/Guide";
import { Plan } from "@/components/plan/Plan";
import { Segment } from "@/components/segments/Segment";
import { ContactSection } from "@/components/sections/ContactSection";
import { FaqTalk } from "@/components/sections/Faq";
import { Hero } from "@/components/sections/Hero";
import { OneCustomer } from "@/components/sections/OneCustomer";
import { SelectedWork } from "@/components/sections/SelectedWork";
import { WhyDigitallitt } from "@/components/sections/WhyDigitallitt";
import { site } from "@/config/site";
import { generalFaqs } from "@/content/faqs";
import { menuBySlug } from "@/content/menu";
import { segmentOrder, segments } from "@/content/segments";
import { pageMeta } from "@/lib/seo";
import "@/components/plan/plan.css";
import "@/components/segments/segments.css";

const title = "Digital Marketing Agency for Growing Businesses | Digitallitt";
export const metadata: Metadata = {
  ...pageMeta({ title, description: "Digitallitt is an end-to-end digital marketing agency for strategy, branding, websites, SEO, social media, paid ads, lead generation, CRM and analytics.", path: "/" }),
  title: { absolute: title },
};

const stops = [{ id: "start", name: "Start" }, { id: "services", name: "Your plan" }, ...segmentOrder.map((id) => ({ id: segments[id].slug, name: menuBySlug(segments[id].slug)!.short })), { id: "growth", name: "All together" }, { id: "work", name: "Our work" }, { id: "why", name: "Why us" }, { id: "faq", name: "Questions" }, { id: "contact", name: "Contact" }];

export default function Home() {
  return (
    <div data-screens="">
      <Hero />
      <section id="services" aria-labelledby="plan-title" className="plan-sec screen"><div className="wrap"><Plan /></div></section>
      {segmentOrder.map((id) => <Segment key={id} id={id} />)}
      <OneCustomer />
      <SelectedWork />
      <WhyDigitallitt />
      <FaqTalk faqs={generalFaqs} title="Questions before you start">
        <p className="lede mt-4 max-w-[34ch]">Straight answers about cost, time and ownership.</p>
        <AskButton className="btn btn-ghost mt-6" place="faq">Ask something else</AskButton>
      </FaqTalk>
      <ContactSection />
      <Guide stops={stops} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: site.name, url: site.url, publisher: { "@id": `${site.url}/#organisation` } }} />
    </div>
  );
}
