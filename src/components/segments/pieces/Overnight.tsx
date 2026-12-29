"use client";
import { useRef } from "react";
import { demo } from "@/config/site";
import { clamp, mix, smooth, useFrame } from "@/components/motion/motion";
import { Icon, Mark, Photo } from "@/components/interfaces/parts";

const stages = ["New", "Replied", "Reminded", "Booked"];
/** The shop sleeps, the follow-up does not: a night passes across the whole screen while an enquiry becomes a booking. */
export default function Overnight() {
  const ref = useRef<HTMLDivElement>(null), clock = useRef<HTMLSpanElement>(null);
  useFrame(ref, (t) => {
    const c = t % 15, el = ref.current!, p = smooth(c, 0.6, 9.4) * (1 - smooth(c, 14.2, 15)), step = c < 1 ? 0 : c < 2.6 ? 1 : c < 4.6 ? 2 : c < 6.4 ? 3 : c < 8.4 ? 4 : c < 14.4 ? 5 : 0;
    const [dawn, stars, moon, sun] = el.children as unknown as HTMLElement[];
    dawn.style.opacity = p.toFixed(3); stars.style.opacity = (1 - p).toFixed(3);
    moon.style.opacity = clamp(1.2 - p * 1.4).toFixed(3); moon.style.transform = `translate(${(-p * 110).toFixed(1)}px, ${(p * p * el.clientHeight * 0.7).toFixed(1)}px)`;
    sun.style.transform = `translateY(${(-p * 15).toFixed(3)}rem)`;
    if (el.dataset.step !== `${step}`) el.dataset.step = `${step}`;
    const m = Math.round((23.7 + mix(0, 9.4, p)) * 60) % 1440;
    clock.current!.textContent = `${`${Math.floor(m / 60)}`.padStart(2, "0")}:${`${m % 60}`.padStart(2, "0")}`;
  }, 12);
  return (
    <div ref={ref} aria-hidden className="night" data-step="5">
      <span className="night-dawn" /><span className="night-stars" /><span className="night-moon" /><span className="night-sun" />
      <svg className="night-roofs" viewBox="0 0 1600 260" preserveAspectRatio="xMidYMax slice">
        <path d="M0 260V150h90l60-60 60 60h70V96h140v54h60l50-56 50 56h60V70h34V40h30v30h56v80h90l66-66 66 66h70v-40h170v40h70l58-60 58 60h60V84h130v66h120v110z" fill="#0c0a1e" />
        <g className="night-windows">{[[120, 178], [176, 178], [306, 128], [360, 128], [306, 176], [520, 178], [676, 104], [676, 152], [820, 176], [900, 176], [1060, 142], [1130, 142], [1290, 178], [1420, 112], [1480, 112], [1420, 164]].map(([x, y], i) => <rect key={i} x={x} y={y} width="24" height="28" rx="2" style={{ transitionDelay: `${(i * 37) % 9 * 0.12}s` }} />)}</g>
      </svg>
      <div className="night-chat">
        <p className="night-top"><span className="grid size-9 place-items-center rounded-full bg-kiln text-white"><Mark className="size-5" /></span><span className="leading-tight"><b className="block">{demo.name}</b><small>Automatic replies</small></span><span ref={clock} className="font-display tabular-nums">08:50</span></p>
        <div className="night-talk">
          <p data-n="1" className="me">Do you make dinner sets for eight?</p>
          <p data-n="2">Hello! Yes, we do. Here is a recent one. Would you like to see the glazes?<Photo name="p-table" sm className="mt-2 h-24 w-full rounded-lg" /></p>
          <p data-n="3">Good morning! We open at 10. Shall we keep a time for you on Thursday?</p>
          <p data-n="4" className="me">Thursday at 11, please.</p>
          <p data-n="5" className="done"><Icon name="cal" className="size-5" />Booked: Thursday, 11:00</p>
        </div>
        <ol className="night-stages">{stages.map((s, i) => <li key={s} data-i={i}><i />{s}</li>)}</ol>
      </div>
    </div>
  );
}
