"use client";
import Image from "next/image";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { Act } from "@/components/motion/Act";
import { Words } from "@/components/motion/Words";
import { Arrow } from "@/components/ui/Arrow";
import { projects } from "@/content/work";

/** Projects as tall doors: the one you point at opens, and the last one is still empty. New projects in `content/work.ts` appear here by themselves. */
export function Portfolio() {
  const [at, setAt] = useState(0), shown = projects.slice(0, 5), demo = shown.some((p) => p.demonstration);
  return (
    <Act id="work" labelledby="work-title" name="Our work" className="folio">
      <div className="wrap">
        <div className="folio-top">
          <h2 id="work-title" className="t-1"><Words>Our work</Words></h2>
          <p className="lede rise max-w-[52ch]">{demo ? "For now these doors open onto demonstration projects we made for an invented shop. Client work takes their place once it is approved." : "Open a door to see the brief, the decisions and the finished pieces."}</p>
          <Link href="/work" className="link rise inline-flex items-center gap-2">See all work <Arrow className="size-4.5" /></Link>
        </div>
      </div>
      <ul className="doors" style={{ "--n": shown.length } as CSSProperties}>
        {shown.map((p, i) => (
          <li key={p.slug} data-now={i === at || undefined} style={{ "--i": i } as CSSProperties} onPointerEnter={(e) => { if (e.pointerType === "mouse") setAt(i); }}>
            <Image src={p.cover} alt={p.coverAlt} fill sizes="(min-width: 1024px) 58vw, 82vw" style={{ objectPosition: `50% ${p.coverAt ?? "50%"}` }} />
            <h3 className="door-spine" aria-hidden>{p.title}</h3>
            <div className="door-text">
              {p.demonstration && <p className="door-tag">Demonstration</p>}
              <h3 className="t-2"><Link href={`/work/${p.slug}`} onFocus={() => setAt(i)}>{p.title}</Link></h3>
              <p>{p.disciplines.join(", ")}</p>
            </div>
          </li>
        ))}
        <li className="door-empty" data-now={at === shown.length || undefined} style={{ "--i": shown.length } as CSSProperties} onPointerEnter={(e) => { if (e.pointerType === "mouse") setAt(shown.length); }}>
          <p className="door-spine" aria-hidden>Your project</p>
          <div className="door-text"><h3 className="t-2"><Link href="/contact?from=portfolio" onFocus={() => setAt(shown.length)}>This one is for you.</Link></h3><p>Tell us what you are building.</p></div>
        </li>
      </ul>
    </Act>
  );
}
