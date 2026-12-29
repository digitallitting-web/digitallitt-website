import Link from "next/link";
import type { CSSProperties } from "react";
import { Lights } from "@/components/scene/Lights";
import { Scene } from "@/components/scene/Scene";
import { Arrow } from "@/components/ui/Arrow";
import { byGroup, groups, type ServiceGroup } from "@/content/services";

const slug = (g: string) => g.toLowerCase().replace(/\W+/g, "-");

/** One stage of growth on one screen: its photographs side by side as a single set, and under each what the service does. */
export function Chapter({ name, h: H = "h2" }: { name: ServiceGroup; h?: "h2" | "h3" }) {
  const g = groups.find((x) => x.name === name)!, list = byGroup(name), n = list.length;
  const id = slug(name), pair = n === 2, wide = n === 4 ? "24vw" : n === 3 ? "32vw" : "33vw";
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="screen">
      <div className={`wrap ${pair ? "gap-x-12 lg:grid lg:grid-cols-[1fr_2.6fr] lg:items-center" : ""}`}>
        <div className={`mb-6 grid items-end gap-x-12 gap-y-2 ${pair ? "lg:mb-0 lg:gap-y-5" : "md:grid-cols-[auto_minmax(0,38ch)] md:justify-between lg:mb-7"}`}>
          <H id={`${id}-title`} className="t-1">{name}</H>
          <p className={`lede ${pair ? "max-w-[38ch]" : "md:text-right"}`}>{g.text}</p>
          {pair && <p className="hidden lg:block"><Link href="/services" className="link">See all services</Link></p>}
        </div>
        <Lights>
          <ul className="set" data-n={n} style={{ "--n": n } as CSSProperties}>
            {list.map((s, i) => (
              <li key={s.slug} className="group">
                <Scene id={s.scene} pair sizes={`(min-width: 768px) ${wide}, ${n === 2 || (n === 3 && i === 0) ? "90vw" : "44vw"}`} />
                <h3 className="t-3 cap mt-3.5 !text-[clamp(1.08rem,1.35vw,1.4rem)] md:mt-5"><Link href={`/services/${s.slug}`} className="after:absolute after:inset-0 after:content-['']">{s.name}</Link></h3>
                <p className="cap mt-1.5 text-[.9rem] leading-snug text-mute md:mt-2 md:text-[.97rem] md:leading-normal"><span className="md:hidden">{s.line}</span><span className="hidden md:inline">{s.promise}</span></p>
                <p className="more cap mt-3 flex items-center gap-2 text-[.92rem] font-bold">What&rsquo;s included <Arrow className="inline size-4 text-violet-lit transition-transform duration-300 group-hover:translate-x-1" /></p>
              </li>
            ))}
          </ul>
        </Lights>
      </div>
    </section>
  );
}
