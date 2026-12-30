"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ComponentType } from "react";
import type { SceneId } from "@/content/scenes";

/** every moving picture is its own small download, fetched shortly before it is reached */
const pieces: Record<SceneId, ComponentType> = {
  strategy: dynamic(() => import("./pieces/Torch"), { ssr: false }),
  branding: dynamic(() => import("./pieces/Rebrand"), { ssr: false }),
  local: dynamic(() => import("./pieces/Nearby"), { ssr: false }),
  seo: dynamic(() => import("./pieces/Climb"), { ssr: false }),
  website: dynamic(() => import("./pieces/Resize"), { ssr: false }),
  content: dynamic(() => import("./pieces/Feed"), { ssr: false }),
  management: dynamic(() => import("./pieces/Phones"), { ssr: false }),
  marketing: dynamic(() => import("./pieces/Crowd"), { ssr: false }),
  performance: dynamic(() => import("./pieces/Dial"), { ssr: false }),
  conversion: dynamic(() => import("./pieces/Funnel"), { ssr: false }),
  leads: dynamic(() => import("./pieces/Pipes"), { ssr: false }),
  crm: dynamic(() => import("./pieces/Overnight"), { ssr: false }),
  analytics: dynamic(() => import("./pieces/Landscape"), { ssr: false }),
};

export function Piece({ id }: { id: SceneId }) {
  const ref = useRef<HTMLDivElement>(null), [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "70% 0px" });
    // slides of a story get ready together, because the ones at the side are never close to the window
    io.observe(ref.current!.closest(".story") ?? ref.current!);
    return () => io.disconnect();
  }, []);
  const P = pieces[id];
  return <div ref={ref} className={`piece piece-${id}`}>{near && <P />}</div>;
}
