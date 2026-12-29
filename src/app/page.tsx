import type { Metadata } from "next";
import { Journey } from "@/components/journey/Journey";
import { ContactSection } from "@/components/sections/ContactSection";
import { Ecosystem } from "@/components/sections/Ecosystem";
import { SelectedWork } from "@/components/sections/SelectedWork";
import { WhyDigitallitt } from "@/components/sections/WhyDigitallitt";
import { JsonLd } from "@/components/JsonLd";
import { site } from "@/config/site";
import { pageMeta } from "@/lib/seo";

const title = "Digitallitt | End-to-End Digital Marketing Agency";
export const metadata: Metadata = {
  ...pageMeta({ title, description: "Digitallitt connects branding, websites, SEO, social media, advertising, lead generation, CRM and analytics into one digital growth system for your business.", path: "/" }),
  title: { absolute: title },
};

export default function Home() {
  return (
    <>
      <Journey />
      <Ecosystem />
      <SelectedWork />
      <WhyDigitallitt />
      <ContactSection />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: site.name, url: site.url, publisher: { "@id": `${site.url}/#organisation` } }} />
    </>
  );
}
