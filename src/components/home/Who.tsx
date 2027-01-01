import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Act } from "@/components/motion/Act";
import { Words } from "@/components/motion/Words";
import { Arrow } from "@/components/ui/Arrow";
import { experience } from "@/content/team";

/** One used pencil for every year of experience, the oldest worn down the most. */
export function Who() {
  return (
    <Act id="who" labelledby="who-title" name="Who we are" className="who">
      <div className="who-pic"><Image src="/photos/pencils.webp" alt="Thirteen colored pencils side by side, from a worn stub to one that is almost new, with fresh shavings around them. Computer-generated image." fill sizes="(min-width: 1024px) 62vw, 100vw" /></div>
      <div className="wrap who-in">
        <h2 id="who-title" className="t-hero max-w-[12ch]"><Words>An experienced team, all yours.</Words></h2>
        <p className="lede rise mt-5 max-w-[42ch]" style={{ "--d": 260 } as CSSProperties}>Digitallitt is an end-to-end digital marketing agency. People who know strategy, development, search and advertising plan and build together, so your business hears one voice.</p>
        <p className="who-years rise" style={{ "--d": 380 } as CSSProperties}><b>{experience}</b> <span>years of experience. <br />One pencil for each.</span></p>
        <p className="rise mt-6" style={{ "--d": 480 } as CSSProperties}><Link href="/about" className="link inline-flex items-center gap-2">Meet the team <Arrow className="size-4.5" /></Link></p>
      </div>
    </Act>
  );
}
