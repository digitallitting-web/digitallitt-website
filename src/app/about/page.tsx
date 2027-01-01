import { Team } from "@/components/about/Team";
import { Roots } from "@/components/home/Roots";
import { OneCustomer } from "@/components/sections/OneCustomer";
import { WhyDigitallitt } from "@/components/sections/WhyDigitallitt";
import { ClosingCta } from "@/components/ui/PageIntro";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "About Our Hyderabad Marketing Agency", description: "Digitallitt is an end-to-end digital marketing agency in Hyderabad. Meet an experienced team for strategy, development, automation, SEO and advertising.", path: "/about" });

export default function About() {
  return (
    <div data-screens="">
      <Team />
      <OneCustomer />
      <WhyDigitallitt />
      <Roots />
      <ClosingCta title="Bring us your business as it is." place="about" />
    </div>
  );
}
