import Image from "next/image";
import Link from "next/link";
import { projects, type Project } from "@/content/work";
import { Arrow } from "@/components/ui/Arrow";

export function ProjectTile({ p, h: H = "h3", sizes, priority, small, className = "aspect-[4/3]" }: { p: Project; h?: "h2" | "h3"; sizes: string; priority?: boolean; /** title only on phones */ small?: boolean; className?: string }) {
  return (
    <article className="group relative flex h-full flex-col">
      <div className={`relative overflow-hidden rounded-2xl bg-char-2 ${className}`}>
        <Image src={p.cover} alt={p.coverAlt} fill sizes={sizes} priority={priority} className="object-cover transition-[scale] duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.035]" />
      </div>
      <div className="mt-3.5 flex items-start justify-between gap-5">
        <div>
          <H className="t-3"><Link href={`/work/${p.slug}`} className="after:absolute after:inset-0 after:content-['']">{p.title}</Link></H>
          <p className={`mt-1 max-w-[52ch] text-[.95rem] leading-snug text-mute ${small ? "max-sm:hidden" : ""}`}>{p.summary}</p>
        </div>
        <Arrow dir="up-right" className={`mt-1 size-5 shrink-0 ${small ? "max-sm:hidden" : ""} text-violet-lit transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5`} />
      </div>
    </article>
  );
}
export const DemonstrationNote = ({ className = "" }: { className?: string }) => <p className={`lede max-w-[46ch] ${className}`}>Demonstration projects for an invented shop, made to show how we work. Client projects appear here once each client approves them.</p>;

export function SelectedWork() {
  const [first, ...rest] = projects;
  return (
    <section aria-labelledby="work-title" className="screen">
      <div className="wrap">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-12 gap-y-2 lg:mb-7">
          <h2 id="work-title" className="t-1">Selected Work</h2>
          <p className="lede max-w-[52ch] md:text-right">{projects.every((p) => p.demonstration) && "Demonstrations for an invented shop, not client results. "}<Link href="/work" className="link whitespace-nowrap !text-soft">See all work</Link></p>
        </div>
        <div className="grid gap-x-7 gap-y-6 lg:grid-cols-[1.62fr_1fr]">
          <ProjectTile p={first} sizes="(min-width: 1024px) 52vw, 88vw" className="aspect-[3/2] lg:aspect-auto lg:h-full lg:min-h-0" />
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-7 lg:grid-cols-1 lg:gap-y-6">
            {rest.slice(0, 2).map((p) => <ProjectTile key={p.slug} p={p} small sizes="(min-width: 1024px) 32vw, 44vw" className="aspect-[16/10] lg:aspect-auto lg:h-[min(20svh,14rem)]" />)}
          </div>
        </div>
      </div>
    </section>
  );
}
