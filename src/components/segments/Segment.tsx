import Link from "next/link";
import type { CSSProperties } from "react";
import { Act } from "@/components/motion/Act";
import { Words } from "@/components/motion/Words";
import { Arrow } from "@/components/ui/Arrow";
import { menuBySlug } from "@/content/menu";
import { segments } from "@/content/segments";
import type { SceneId } from "@/content/scenes";
import { Piece } from "./Piece";

/** how each segment arrives; no two neighbours share one */
const enter: Record<SceneId, string> = { strategy: "lift", branding: "iris", local: "tilt", seo: "sheet", website: "window", content: "shutter", management: "lift", marketing: "fade", performance: "iris", conversion: "sheet", leads: "fade", crm: "rise", analytics: "shutter" };

/** One service on one screen: its promise in words and a moving picture of what it does. */
export function Segment({ id }: { id: SceneId }) {
  const s = segments[id];
  return (
    <Act id={s.slug} labelledby={`${id}-title`} name={menuBySlug(s.slug)!.short} enter={enter[id]} className={`seg seg-${id}`}>
      <div className="seg-in">
        <div className="seg-copy">
          <h2 id={`${id}-title`}>
            <span className="seg-service rise">{s.service}<span className="sr-only">: </span></span>
            <span className="t-1 mt-2 block"><Words>{s.title}</Words></span>
          </h2>
          <p className="lede rise mt-4 max-w-[42ch]" style={{ "--d": 260 } as CSSProperties}>{s.text}</p>
          <p className="rise mt-5" style={{ "--d": 360 } as CSSProperties}>
            <Link href={`/services/${s.slug}`} className="link inline-flex items-center gap-2" aria-label={`What's included in ${s.service}`}>What&rsquo;s included <Arrow className="size-4.5" /></Link>
          </p>
          {s.note && <p className="seg-note rise" style={{ "--d": 440 } as CSSProperties}>{s.note}</p>}
        </div>
        <Piece id={id} />
      </div>
    </Act>
  );
}
