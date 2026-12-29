"use client";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { Lights } from "@/components/scene/Lights";
import { Scene } from "@/components/scene/Scene";
import type { SceneId } from "@/content/scenes";

/** the part of each photograph that a narrow panel shows, as a share of its width */
const middle: Partial<Record<SceneId, number>> = { website: 0.36, content: 0.68, branding: 0.46, leads: 0.7, crm: 0.3, management: 0.42, analytics: 0.62, performance: 0.56 };
type Item = { slug: string; name: string; line: string; scene: SceneId; delivers: string[] };

/** One group of services as a row of tall photographs. The one under the pointer or focus opens and says what it includes; on phones they are swiped. */
export function Panels({ items, label }: { items: Item[]; label: string }) {
  const [at, setAt] = useState(0);
  return (
    <Lights>
      <ul className="panels" aria-label={label}>
        {items.map((s, i) => (
          <li key={s.slug} className="panel" style={{ "--at": middle[s.scene] ?? 0.5 } as CSSProperties} data-open={i === at || undefined} onPointerEnter={(e) => e.pointerType === "mouse" && setAt(i)} onFocus={() => setAt(i)}>
            <Scene id={s.scene} pair sizes="(min-width: 1024px) 46vw, 80vw" />
            <div className="panel-text">
              <h3 className="t-2 !text-[clamp(1.35rem,1.6vw,1.7rem)]"><Link href={`/services/${s.slug}`}>{s.name}</Link></h3>
              <p className="mt-1.5 max-w-[30ch] text-[.98rem] leading-snug text-soft/85">{s.line}.</p>
              <div className="panel-more"><div><ul>{s.delivers.map((d) => <li key={d} className="flex gap-2.5"><span aria-hidden className="mt-[.72em] h-0.5 w-3 shrink-0 bg-violet-lit" />{d}</li>)}</ul></div></div>
            </div>
          </li>
        ))}
      </ul>
    </Lights>
  );
}
