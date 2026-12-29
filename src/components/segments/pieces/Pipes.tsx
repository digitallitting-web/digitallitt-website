"use client";
import type { CSSProperties } from "react";
import { Icon, type IconName } from "@/components/interfaces/parts";

const from: [string, IconName][] = [["Search", "search"], ["Social", "heart"], ["Ads", "target"], ["Maps", "pin"], ["Referral", "link"]];
const fields: [string, string][] = [["Name", "Sample Customer"], ["Looking for", "Dinner set for eight"], ["Reach me by", "WhatsApp"]];

/** Every channel runs into one form, and the finished enquiry reaches the right person. */
export default function Pipes() {
  return (
    <div aria-hidden className="pipes">
      <svg className="pipes-wide" viewBox="0 0 1000 560" preserveAspectRatio="none" fill="none">
        {from.map((_, i) => { const y = 56 + i * 112, d = `M150 ${y}C290 ${y} 270 280 402 280`; return <g key={i}><path d={d} className="pipe" /><path d={d} pathLength="100" className="bead" style={{ "--i": i } as CSSProperties} /></g>; })}
        <path d="M640 280H760" className="pipe" /><path d="M640 280H760" pathLength="100" className="bead out" />
      </svg>
      <svg className="pipes-tall" viewBox="0 0 100 40" preserveAspectRatio="none" fill="none">{from.map((_, i) => { const x = 10 + i * 20, d = `M${x} 0C${x} 24 50 14 50 40`; return <g key={i}><path d={d} className="pipe" /><path d={d} pathLength="100" className="bead" style={{ "--i": i } as CSSProperties} /></g>; })}</svg>
      <ul className="pipes-from">{from.map(([n, i], k) => <li key={n} style={{ "--i": k } as CSSProperties}><span><Icon name={i} className="size-5" /></span>{n}</li>)}</ul>
      <div className="pipes-form">
        <p className="font-display text-[1.32rem] leading-none">Your enquiry</p>
        {fields.map(([l, v], i) => <p key={l} className="pipes-field" style={{ "--i": i } as CSSProperties}><span>{l}</span><b><i>{v}</i></b></p>)}
        <p className="pipes-send">Send enquiry</p>
      </div>
      <div className="pipes-lead">
        <span className="pipes-bell"><Icon name="bell" className="size-7" /></span>
        <p className="font-display text-[1.45rem] leading-tight">Sample Customer</p>
        <p className="mt-1 text-[.92rem] opacity-85">Dinner set for eight</p>
        <ul>{["Saved with its source", "Sent to the right person", "Reply due in 5 minutes"].map((x, i) => <li key={x} style={{ "--i": i } as CSSProperties}><Icon name="check" className="size-4" strokeWidth={2.8} />{x}</li>)}</ul>
      </div>
    </div>
  );
}
