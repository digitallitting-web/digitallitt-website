import type { CSSProperties, ReactNode } from "react";
import corners from "@/content/corners.json";
import type { SceneId } from "@/content/scenes";

type P = [number, number];
const quads = corners as unknown as Partial<Record<SceneId, Record<string, P[]>>>;

/** Maps a w by h drawing onto a sheet or a screen in the photograph, whose corners the renderer exported (picture units: 0 to 1000). */
function onto(id: SceneId, name: string, w: number, h: number) {
  const [tl, tr, br, bl] = quads[id]![name].map(([x, y]) => [x * 1000, y * 1000] as P);
  const ux = (tr[0] - tl[0] + br[0] - bl[0]) / 2 / w, uy = (tr[1] - tl[1] + br[1] - bl[1]) / 2 / w;
  const vx = (bl[0] - tl[0] + br[0] - tr[0]) / 2 / h, vy = (bl[1] - tl[1] + br[1] - tr[1]) / 2 / h;
  const cx = (tl[0] + tr[0] + br[0] + bl[0]) / 4, cy = (tl[1] + tr[1] + br[1] + bl[1]) / 4;
  return {
    transform: `matrix(${[ux, uy, vx, vy, cx - (ux * w + vx * h) / 2, cy - (uy * w + vy * h) / 2].map((n) => +n.toFixed(5)).join(" ")})`,
    points: [tl, tr, br, bl].map((p) => p.map((n) => +n.toFixed(1)).join()).join(" "),
  };
}
const css = (o: Record<string, string | number>) => o as CSSProperties;
const sans = { fontFamily: "var(--font-sans)", fontWeight: 700 };
const Heart = ({ fill }: { fill: string }) => <path d="M0 10C-14 0-12-12-5-12-2-12 0-9 0-7 0-9 2-12 5-12 12-12 14 0 0 10Z" fill={fill} />;

/** The part of each photograph that moves. Decorative: every fact it shows is also written on the page. */
const live: Partial<Record<SceneId, () => ReactNode>> = {
  strategy: () => (
    <g transform={onto("strategy", "plan", 1800, 1200).transform}>
      <circle r="34" fill="#ee5a2c" stroke="#fff" strokeWidth="9" style={css({ offsetPath: 'path("M190 860C300 640 400 540 520 560S720 790 860 760S1030 430 1160 430S1330 650 1430 620S1540 340 1610 300")', offsetRotate: "0deg", animation: "along 7s cubic-bezier(.5,0,.3,1) infinite" })} />
    </g>
  ),
  website: () => {
    const q = onto("website", "laptop", 1320, 848);
    return (
      <>
        <clipPath id="lap"><polygon points={q.points} /></clipPath>
        <g clipPath="url(#lap)"><g transform={q.transform}><image data-href="/scenes/site-strip.webp" x="-4" y="-4" width="1328" height="2536" preserveAspectRatio="none" style={css({ "--scroll": "-1660px", animation: "page-scroll 13s ease-in-out infinite" })} /></g></g>
      </>
    );
  },
  content: () => (
    <g transform={onto("content", "lcd", 840, 560).transform}>
      <circle cx="775" cy="58" r="20" fill="#ff3b30" style={css({ animation: "blink 1.6s infinite" })} />
    </g>
  ),
  local: () => {
    const [x, y] = quads.local!.pin[0].map((v) => v * 1000);
    return [0, 1.3].map((d) => <ellipse key={d} cx={x} cy={y} rx="170" ry="66" fill="none" stroke="#ffb199" strokeWidth="5" style={css({ transformBox: "fill-box", transformOrigin: "center", animation: `ping 2.6s ${d}s infinite` })} />);
  },
  management: () => (
    <g transform={onto("management", "board", 1500, 1100).transform}>
      {[[1, 0], [3, 0], [4, 0], [1, 1], [3, 1], [5, 1]].map(([c, r], i) => (
        <g key={i} transform={`translate(${220 + c * 198} ${409 + r * 192})`}>
          <g style={css({ transformBox: "fill-box", transformOrigin: "center", animation: `tick-in 9s ${i * 0.5}s both infinite` })}><circle r="27" fill="#0f7a4f" /><path d="m-11 1 8 8 14-17" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></g>
        </g>
      ))}
    </g>
  ),
  marketing: () => {
    const [, tr, br] = quads.marketing!.phone.map(([x, y]) => [x * 1000, y * 1000]);
    return [0, 1, 2, 3].map((i) => (
      <g key={i} transform={`translate(${br[0] - 34 + (i % 2) * 14} ${br[1] - (br[1] - tr[1]) * 0.2}) scale(${1.5 + (i % 3) * 0.45})`}>
        <g style={css({ "--dx": `${[14, -10, 22, 4][i]}px`, animation: `float-up 4.4s ${i * 1.1}s both infinite ease-out` })}><Heart fill={["#ff6a3d", "#fff", "#b79dff", "#ff6a3d"][i]} /></g>
      </g>
    ));
  },
  conversion: () => (
    <>
      <radialGradient id="marble" cx=".36" cy=".3" r=".75"><stop stopColor="#ffb79c" /><stop offset=".35" stopColor="#ee5a2c" /><stop offset="1" stopColor="#8f2708" /></radialGradient>
      <circle cx={quads.conversion!.spout[0][0] * 1000} cy={quads.conversion!.spout[0][1] * 1000} r="24" fill="url(#marble)" style={css({ "--fall": `${(quads.conversion!.bowl[0][1] - quads.conversion!.spout[0][1]) * 1000}px`, animation: "drop 2.8s cubic-bezier(.5,0,.9,.6) infinite" })} />
    </>
  ),
  leads: () => (
    <g transform={onto("leads", "phone", 780, 1620).transform}>
      <g style={css({ animation: "arrive-in 7s infinite" })}>
        <rect x="36" y="1180" width="708" height="178" rx="44" fill="#fff" /><rect x="68" y="1218" width="102" height="102" rx="26" fill="#ee5a2c" /><circle cx="119" cy="1250" r="15" fill="#fff" /><path d="M85 1266h68a34 34 0 0 1-68 0Z" fill="#fff" />
        <text x="200" y="1262" fontSize="42" fill="#17151f" style={sans}>New enquiry</text><text x="200" y="1312" fontSize="33" fill="#5c5770" style={{ ...sans, fontWeight: 600 }}>From your website, just now</text>
      </g>
    </g>
  ),
  crm: () => (
    <g transform={onto("crm", "phone", 780, 1620).transform}>
      <g style={css({ animation: "arrive-in 8s infinite" })}>
        <rect x="150" y="1250" width="582" height="166" rx="46" fill="#5b34e0" />
        <text x="196" y="1322" fontSize="38" fill="#fff" style={sans}>Reminder: see you</text><text x="196" y="1374" fontSize="38" fill="#fff" style={sans}>tomorrow at 10.</text>
      </g>
    </g>
  ),
};

export function Live({ id }: { id: SceneId }) {
  const draw = live[id];
  if (!draw) return null;
  return <svg viewBox="0 0 1000 1000" className="live" aria-hidden>{draw()}</svg>;
}
