import Link from "next/link";
import type { CSSProperties } from "react";
import { Act } from "@/components/motion/Act";
import { Words } from "@/components/motion/Words";
import { Arrow } from "@/components/ui/Arrow";
import { experience } from "@/content/team";

/** Three lights that become white where they meet: three specialists, one result. */
export const Lights3 = () => <div className="mixlights" aria-hidden><i /><i /><i /><b>Your<br />business</b></div>;

export function Who() {
  return (
    <Act id="who" labelledby="who-title" name="Who we are" className="who">
      <div className="wrap who-in">
        <div>
          <h2 id="who-title" className="t-hero max-w-[13ch]"><Words>Three specialists. One team for you.</Words></h2>
          <p className="lede rise mt-5 max-w-[44ch]" style={{ "--d": 260 } as CSSProperties}>Digitallitt was started by three people, each experienced in their own field. Together we plan, build and grow your business online, from the first idea to the booked customer.</p>
          <dl className="who-facts rise" style={{ "--d": 380 } as CSSProperties}>
            <div><dt>{experience}</dt><dd>years of experience between us</dd></div>
            <div><dt>13</dt><dd>services under one roof</dd></div>
          </dl>
          <p className="rise mt-6" style={{ "--d": 480 } as CSSProperties}><Link href="/about" className="link inline-flex items-center gap-2">Meet the team <Arrow className="size-4.5" /></Link></p>
        </div>
        <Lights3 />
      </div>
    </Act>
  );
}
