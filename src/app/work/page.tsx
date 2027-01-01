import { DemonstrationNote, ProjectTile } from "@/components/sections/SelectedWork";
import { Keys } from "@/components/sections/Keys";
import { ClosingCta, PageIntro } from "@/components/ui/PageIntro";
import { projects } from "@/content/work";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Our Work: Branding, Website & Campaign Projects", description: "See how Digitallitt works: branding, website design and campaign projects shown from the brief to the finished pieces. Demonstration projects are labelled.", path: "/work" });

export default function Work() {
  return (
    <>
      <PageIntro title="Work you can take apart." text="Each project shows the brief, the decisions and the finished pieces." trail={[["Home", "/"], ["Our Work", "/work"]]}>
        {projects.some((p) => p.demonstration) && <DemonstrationNote className="mt-5 !max-w-[70ch] !text-[.98rem]" />}
      </PageIntro>
      <div className="wrap grid gap-x-7 gap-y-10 pb-16 md:grid-cols-2 lg:grid-cols-3">{projects.map((p, i) => <ProjectTile key={p.slug} p={p} h="h2" priority={i < 2} sizes="(min-width: 1024px) 29vw, (min-width: 768px) 42vw, 88vw" className="aspect-[4/5] max-md:aspect-[4/3]" />)}</div>
      <Keys />
      <ClosingCta title="Yours could be next." place="work" />
    </>
  );
}
