import Image from "next/image";
import Link from "next/link";
import { WhyDigitallitt } from "@/components/sections/WhyDigitallitt";
import { ClosingCta, PageIntro } from "@/components/ui/PageIntro";
import { site } from "@/config/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "About Our Digital Marketing Agency", description: "Digitallitt is an end-to-end digital marketing agency and growth partner. One team connects strategy, branding, websites, search, advertising and automation.", path: "/about" });

const stages: [string, string, string, string][] = [
  ["Business", "What you sell, who it is for and what makes it worth choosing.", "Strategy", "/services/digital-strategy-consulting"],
  ["Brand", "A name, a look and a voice people remember after one visit.", "Branding", "/services/branding-creative-design"],
  ["Visibility", "Being in the right place when somebody goes looking.", "SEO", "/services/search-engine-optimization"],
  ["Revenue", "Enquiries that are answered, followed up and turned into customers.", "CRM & Automation", "/services/crm-marketing-automation"],
];

export default function About() {
  return (
    <>
      <PageIntro title="We light the way from first impression to repeat customer." text={`Digitallitt is an ${site.positioning.charAt(0).toLowerCase()}${site.positioning.slice(1)}. We plan, make, promote, automate and measure, so you have one team to call and one plan to follow.`} trail={[["Home", "/"], ["About", "/about"]]} />
      <div className="wrap"><div className="relative aspect-[4/3] overflow-hidden rounded-2xl md:aspect-[2.4/1]"><Image src="/scenes/hero.webp" alt="A brass machine that carries one small object for every Digitallitt service. Computer-generated image." fill priority sizes="88vw" className="object-cover object-[78%_50%] md:object-[50%_48%]" /></div></div>
      <section className="wrap py-12 lg:py-16" aria-labelledby="story">
        <h2 id="story" className="t-1 max-w-[18ch]">From Business to Brand. From Visibility to Revenue.</h2>
        <p className="lede mt-4 max-w-[60ch]">Good businesses are often the hardest to find online. The owner is busy running them. Our job is to close that gap in an order that makes sense.</p>
        <ol className="mt-9 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {stages.map(([t, d, l, h], i) => (
            <li key={t} className="flex flex-col items-start">
              <span aria-hidden className="mb-4 flex w-full items-center"><i className="size-3 shrink-0 rounded-full bg-violet-lit shadow-[0_0_14px_rgb(123_77_255)]" /><i className={`h-0.5 flex-1 ${i === 3 ? "bg-gradient-to-r from-blue to-transparent" : "lit-line lg:-mr-8"}`} /></span>
              <h3 className="t-2">{t}</h3><p className="mt-2 text-mute">{d}</p><Link href={h} className="link mt-3">{l}</Link>
            </li>
          ))}
        </ol>
      </section>
      <WhyDigitallitt />
      <section className="wrap grid items-center gap-x-16 gap-y-8 py-12 lg:grid-cols-2 lg:py-16">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl"><Image src="/photos/p-shelf.webp" alt="Shelves of handmade vases, bowls and cups. Computer-generated image." fill sizes="(min-width: 1024px) 44vw, 92vw" className="object-cover" /></div>
        <div>
          <h2 className="t-2 max-w-[18ch]">Built for owners who are good at what they do</h2>
          <p className="lede mt-5 max-w-[48ch]">Shops, clinics, studios, restaurants, consultants, manufacturers. If your customers are happy and there are simply not enough of them yet, we should talk.</p>
          <p className="lede mt-4 max-w-[48ch]">You will know who is working on your account, what they are doing this month and why it comes before everything else on the list.</p>
        </div>
      </section>
      <ClosingCta title="Bring us your business as it is." place="about" />
    </>
  );
}
