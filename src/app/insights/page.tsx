import Image from "next/image";
import Link from "next/link";
import { ClosingCta, PageIntro } from "@/components/ui/PageIntro";
import { insights } from "@/content/insights";
import { longDate, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Insights", description: "Practical notes on strategy, search, automation and reporting for business owners.", path: "/insights" });

export default function Insights() {
  return (
    <>
      <PageIntro title="Plain advice on digital growth." text="Short reads for people who run a business and do not have time for theory." trail={[["Home", "/"], ["Insights", "/insights"]]} />
      <ul className="wrap pb-28">
        {insights.map((i, k) => (
          <li key={i.slug} className="border-t border-soft/15">
            <article className="row-link group relative grid items-center gap-x-12 gap-y-6 py-10 md:grid-cols-[1.5fr_1fr]">
              <div>
                <p className="font-semibold text-mute"><time dateTime={i.date}>{longDate(i.date)}</time>, {i.minutes} minute read</p>
                <h2 className="t-2 mt-3 max-w-[20ch]"><Link href={`/insights/${i.slug}`} className="after:absolute after:inset-0 after:content-['']">{i.title}</Link></h2>
                <p className="lede mt-4 max-w-[48ch]">{i.summary}</p>
              </div>
              <div className="relative aspect-[3/2] overflow-hidden rounded-2xl"><Image src={i.image} alt={i.imageAlt} fill priority={k === 0} sizes="(min-width: 768px) 36vw, 92vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" /></div>
            </article>
          </li>
        ))}
      </ul>
      <ClosingCta title="Prefer to talk it through?" place="insights" />
    </>
  );
}
