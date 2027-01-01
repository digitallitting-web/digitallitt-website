import type { Metadata } from "next";
import { Banner } from "@/components/banner/Banner";
import { AskLine } from "@/components/home/AskLine";
import { Day } from "@/components/home/Day";
import { Industries } from "@/components/home/Industries";
import { Portfolio } from "@/components/home/Portfolio";
import { Questions } from "@/components/home/Questions";
import { Roots } from "@/components/home/Roots";
import { SmallPrint } from "@/components/home/SmallPrint";
import { Who } from "@/components/home/Who";
import { JsonLd } from "@/components/JsonLd";
import { site } from "@/config/site";
import { pageMeta } from "@/lib/seo";
import "@/components/home/home.css";

const title = "Digital Marketing Agency in Hyderabad | Digitallitt";
export const metadata: Metadata = {
  ...pageMeta({ title, description: "Digitallitt is an end-to-end digital marketing agency in Hyderabad for branding, websites, SEO, social media, Google and Meta ads, lead generation and CRM.", path: "/" }),
  title: { absolute: title },
};

/** Nine screens: who we are, what we do, why us, for whom, our work, where we are from, questions and one line to write on. Everything else has its own page. */
export default function Home() {
  return (
    <div data-screens="">
      <Banner />
      <Who />
      <Day />
      <SmallPrint />
      <Industries />
      <Portfolio />
      <Roots />
      <Questions />
      <AskLine />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: site.name, url: site.url, publisher: { "@id": `${site.url}/#organisation` } }} />
    </div>
  );
}
