"use client";
import { useRef } from "react";
import { demo } from "@/config/site";
import { smooth, useFrame } from "@/components/motion/motion";
import { Icon, Mark } from "@/components/interfaces/parts";

const rivals = ["An online marketplace", "A national homeware chain", "A gift guide", "A furniture retailer", "A design magazine", "A department store", "A video site", "A price comparison", "A craft blog", "A second marketplace", "A garden centre", "A forum thread", "A coupon site"];
const work: [string, number, number, number][] = [["Technical health", 0.9, 12, 9], ["Search terms", 2.5, 9, 6], ["Useful pages", 4.1, 6, 3], ["Mentions and links", 5.7, 3, 1]];
const ROW = 4.1;

/** The visitor's own listing stays still in the middle while the results move past it, and the number counts down to one. */
export default function Climb() {
  const ref = useRef<HTMLDivElement>(null), num = useRef<HTMLSpanElement>(null), list = useRef<HTMLUListElement>(null), did = useRef<HTMLUListElement>(null);
  useFrame(ref, (t) => {
    const c = t % 13;
    let p = 12;
    work.forEach(([, at, a, b]) => (p -= (a - b) * smooth(c, at, at + 1.25)));
    if (c > 12.2) p = 1 + 11 * smooth(c, 12.2, 13);
    num.current!.textContent = `${Math.round(p)}`;
    ref.current!.toggleAttribute("data-top", p < 1.05);
    list.current!.childNodes.forEach((n, i) => {
      const k = i + 1, y = (k + smooth(k + 1 - p) - p) * ROW, li = n as HTMLElement;
      li.style.transform = `translateY(${y.toFixed(3)}rem)`;
      li.style.opacity = `${Math.max(0, 1 - Math.abs(y) / 17).toFixed(2)}`;
    });
    did.current!.childNodes.forEach((n, i) => (n as HTMLElement).toggleAttribute("data-done", c > work[i][1] + 0.5 && c < 12.4));
  }, 11);
  return (
    <div ref={ref} aria-hidden className="climb">
      <span className="climb-num font-display"><span ref={num}>1</span></span>
      <div className="climb-list">
        <ul ref={list}>{rivals.map((r, i) => <li key={r}><i /><span><b>{r}</b><em style={{ width: `${54 + ((i * 23) % 34)}%` }} /></span></li>)}</ul>
        <div className="climb-mine"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-kiln"><Mark className="size-6 text-white" /></span><span className="min-w-0 leading-tight"><span className="block text-[.8rem] text-[#5d5a69]">{demo.domain}</span><span className="block truncate text-[1.08rem] font-bold text-[#2a3fc4]">Handmade ceramic vases</span></span></div>
      </div>
      <ul ref={did} className="climb-work">{work.map(([w]) => <li key={w}><i><Icon name="check" className="size-3.5" strokeWidth={3} /></i>{w}</li>)}</ul>
    </div>
  );
}
