"use client";
import { useEffect, useState } from "react";
import { MotionSwitch } from "./MotionSwitch";

type Stop = { id: string; name: string };
/** The page guide at the edge of wide screens: one tick per section, a name for the current one, and the motion switch. */
export function Guide({ stops }: { stops: Stop[] }) {
  const [at, setAt] = useState(stops[0].id);
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setAt(e.target.id); }), { rootMargin: "-50% 0px -50% 0px" });
    stops.forEach((s) => { const el = document.getElementById(s.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [stops]);
  return (
    <nav aria-label="On this page" className="guide">
      <ol>{stops.map((s) => <li key={s.id}><a href={`#${s.id}`} aria-current={at === s.id ? "true" : undefined}><i aria-hidden /><span>{s.name}</span></a></li>)}</ol>
      <MotionSwitch className="guide-switch" />
    </nav>
  );
}
