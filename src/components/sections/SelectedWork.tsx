import Link from "next/link";
import { projects, type Project } from "@/content/work";
import { Arrow } from "@/components/ui/Arrow";
import { WorkPreview } from "./WorkPreview";

export function ProjectTile({ p, wide, priority, h: H = "h3" }: { p: Project; wide?: boolean; priority?: boolean; h?: "h2" | "h3" }) {
  return (
    <article className="group relative">
      <WorkPreview cover={p.cover} alt={p.coverAlt} reveal={p.gallery[0].src} priority={priority} className={wide ? "aspect-[4/3] md:aspect-[2/1]" : "aspect-[4/3]"} sizes={wide ? "(min-width: 1472px) 1330px, 92vw" : "(min-width: 768px) 46vw, 92vw"} />
      <div className="mt-5 flex items-start justify-between gap-6">
        <div>
          <H className="t-3 !text-[clamp(1.45rem,2.1vw,2rem)]"><Link href={`/work/${p.slug}`} className="after:absolute after:inset-0 after:content-['']">{p.title}</Link></H>
          <p className="mt-2 max-w-[48ch] text-mute">{p.summary}</p>
          <p className="mt-2 font-semibold">{p.disciplines.join(", ")}</p>
        </div>
        <Arrow dir="up-right" className="mt-2 size-6 shrink-0 text-violet-lit transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" />
      </div>
    </article>
  );
}
export const DemonstrationNote = () => <p className="max-w-[56ch] text-mute">These are demonstration projects for a fictional shop, made to show how we work. Client projects will appear here once each client has approved them.</p>;

export function SelectedWork() {
  const [first, ...rest] = projects;
  const demo = projects.every((p) => p.demonstration);
  return (
    <section aria-labelledby="work-title" className="relative bg-char py-24 lg:py-32">
      <div className="wrap">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-x-12 gap-y-5">
          <h2 id="work-title" className="t-1">Selected Work</h2>
          {demo && <DemonstrationNote />}
        </div>
        <ProjectTile p={first} wide />
        <div className="mt-16 grid gap-x-8 gap-y-14 md:grid-cols-2">{rest.slice(0, 2).map((p) => <ProjectTile key={p.slug} p={p} />)}</div>
        <p className="mt-14"><Link href="/work" className="link">See all work</Link></p>
      </div>
    </section>
  );
}
