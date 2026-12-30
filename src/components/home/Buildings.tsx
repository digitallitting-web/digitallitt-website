/**
 * Eight buildings, each drawn once on a 240 x 320 plot with the ground at 320. Every one is used twice in the street: as a
 * line drawing, and as a painted copy that rises over it. The colours come from the custom properties of the copy.
 */
const W = "var(--glass)", A = "var(--a)", B = "var(--b)", C = "var(--c)", N = "none";
const Win = ({ x, y, w = 34, h = 44 }: { x: number; y: number; w?: number; h?: number }) => <rect x={x} y={y} width={w} height={h} rx="3" fill={W} />;

export function Buildings() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden>
      <defs>
        <symbol id="b-cafe" viewBox="0 0 240 320">
          <path d="M22 320V142h196v178Z" fill={A} /><path d="M14 142h212v-18H14Z" fill={B} /><rect x="40" y="206" width="88" height="70" rx="4" fill={W} /><path d="M150 320V206h48v114Z" fill={C} /><circle cx="188" cy="264" r="3" fill={W} />
          <path d="M14 160h212l10 30a14 14 0 0 1-27 0 14 14 0 0 1-28 0 14 14 0 0 1-28 0 14 14 0 0 1-28 0 14 14 0 0 1-28 0 14 14 0 0 1-28 0 14 14 0 0 1-28 0 14 14 0 0 1-27 0Z" fill={C} />
          <path d="M84 96h72v14a26 26 0 0 1-26 14h-20a26 26 0 0 1-26-14Z" fill={W} /><path d="M156 100h8a8 8 0 0 1 0 16h-12" fill={N} /><path className="b-steam" d="M106 84c-6-8 6-14 0-24M126 84c-6-8 6-14 0-24" fill={N} />
          <path d="M62 320v-26M40 294h44M56 262c6 4 14 4 20 0" fill={N} />
        </symbol>
        <symbol id="b-clinic" viewBox="0 0 240 320">
          <path d="M34 320V96h172v224Z" fill={A} /><path d="M24 96h192V76H24Z" fill={B} /><circle cx="120" cy="50" r="34" fill={C} /><path d="M112 32h16v10h10v16h-10v10h-16V58h-10V42h10Z" fill={W} />
          {[52, 103, 154].map((x) => <g key={x}><Win x={x} y={118} /><Win x={x} y={182} /></g>)}<path d="M92 320v-72h56v72Z" fill={B} /><path d="M120 248v72" fill={N} /><path d="M82 248h76v-12H82Z" fill={C} />
        </symbol>
        <symbol id="b-shop" viewBox="0 0 240 320">
          <path d="M18 320V108h204v212Z" fill={A} /><path d="M30 108V74h180v34Z" fill={B} /><path d="M58 91h124" fill={N} strokeWidth="9" strokeLinecap="round" stroke={W} />
          <path d="M34 134h118v138H34Z" fill={W} /><path d="M34 222h118" fill={N} /><path d="M52 222v-40h34v40Zm8-40a9 11 0 0 1 18 0" fill={C} /><path d="M102 222v-26h32v26Z" fill={B} /><path d="M50 272v-24h26v24ZM92 272v-34h40v34Z" fill={A} /><path d="M168 320V150h38v170Z" fill={C} /><path d="M176 166h22v52h-22Z" fill={W} />
        </symbol>
        <symbol id="b-build" viewBox="0 0 240 320">
          <path d="M48 320V120h100v200Z" fill={A} /><path d="M148 320V186h62v134Z" fill={B} />{[142, 186, 230, 274].map((y) => <g key={y}><Win x={62} y={y} w={28} h={26} /><Win x={106} y={y} w={28} h={26} /></g>)}{[206, 250].map((y) => <Win key={y} x={164} y={y} w={30} h={26} />)}
          <path d="M92 120V34h16v86Z" fill={C} /><g className="b-crane"><path d="M34 34h190l-10 14H48Z" fill={C} /><path d="M100 14 40 34M100 14l110 20" fill={N} /><path d="M190 48v46" fill={N} /><path d="M176 94h28v20h-28Z" fill={B} /></g>
        </symbol>
        <symbol id="b-school" viewBox="0 0 240 320">
          <path d="M16 320V188h208v132Z" fill={A} /><path d="M62 320V156h116v164Z" fill={B} /><path d="m48 160 72-62 72 62Z" fill={C} /><circle cx="120" cy="138" r="13" fill={W} /><path d="M120 130v8l6 4" fill={N} />
          <path d="M120 98V40" fill={N} /><path className="b-flag" d="M120 40c16-10 26 8 44 0v30c-18 8-28-10-44 0Z" fill={A} /><path d="M98 320v-74a22 22 0 0 1 44 0v74Z" fill={C} /><Win x={74} y={180} w={24} h={32} /><Win x={142} y={180} w={24} h={32} /><Win x={28} y={212} w={24} h={36} /><Win x={188} y={212} w={24} h={36} /><Win x={28} y={264} w={24} h={36} /><Win x={188} y={264} w={24} h={36} />
        </symbol>
        <symbol id="b-hotel" viewBox="0 0 240 320">
          <path d="M66 320V52h120v268Z" fill={A} /><path d="M58 52h136V36H58Z" fill={B} />{[72, 122, 172, 222].map((y) => <g key={y}>{[80, 128].map((x) => <g key={x}><Win x={x} y={y} w={42} h={28} /><path d={`M${x - 4} ${y + 28}h50v9h-50Z`} fill={C} /></g>)}</g>)}
          <path d="M104 320v-46h44v46Z" fill={C} /><path d="M186 82h26v106h-26Z" fill={C} /><path d="M192 104h14M192 122h14M192 140h14M192 158h14" fill={N} stroke={W} strokeWidth="6" strokeLinecap="round" />
          <path d="M34 320c2-34 4-58-2-84" fill={N} strokeWidth="7" strokeLinecap="round" /><path className="b-palm" d="M32 236c-16-18-30-14-32-4 12-4 20 0 32 4Zm0 0c-6-24-22-28-30-20 14 2 20 10 30 20Zm0 0c6-24 22-28 30-20-14 2-20 10-30 20Zm0 0c16-18 30-14 32-4-12-4-20 0-32 4Z" fill={B} />
        </symbol>
        <symbol id="b-salon" viewBox="0 0 240 320">
          <path d="M26 320V168a94 94 0 0 1 188 0v152Z" fill={A} /><path d="M58 254v-78a62 62 0 0 1 124 0v78Z" fill={W} /><path d="M58 206h124" fill={N} />
          <ellipse cx="120" cy="184" rx="24" ry="30" fill={C} /><path d="M96 254v-20a24 18 0 0 1 48 0v20Z" fill={B} /><path d="M72 320v-48h96v48Z" fill={C} /><path d="M120 272v48" fill={N} />
          <rect x="196" y="196" width="22" height="66" rx="11" fill={W} /><path className="b-pole" d="m197 214 20-12M197 232l20-12M197 250l20-12" fill={N} stroke={C} strokeWidth="7" /><circle cx="120" cy="58" r="16" fill={B} />
        </symbol>
        <symbol id="b-studio" viewBox="0 0 240 320">
          <path d="M20 320V170l54-46v46l54-46v46l54-46h38v196Z" fill={A} /><path d="M40 320V214h92v106Z" fill={W} /><path d="M40 240h92M40 266h92M40 292h92" fill={N} /><path d="M152 320v-92h46v92Z" fill={C} /><Win x={152} y={178} w={46} h={32} />
          <g className="b-idea"><path d="M176 96c-14-8-22-20-22-34a30 30 0 0 1 60 0c0 14-8 26-22 34v12h-16Z" fill={B} /><path d="M176 102h16M178 76l6-10 6 10" fill={N} /></g>
        </symbol>
      </defs>
    </svg>
  );
}
