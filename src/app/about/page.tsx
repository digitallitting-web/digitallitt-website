import { Team } from "@/components/about/Team";
import { OneCustomer } from "@/components/sections/OneCustomer";
import { WhyDigitallitt } from "@/components/sections/WhyDigitallitt";
import { ClosingCta } from "@/components/ui/PageIntro";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "About Our Digital Marketing Agency", description: "Digitallitt is an end-to-end digital marketing agency started by three people experienced in digital marketing, development, automation, SEO and advertising.", path: "/about" });

export default function About() {
  return (
    <div data-screens="">
      <Team />
      <OneCustomer />
      <WhyDigitallitt />
      <ClosingCta title="Bring us your business as it is." place="about" />
    </div>
  );
}
