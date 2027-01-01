import type { CSSProperties } from "react";
import { Act } from "@/components/motion/Act";
import { Words } from "@/components/motion/Words";
import "./months.css";

const sheets: { when: string; no: string; title: string; list: string[] }[] = [
  { when: "Week", no: "1", title: "We listen", list: ["A talk about your customers and your numbers", "A check of your website, listings and ads", "A short written plan with a price"] },
  { when: "Month", no: "1", title: "We build", list: ["Accounts opened in your name", "Tracking set up before any money is spent", "The first pages, posts or ads for you to approve"] },
  { when: "Month", no: "3", title: "We adjust", list: ["More of what works, less of what does not", "A report in plain words every month", "A review of the plan, together with you"] },
];

/** The beginning of working together, as the sheets of a wall calendar. */
export function FirstMonths() {
  return (
    <Act id="start" labelledby="start-title" name="How it starts" className="months">
      <div className="wrap">
        <div className="grid items-end gap-x-12 gap-y-3 lg:grid-cols-[auto_minmax(0,40ch)] lg:justify-between">
          <h2 id="start-title" className="t-1"><Words>How the first three months go</Words></h2>
          <p className="rise text-[#e9dcff] lg:text-right">The usual order. Your plan may move faster or take in more, and you approve every step.</p>
        </div>
        <ol>
          {sheets.map((s, i) => (
            <li key={s.title} style={{ "--i": i } as CSSProperties}>
              <p className="sheet-no">{s.when} <b>{s.no}</b></p>
              <div><h3 className="t-2">{s.title}</h3><ul>{s.list.map((x) => <li key={x}>{x}</li>)}</ul></div>
            </li>
          ))}
        </ol>
      </div>
    </Act>
  );
}
