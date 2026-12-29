"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { SceneId } from "@/content/scenes";

const ServiceDemo = dynamic(() => import("./ServiceDemo"), { ssr: false });
/** room kept free while the example downloads, so the page does not jump */
const height: Partial<Record<SceneId, string>> = { strategy: "min-h-[772px] sm:min-h-[451px] lg:min-h-[772px] min-[1200px]:min-h-[451px]", local: "min-h-[945px] lg:min-h-[699px]", website: "min-h-[460px]", content: "min-h-[420px]", seo: "min-h-[598px]", analytics: "min-h-[470px]", crm: "min-h-[352px]", leads: "min-h-[620px]", performance: "min-h-[693px] sm:min-h-[417px] lg:min-h-[660px] min-[1200px]:min-h-[425px] min-[1400px]:min-h-[378px]", conversion: "min-h-[640px]", management: "min-h-[600px]", marketing: "min-h-[600px]", branding: "aspect-[9/7]" };

/** Downloads the example, and the animation library it needs, only when a visitor comes near it. */
export function DemoStage({ id }: { id: SceneId }) {
  const ref = useRef<HTMLDivElement>(null), [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "50% 0px" });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={height[id]}>{near && <ServiceDemo id={id} />}</div>;
}
