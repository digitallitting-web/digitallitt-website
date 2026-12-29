"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";

/** A line of light follows the pointer and uncovers a second image of the project. */
export function WorkPreview({ cover, alt, reveal, at, sizes, className = "", priority }: { cover: string; alt: string; reveal: string; /** where the second picture is cropped */ at?: string; sizes: string; className?: string; priority?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // the card's link covers the whole card, so the card is what the pointer meets
    const el = ref.current!, card = el.closest("article") ?? el;
    const enter = (e: PointerEvent) => { if (e.pointerType === "mouse") el.querySelector<HTMLImageElement>(".work-reveal")!.loading = "eager"; };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--x", `${Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)).toFixed(2)}%`);
    };
    const leave = () => el.style.setProperty("--x", "0%");
    card.addEventListener("pointerenter", enter); card.addEventListener("pointermove", move); card.addEventListener("pointerleave", leave);
    return () => { card.removeEventListener("pointerenter", enter); card.removeEventListener("pointermove", move); card.removeEventListener("pointerleave", leave); };
  }, []);
  return (
    <div ref={ref} className={`work-preview relative overflow-hidden rounded-2xl bg-char-2 ${className}`}>
      <Image src={cover} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      <Image src={reveal} alt="" fill sizes={sizes} style={{ objectPosition: at ? `50% ${at}` : undefined }} className="work-reveal object-cover" />
      <span aria-hidden className="work-line" />
    </div>
  );
}
