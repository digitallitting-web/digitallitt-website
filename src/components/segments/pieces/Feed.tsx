"use client";
import { useEffect, useRef, type CSSProperties } from "react";
import { Icon, Photo } from "@/components/interfaces/parts";

/** heights in tenths of the scene; the marked one is where the feed stops */
type Tile = number | { h: number; photo: string; label: string };
const cols: { tiles: Tile[]; stop: number }[] = [
  { tiles: [3, 4.4, 2.6, 3.6, 5, 3, 4, 2.8, { h: 4.6, photo: "p-table", label: "Setting the table" }, 3.4, 4], stop: 8 },
  { tiles: [4, 3, 5, 2.8, 4.2, 3.4, 5, 3, 4.4, 2.6, { h: 6.6, photo: "p-hero", label: "Opening the kiln" }, 3.6, 4], stop: 10 },
  { tiles: [2.8, 4, 3.2, 5, 3, 4.6, 2.6, { h: 4.4, photo: "p-moon", label: "The moon jar" }, 4, 3], stop: 7 },
];
const h = (t: Tile) => (typeof t === "number" ? t : t.h);
const GAP = 0.32;

/** An endless feed races past, until one post makes it stop. */
export default function Feed() {
  const ref = useRef<HTMLDivElement>(null);
  // start from the first frame when the section is reached
  useEffect(() => {
    const el = ref.current!, sec = el.closest("section")!;
    const io = new MutationObserver(() => { if (sec.hasAttribute("data-on") && !el.dataset.go) el.dataset.go = "1"; });
    io.observe(sec, { attributes: true, attributeFilter: ["data-on"] });
    if (sec.hasAttribute("data-on")) el.dataset.go = "1";
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} aria-hidden className="feed">
      {cols.map((c, i) => {
        const before = c.tiles.slice(0, c.stop).reduce<number>((a, t) => a + h(t) + GAP, 0);
        return (
          <div key={i} className="feed-col" style={{ "--to": -(before + h(c.tiles[c.stop]) / 2 - 5 + (i === 1 ? 0 : i ? 1.1 : -0.8)), "--k": i } as CSSProperties}>
            {c.tiles.map((t, k) => typeof t === "number"
              ? <span key={k} className="feed-grey" style={{ "--h": t } as CSSProperties}><i /><b /><b /></span>
              : <span key={k} className="feed-stop" data-main={i === 1 || undefined} style={{ "--h": t.h } as CSSProperties}><Photo name={t.photo} className="size-full" /><em>{t.label}</em>{i === 1 && <span className="feed-flash" />}</span>)}
          </div>
        );
      })}
      <span className="feed-frame"><i /><i /><i /><i /><b><Icon name="heart" fill className="size-4" />Saved, shared, remembered</b></span>
    </div>
  );
}
