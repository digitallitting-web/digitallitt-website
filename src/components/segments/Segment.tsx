import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Act } from "@/components/motion/Act";
import { Words } from "@/components/motion/Words";
import { Arrow } from "@/components/ui/Arrow";
import { menuBySlug } from "@/content/menu";
import { segments } from "@/content/segments";
import type { SceneId } from "@/content/scenes";
import { Piece } from "./Piece";
import "./segments.css";

/** One service on one screen: its promise in words and a moving picture of what it does. A slide of the services page. */
export function Segment({ id }: { id: SceneId }) {
  const s = segments[id];
  return (
    <Act id={s.slug} labelledby={`${id}-title`} name={menuBySlug(s.slug)!.short} className={`seg seg-${id}`}>
      <div className="seg-in">
        <div className="seg-copy">
          <h3 id={`${id}-title`}>
            <span className="seg-service rise">{s.service}<span className="sr-only">: </span></span>
            <span className="t-1 mt-2 block"><Words>{s.title}</Words></span>
          </h3>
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

/** The same moving picture as the opening of the service's own page. */
export function SegmentHero({ id, trail, actions }: { id: SceneId; trail: ReactNode; actions: ReactNode }) {
  const s = segments[id];
  return (
    <Act id="start" labelledby="service-title" name="Start" className={`seg seg-${id} seg-hero`}>
      <div className="seg-in">
        <div className="seg-copy">
          {trail}
          <h1 id="service-title" className="t-1 mt-2">{s.service}</h1>
          <p className="t-2 late mt-3 font-display text-[var(--accent)]" style={{ "--d": 90 } as CSSProperties}>{s.title}</p>
          <p className="lede late mt-3 max-w-[42ch]" style={{ "--d": 180 } as CSSProperties}>{s.text}</p>
          <div className="late mt-5 flex flex-wrap items-center gap-x-5 gap-y-3" style={{ "--d": 270 } as CSSProperties}>{actions}</div>
          {s.note && <p className="seg-note">{s.note}</p>}
        </div>
        <Piece id={id} />
      </div>
    </Act>
  );
}
