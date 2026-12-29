import Image from "next/image";
import type { CSSProperties } from "react";
import { sceneAlt, type SceneId } from "@/content/scenes";
import { Live } from "./Live";

/** how much of the hidden height is cut from the top, where the subject does not sit on the table */
const crops: Partial<Record<SceneId, number>> = { local: 0.4, seo: 0.4, performance: 0.14, analytics: 0.55, crm: 0.6, leads: 0.62, conversion: 0.55, content: 0.6 };

/**
 * One service photograph. Inside a <Lights> set it starts with the lamp off and fades to the lit exposure;
 * on its own it is simply lit. `crop` says how much of the hidden height is cut from the top (0) or the bottom (1).
 */
export function Scene({ id, sizes, pair, priority, live = true, crop, className = "" }: { id: SceneId; sizes: string; pair?: boolean; priority?: boolean; live?: boolean; crop?: number; className?: string }) {
  return (
    <div className={`tile ${className}`} data-lit={pair ? undefined : ""} style={{ "--crop": crop ?? crops[id] } as CSSProperties}>
      <div className="stage">
        {pair && <Image src={`/scenes/${id}-off.webp`} alt="" width={760} height={760} sizes={sizes} />}
        <Image src={`/scenes/${id}.webp`} alt={sceneAlt[id]} width={1200} height={1200} sizes={sizes} priority={priority} className="lamp" />
        {live && <Live id={id} />}
      </div>
    </div>
  );
}
