import Link from "next/link";
import { ClosingCta, PageIntro } from "@/components/ui/PageIntro";
import { Arrow } from "@/components/ui/Arrow";
import { byGroup, groups } from "@/content/services";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Digital Marketing Services", description: "Strategy, branding, websites, SEO, local SEO, content, social media, performance marketing, lead generation, CRM automation and analytics from one team.", path: "/services" });

export default function Services() {
  return (
    <>
      <PageIntro title="Every stage of digital growth, under one roof." text="Take one service or the whole system. Each is useful alone, and each gets better when the next one is connected." trail={[["Home", "/"], ["Services", "/services"]]} />
      <div className="wrap space-y-24 pb-28">
        {groups.map((g) => (
          <section key={g.name} aria-labelledby={g.name.replace(/\W+/g, "-")} className="grid gap-x-16 gap-y-8 lg:grid-cols-[1fr_2fr]">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 id={g.name.replace(/\W+/g, "-")} className="t-2">{g.name}</h2>
              <p className="mt-4 max-w-[32ch] text-mute">{g.text}</p>
            </div>
            <ul className="border-t border-soft/15">
              {byGroup(g.name).map((s) => (
                <li key={s.slug} className="border-b border-soft/15">
                  <Link href={`/services/${s.slug}`} className="row-link group grid items-center gap-x-8 gap-y-1 py-7 md:grid-cols-[1.35fr_1fr_auto]">
                    <span className="font-display text-[clamp(1.35rem,2.2vw,2.05rem)] font-semibold leading-tight tracking-[-.03em]">{s.name}</span>
                    <span className="text-mute transition-colors group-hover:text-soft">{s.line}</span>
                    <Arrow className="hidden size-6 text-violet-lit transition-transform duration-300 group-hover:translate-x-1.5 md:block" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <ClosingCta title="Not sure where to start? Ask us." place="services" />
    </>
  );
}
