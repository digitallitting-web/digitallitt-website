import type { Metadata } from "next";
import { AskButton } from "@/components/assistant/AskButton";
import { JsonLd } from "@/components/JsonLd";
import { Chapter } from "@/components/sections/Chapter";
import { ContactSection } from "@/components/sections/ContactSection";
import { FaqSection } from "@/components/sections/Faq";
import { Hero } from "@/components/sections/Hero";
import { OneCustomer } from "@/components/sections/OneCustomer";
import { SelectedWork } from "@/components/sections/SelectedWork";
import { WhyDigitallitt } from "@/components/sections/WhyDigitallitt";
import { site } from "@/config/site";
import { generalFaqs } from "@/content/faqs";
import { menuGroups } from "@/content/menu";
import { pageMeta } from "@/lib/seo";

const title = "Digital Marketing Agency for Growing Businesses | Digitallitt";
export const metadata: Metadata = {
  ...pageMeta({ title, description: "Digitallitt is an end-to-end digital marketing agency for strategy, branding, websites, SEO, social media, paid ads, lead generation, CRM and analytics.", path: "/" }),
  title: { absolute: title },
};

export default function Home() {
  return (
    <div data-screens="">
      <Hero />
      {menuGroups.map((g) => <Chapter key={g} name={g} />)}
      <OneCustomer />
      <SelectedWork />
      <WhyDigitallitt />
      <FaqSection faqs={generalFaqs} title="Questions before you start">
        <p className="lede mt-4 max-w-[34ch]">Straight answers about cost, time and ownership.</p>
        <AskButton className="btn btn-ghost mt-6" place="faq">Ask something else</AskButton>
      </FaqSection>
      <ContactSection />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: site.name, url: site.url, publisher: { "@id": `${site.url}/#organisation` } }} />
    </div>
  );
}
