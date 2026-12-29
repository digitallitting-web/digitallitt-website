import { DemonstrationNote, ProjectTile } from "@/components/sections/SelectedWork";
import { ClosingCta, PageIntro } from "@/components/ui/PageIntro";
import { projects } from "@/content/work";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Our Work", description: "Branding, website and campaign projects by Digitallitt, shown from brief to finished system.", path: "/work" });

export default function Work() {
  return (
    <>
      <PageIntro title="Work you can take apart." text="Each project shows the brief, the decisions and the finished pieces." trail={[["Home", "/"], ["Our Work", "/work"]]}>
        {projects.some((p) => p.demonstration) && <div className="mt-6"><DemonstrationNote /></div>}
      </PageIntro>
      <div className="wrap space-y-20 pb-28">{projects.map((p, i) => <ProjectTile key={p.slug} p={p} wide h="h2" priority={i === 0} />)}</div>
      <ClosingCta title="Yours could be next." place="work" />
    </>
  );
}
