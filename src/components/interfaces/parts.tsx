/* eslint-disable @next/next/no-img-element */
import type { CSSProperties, ReactNode } from "react";

/** Demonstration imagery. Decorative inside the interfaces, so alt is empty unless given. */
export function Photo({ name, sm, className = "", alt = "", style }: { name: string; sm?: boolean; className?: string; alt?: string; style?: CSSProperties }) {
  return <img src={`/photos/${name}${sm ? "-sm" : ""}.webp`} alt={alt} loading="lazy" decoding="async" draggable={false} className={`object-cover ${className}`} style={style} />;
}

/** the demo client's mark: a bowl with a sun resting in it */
export function Mark({ className = "size-6", bowl = "currentColor", sun = "currentColor" }: { className?: string; bowl?: string; sun?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <circle cx="50" cy="29" r="21" fill={sun} className="mark-sun" />
      <path d="M0 50h100a50 50 0 0 1-100 0z" fill={bowl} className="mark-bowl" />
    </svg>
  );
}

const paths = {
  search: "M9 15A6 6 0 1 0 9 3a6 6 0 0 0 0 12Zm4.5-1.5L17 17",
  pin: "M10 18s6-5.4 6-10a6 6 0 1 0-12 0c0 4.6 6 10 6 10Zm0-8a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  phone: "M4 3h3l1.5 4-2 1.5a10 10 0 0 0 5 5l1.5-2 4 1.5v3a1 1 0 0 1-1 1A13 13 0 0 1 3 4a1 1 0 0 1 1-1Z",
  globe: "M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM2 10h16M10 2c5 5 5 11 0 16M10 2c-5 5-5 11 0 16",
  heart: "M10 17S3 12.7 3 7.8A3.8 3.8 0 0 1 10 5.7a3.8 3.8 0 0 1 7 2.1C17 12.7 10 17 10 17Z",
  chat: "M3 4h14v10H9l-4 3v-3H3V4Z",
  share: "M4 11v5h12v-5M10 13V3M6 7l4-4 4 4",
  save: "M5 3h10v14l-5-4-5 4V3Z",
  play: "M6 3.5v13l11-6.5-11-6.5Z",
  bell: "M5 14V9a5 5 0 0 1 10 0v5l1.5 1.5h-13L5 14Zm3.5 3.5h3",
  mail: "M2.5 4.5h15v11h-15v-11Zm0 .5 7.5 6 7.5-6",
  check: "m4 10.5 4 4 8-9",
  cal: "M3 5h14v12H3V5Zm0 4h14M7 3v4M13 3v4",
  user: "M10 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm-7 7c1-3.5 4-5 7-5s6 1.5 7 5",
  bolt: "M11 2 4 11h5l-1 7 7-9h-5l1-7Z",
  star: "m10 2.5 2.3 4.9 5.2.7-3.8 3.7.9 5.3-4.6-2.6-4.6 2.6.9-5.3L2.5 8.1l5.2-.7L10 2.5Z",
  route: "M10 2 2 10l8 8 8-8-8-8Zm-2.5 9.5V9H12m-1.5-1.8L12.3 9l-1.8 1.8",
  eye: "M1.5 10S4.5 4.5 10 4.5 18.5 10 18.5 10 15.5 15.5 10 15.5 1.5 10 1.5 10ZM10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  menu: "M3 6h14M3 10h14M3 14h14",
  code: "m7 5-5 5 5 5M13 5l5 5-5 5",
  link: "M8 12a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1 1M12 8a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1-1",
  file: "M5 2h7l4 4v12H5V2Zm7 0v4h4M8 11h5M8 14h5",
  target: "M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm0-4a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0-3.2a.8.8 0 1 0 0-1.6.8.8 0 0 0 0 1.6Z",
} as const;
export type IconName = keyof typeof paths;

export function Icon({ name, className = "size-5", fill = false, strokeWidth = 1.7 }: { name: IconName; className?: string; fill?: boolean; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 20 20" className={`shrink-0 ${className}`} fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={paths[name]} />
    </svg>
  );
}

/** browser window chrome */
export function Browser({ url, children, dark, className = "", bodyClass = "" }: { url: string; children: ReactNode; dark?: boolean; className?: string; bodyClass?: string }) {
  return (
    <div className={`flex size-full flex-col overflow-hidden rounded-[14px] ${dark ? "bg-char text-soft" : "bg-white text-[#1b1a22]"} ${className}`}>
      <div className={`flex h-10 shrink-0 items-center gap-3 px-3.5 ${dark ? "bg-char-3" : "bg-[#e4e2ea]"}`}>
        <span className="flex gap-1.5">
          {["#ff6b5e", "#f5bf4f", "#58c454"].map((c) => (
            <i key={c} className="size-2.5 rounded-full" style={{ background: c }} />
          ))}
        </span>
        <span className={`mx-auto flex h-6.5 w-full max-w-[420px] items-center gap-2 truncate rounded-md px-3 text-[12.5px] ${dark ? "bg-char text-soft/80" : "bg-white text-[#55525f]"}`}>
          <svg viewBox="0 0 12 12" className="size-2.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
            <path d="M2.5 5.5h7v5h-7zM4 5.5v-2a2 2 0 0 1 4 0v2" />
          </svg>
          {url}
        </span>
        <span className="w-12" />
      </div>
      <div className={`relative min-h-0 flex-1 ${bodyClass}`}>{children}</div>
    </div>
  );
}

export const chart = { search: "#8f63ff", social: "#e8622f", paid: "#1f9ad6", direct: "#c98a10" };
