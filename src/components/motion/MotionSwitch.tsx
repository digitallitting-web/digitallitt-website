"use client";
import { toggleMotion, useMotion } from "./motion";

export function MotionSwitch({ className = "", label = false }: { className?: string; label?: boolean }) {
  const on = useMotion();
  return (
    <button type="button" onClick={toggleMotion} className={className} aria-label={label ? undefined : on ? "Pause all motion" : "Play motion"}>
      <svg viewBox="0 0 24 24" className="size-4.5 shrink-0" fill="currentColor" aria-hidden>{on ? <path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" /> : <path d="M8 5v14l11-7z" />}</svg>
      {label && (on ? "Pause motion" : "Play motion")}
    </button>
  );
}
