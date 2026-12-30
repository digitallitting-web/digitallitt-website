import type { CSSProperties } from "react";
import { Act } from "@/components/motion/Act";
import { Trail } from "@/components/ui/PageIntro";
import { team, type Person } from "@/content/team";
import "./team.css";

/** what each of the three does, drawn in one colour around the dot from the opening film */
const Craft = ({ kind }: { kind: Person["craft"] }) => (
  <svg viewBox="0 0 400 260" className={`craft craft-${kind}`} fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {kind === "lead" && <><g className="c-ring"><ellipse cx="200" cy="130" rx="92" ry="92" strokeOpacity=".9" /><circle cx="292" cy="130" r="13" fill="currentColor" stroke="none" /></g><g className="c-ring two"><ellipse cx="200" cy="130" rx="156" ry="156" strokeOpacity=".45" /><circle cx="44" cy="130" r="19" fill="currentColor" stroke="none" /><circle cx="356" cy="130" r="8" fill="currentColor" stroke="none" /></g><circle cx="200" cy="130" r="42" className="c-dot" stroke="none" /></>}
    {kind === "build" && <><rect x="70" y="24" width="260" height="190" rx="18" /><path d="M70 66h260" /><path className="c-code" pathLength="1" d="M104 104h96M104 136h152M104 168h64" /><path d="M260 214v14a18 18 0 0 0 18 18h84" strokeOpacity=".6" strokeDasharray="1 13" /><g className="c-gear"><path d="M362 246v0" strokeWidth="30" /></g><circle cx="298" cy="104" r="17" className="c-dot c-blink" stroke="none" /></>}
    {kind === "reach" && <><path d="M36 232h330" strokeOpacity=".45" />{[0, 1, 2, 3, 4].map((i) => <path key={i} className="c-bar" style={{ "--i": i } as CSSProperties} d={`M${70 + i * 58} 228v${-(34 + i * 30)}`} strokeWidth="30" strokeLinecap="butt" strokeOpacity=".32" />)}<path className="c-line" pathLength="1" d="M44 206C104 200 120 160 170 158S250 116 322 52" /><circle cx="322" cy="52" r="24" className="c-dot c-pop" stroke="none" /></>}
  </svg>
);

export function Team() {
  return (
    <Act id="team" labelledby="team-title" name="The team" className="team">
      <div className="wrap">
        <Trail items={[["Home", "/"], ["About", "/about"]]} />
        <div className="mt-2 grid items-end gap-x-14 gap-y-4 lg:grid-cols-[1.2fr_1fr]">
          <h1 id="team-title" className="t-hero max-w-[16ch]">Three people started this. <span className="block">You get all three.</span></h1>
          <p className="lede max-w-[52ch] lg:pb-2">Digitallitt is an end-to-end digital marketing agency. Each of us is experienced in our own field, and we work on your business together, so there is one team to call and one plan to follow.</p>
        </div>
        <ul className="team-list">
          {team.map((p, i) => (
            <li key={p.role} className={`mate mate-${p.craft}`} style={{ "--i": i } as CSSProperties}>
              <Craft kind={p.craft} />
              <p className="mate-years"><span className="font-display">{p.years}</span> years of <br />experience</p>
              <h2 className="t-2">{p.name ?? p.role}</h2>
              <p className="mate-role">{p.name ? `${p.role}. ${p.field}.` : `${p.field}.`}</p>
              <p className="mate-text">{p.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </Act>
  );
}
