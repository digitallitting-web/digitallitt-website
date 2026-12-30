import type { Metadata } from "next";
import { Banner } from "@/components/banner/Banner";
import { AskLine } from "@/components/home/AskLine";
import { Industries } from "@/components/home/Industries";
import { Offer } from "@/components/home/Offer";
import { Who } from "@/components/home/Who";
import { JsonLd } from "@/components/JsonLd";
import { site } from "@/config/site";
import { pageMeta } from "@/lib/seo";
import "@/components/home/home.css";

const title = "Digital Marketing Agency for Growing Businesses | Digitallitt";
export const metadata: Metadata = {
  ...pageMeta({ title, description: "Digitallitt is an end-to-end digital marketing agency for strategy, branding, websites, SEO, social media, paid ads, lead generation, CRM and analytics.", path: "/" }),
  title: { absolute: title },
};

/** Who we are, what we do, who we do it for and how to reach us. Everything else has its own page. */
export default function Home() {
  return (
    <div data-screens="">
      <Banner />
      <Who />
      <Offer />
      <Industries />
      <AskLine />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: site.name, url: site.url, publisher: { "@id": `${site.url}/#organisation` } }} />
    </div>
  );
}
