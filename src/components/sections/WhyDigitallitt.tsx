import type { CSSProperties } from "react";
import { Act } from "@/components/motion/Act";
import { Words } from "@/components/motion/Words";
import { threadColors } from "@/content/segments";
import { Threads } from "./Threads";

export const reasons = [
  { title: "One agency for the complete digital journey", text: "Branding, website, search, social, ads and automation sit with one team, so nothing gets lost between suppliers." },
  { title: "Strategy-led execution", text: "We agree what success looks like and in which order to pursue it. Then we make things." },
  { title: "Integrated marketing and technology", text: "The people who write your campaigns work beside the people who build your website and CRM." },
  { title: "Creative and performance-focused approach", text: "Ideas have to earn attention first and enquiries second. We design for both and test the difference." },
  { title: "Transparent reporting", text: "You own your accounts and your data, and every report says what did not work as well as what did." },
  { title: "Long-term growth partnerships", text: "Digital growth compounds. We plan in quarters and years, and review the plan with you as you change." },
];

/** Six loose threads, one per supplier, are pulled straight into one team. */
export function WhyDigitallitt() {
  return (
    <Act id="why" labelledby="why-title" name="Why us" enter="shutter" className="screen on-light bg-chalk text-obsidian">
      <div className="wrap">
        <div className="grid items-end gap-x-12 gap-y-3 lg:grid-cols-[auto_minmax(0,44ch)] lg:justify-between">
          <h2 id="why-title" className="t-1"><Words>Why Digitallitt</Words></h2>
          <p className="lede rise !text-[#4b4858] lg:text-right">Most businesses stitch their marketing together from five or six suppliers. We pull the threads into one team.</p>
        </div>
        <div className="why mt-5 lg:mt-8">
          <Threads className="row-span-1" />
          <ul className="why-list">
            {reasons.map((r, i) => (
              <li key={r.title} className="rise" style={{ "--c": threadColors[i], "--d": 900 + i * 180 } as CSSProperties}>
                <h3 className="t-3 lg:!text-[clamp(1.15rem,min(1.6vw,2.7svh),1.6rem)]">{r.title}</h3>
                <p className="mt-1 text-[.94rem] leading-snug text-[#4b4858] lg:mt-0 lg:text-base">{r.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Act>
  );
}
