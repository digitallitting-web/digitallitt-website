import { demo } from "@/config/site";

/** Everything the film shows, drawn once. `film.ts` moves the named parts. */
const bits = ["#ffb6c6", "#ffffff", "#ee5a2c", "#bdebd6"];
const heart = "M0 78C-58 34-96 2-96-38c0-32 24-56 54-56 18 0 33 9 42 23 9-14 24-23 42-23 30 0 54 24 54 56C96 2 58 34 0 78Z";
/** the invented shop's sign: a sun above a bowl */
const Logo = ({ r, fill }: { r: number; fill: string }) => <g fill={fill}><circle cy={-r * 0.56} r={r * 0.42} /><path d={`M${-r} 0H${r}A${r} ${r} 0 0 1 ${-r} 0Z`} /></g>;
const Pic = ({ src, ...r }: { src: string; x: number; y: number; width: number; height: number }) => <image href={src} preserveAspectRatio="xMidYMid slice" {...r} />;

export function Scenery() {
  return (
    <svg viewBox="0 0 1000 1000" className="bn-stage" aria-hidden>
      <g data-scene="brand">
        <defs><clipPath id="bn-bag"><rect data-k="brand.clip" x="-270" y="-330" width="540" height="680" rx="14" /></clipPath></defs>
        <path data-k="brand.bowl" d="M-232 0H232A232 232 0 0 1-232 0Z" fill="#14372d" />
        <g data-k="brand.bag"><path d="M-120-330v-60a120 120 0 0 1 240 0v60" fill="none" stroke="#14372d" strokeWidth="20" /><rect x="-270" y="-330" width="540" height="680" rx="14" fill="#14372d" /><path d="M-270-330h540v26h-540z" fill="#0d2820" /></g>
        <g clipPath="url(#bn-bag)"><path data-k="brand.bowl2" d="M-232 0H232A232 232 0 0 1-232 0Z" fill="#f5efe3" /></g>
        <text data-k="brand.name" textAnchor="middle" className="bn-serif" fontSize="66" fill="#f5efe3">{demo.name}</text>
        <g data-k="brand.card"><rect x="-200" y="-118" width="400" height="236" rx="16" fill="#f5efe3" /><text x="-164" y="-52" className="bn-serif" fontSize="40" fill="#14372d">{demo.name}</text><path d="M-164 58h180M-164 82h120" stroke="#14372d" strokeOpacity=".35" strokeWidth="8" strokeLinecap="round" /><circle cx="140" cy="48" r="15" fill="#ee5a2c" /><path d="M110 70h60a30 30 0 0 1-60 0Z" fill="#14372d" /></g>
        {["#14372d", "#f5efe3", "#ffc9a8", "#7d2409"].map((c, i) => <circle key={c} data-k={`brand.chip${i}`} r="34" fill={c} />)}
      </g>

      <g data-scene="site">
        <g data-k="site.win">
          <rect x="-470" y="-360" width="940" height="720" rx="34" fill="#17102c" /><g fill="#fff" fillOpacity=".35"><circle cx="-430" cy="-326" r="9" /><circle cx="-402" cy="-326" r="9" /><circle cx="-374" cy="-326" r="9" /></g>
          <rect x="-190" y="-343" width="380" height="34" rx="17" fill="#fff" fillOpacity=".12" /><text y="-319" textAnchor="middle" className="bn-sans" fontSize="20" fill="#fff" fillOpacity=".8">{demo.domain}</text>
          <linearGradient id="bn-shade"><stop stopColor="#b03a12" stopOpacity=".92" /><stop offset=".45" stopColor="#b03a12" stopOpacity=".6" /><stop offset="1" stopColor="#b03a12" stopOpacity="0" /></linearGradient><clipPath id="bn-win"><path d="M-456-292h912v620a18 18 0 0 1-18 18h-876a18 18 0 0 1-18-18Z" /></clipPath>
          <g clipPath="url(#bn-win)">
            <rect x="-456" y="-292" width="912" height="640" fill="#fff" />
            <g data-k="site.photo"><Pic src="/photos/p-hero.webp" x={-476} y={-310} width={952} height={420} /></g><rect x="-456" y="-292" width="640" height="400" fill="url(#bn-shade)" />
            <g data-k="site.head" className="bn-serif" fill="#fff" fontSize="68"><text x="-412" y="-128">Made slowly.</text><text x="-412" y="-56">Used daily.</text></g>
          </g>
          {["p-vase", "p-moon", "p-table"].map((n, i) => <g key={n} data-k={`site.item${i}`}><clipPath id={`bn-item${i}`}><rect x="-128" y="-92" width="256" height="184" rx="16" /></clipPath><g clipPath={`url(#bn-item${i})`}><Pic src={`/photos/${n}-sm.webp`} x={-128} y={-92} width={256} height={184} /></g></g>)}
        </g>
        <g data-k="site.pill"><rect data-k="site.pillbg" x="-36" y="-36" width="72" height="72" rx="36" fill="#5b34e0" /><text data-k="site.pilltext" x="-222" y="11" className="bn-sans" fontSize="32" fontWeight="700" fill="#fff">Shop now</text></g>
        <circle data-k="site.ring" r="70" fill="none" stroke="#5b34e0" strokeWidth="8" />
      </g>

      <g data-scene="search">
        {[0, 1, 2, 3, 4].map((i) => <g key={i} data-k={`search.row${i}`}><circle cx="-352" r="38" fill="#fff" fillOpacity=".2" /><rect x="-286" y="-36" width={[430, 520, 460, 390, 500][i]} height="28" rx="14" fill="#fff" fillOpacity=".34" /><rect x="-286" y="12" width={[600, 480, 560, 620, 420][i]} height="20" rx="10" fill="#fff" fillOpacity=".16" /></g>)}
        <g data-k="search.hit"><rect x="-450" y="-84" width="960" height="168" rx="30" fill="#fff" /><text x="-150" y="-8" className="bn-serif" fontSize="50" fill="#17102c">{demo.name}</text><text x="-150" y="42" className="bn-sans" fontSize="29" fontWeight="600" fill="#5b34e0">Handmade ceramic vases</text></g>
        <g data-k="search.bar"><rect x="-450" y="-62" width="900" height="124" rx="62" fill="#fff" /><g fill="none" stroke="#17102c" strokeWidth="11" strokeLinecap="round"><circle cx="-384" cy="-4" r="22" /><path d="m-367 13 20 20" /></g><text data-k="search.text" x="-318" y="17" className="bn-sans" fontSize="46" fontWeight="600" fill="#17102c" /></g>
        <g data-k="search.glass"><circle r="112" fill="#fff" fillOpacity=".12" stroke="#f5efe3" strokeWidth="24" /><path d="m86 86 118 118" stroke="#ee5a2c" strokeWidth="42" strokeLinecap="round" /></g>
      </g>

      <g data-scene="map">
        <g data-k="map.city">
          <path d="M-2400 560C-1500 420-900 700-300 540S700 180 1500 420" fill="none" stroke="#8fd0f0" strokeWidth="120" />
          <g fill="#93d8b8"><rect x="-300" y="-460" width="290" height="250" rx="26" /><rect x="330" y="230" width="250" height="230" rx="26" /><rect x="-1250" y="-200" width="380" height="260" rx="26" /></g>
          <g stroke="#fff" strokeWidth="30" strokeLinecap="round">{[-1700, -1350, -1040, -690, -345, 28, 296, 616, 900].map((x) => <path key={x} d={`M${x}-1400V1400`} />)}{[-880, -500, -170, 190, 498, 820].map((y) => <path key={y} d={`M-2400 ${y}H1500`} />)}</g>
          <g fill="#0c2a20" fillOpacity=".09">{[[-300, -140, 130, 130], [-140, -140, 130, 290], [70, -460, 190, 250], [70, -130, 84, 280], [180, -130, 80, 120], [336, -460, 240, 130], [336, -130, 110, 280], [470, -130, 110, 130], [-300, 230, 290, 100], [-650, -460, 260, 120], [-650, -130, 100, 280], [-500, -130, 110, 110], [-640, 230, 130, 220], [70, 540, 190, 230]].map(([x, y, w, h]) => <rect key={`${x}${y}`} x={x} y={y} width={w} height={h} rx="14" />)}</g>
        </g>
        {[0, 1, 2].map((i) => <ellipse key={i} data-k={`map.wave${i}`} rx="190" ry="78" fill="none" stroke="#2b5ce0" strokeWidth="10" />)}
        <path data-k="map.way" d="M130 940 208 700 402 764 470 566 570 612" fill="none" stroke="#17102c" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" />
        <circle data-k="map.me" r="24" fill="#fff" stroke="#17102c" strokeWidth="13" />
        <path data-k="map.tail" d="M-100 28C-82 110-24 158 0 212 24 158 82 110 100 28Z" fill="#2b5ce0" />
        <g data-k="map.card"><rect x="-190" y="-72" width="380" height="144" rx="26" fill="#fff" /><text x="-152" y="-10" className="bn-serif" fontSize="40" fill="#17102c">{demo.name}</text><text x="-152" y="36" className="bn-sans" fontSize="27" fontWeight="700" fill="#137a4d">Open, 6 minutes away</text></g>
      </g>

      <g data-scene="social">
        <g data-k="social.phone">
          <rect x="-238" y="-466" width="476" height="932" rx="72" fill="#0b0918" /><clipPath id="bn-phone"><rect x="-216" y="-444" width="432" height="888" rx="54" /></clipPath>
          <g clipPath="url(#bn-phone)"><rect x="-216" y="-444" width="432" height="888" fill="#fff" />
            <g data-k="social.roll">{["p-table", "p-moon", "p-hero", "p-cups"].map((n, i) => <g key={n}><circle cx="-166" cy={-338 + i * 640} r="26" fill="#ee5a2c" /><rect x="-126" y={-354 + i * 640} width="170" height="15" rx="7" fill="#17102c" /><rect x="-126" y={-328 + i * 640} width="110" height="12" rx="6" fill="#17102c" fillOpacity=".25" /><Pic src={`/photos/${n}${n === "p-hero" ? "" : "-sm"}.webp`} x={-216} y={-292 + i * 640} width={432} height={470} /><rect x="-190" y={206 + i * 640} width="280" height="15" rx="7" fill="#17102c" fillOpacity=".6" /></g>)}</g>
            <rect x="-62" y="-428" width="124" height="34" rx="17" fill="#0b0918" /></g>
        </g>
        {Array.from({ length: 14 }, (_, i) => <path key={i} data-k={`social.bit${i}`} d={heart} fill={bits[i % 4]} />)}
        <path data-k="social.heart" d="M0 172C-128 74-206 4-206-84c0-68 52-118 114-118 40 0 72 20 92 50 20-30 52-50 92-50 62 0 114 50 114 118C206 4 128 74 0 172Z" fill="#ffb6c6" />
        {[["Where is this shop?", 330], ["Saving this one", 290]].map(([t, w], i) => <g key={t} data-k={`social.say${i}`}><rect x={-Number(w) / 2} y="-42" width={w} height="84" rx="42" fill="#fff" /><text textAnchor="middle" y="11" className="bn-sans" fontSize="31" fontWeight="700" fill="#17102c">{t}</text></g>)}
      </g>

      <g data-scene="chat">
        <g data-k="chat.ask"><path d="M0-86h560a56 56 0 0 1 56 56v60a56 56 0 0 1-56 56H20a20 20 0 0 1-20-20Z" fill="#fff" /><text x="44" y="-14" className="bn-serif" fontSize="44" fill="#17102c"><tspan x="44">Do you make dinner</tspan><tspan x="44" dy="54">sets for eight?</tspan></text></g>
        <path data-k="chat.wait" d="M0 72V-16a56 56 0 0 0-56-56h-184a72 72 0 0 0 0 144Z" fill="#fff" />
        {[0, 1].map((i) => <circle key={i} data-k={`chat.dot${i}`} r="24" fill="#0b0918" fillOpacity=".35" />)}
        <g data-k="chat.reply"><path d="M0 86V-30a56 56 0 0 0-56-56h-560a56 56 0 0 0-56 56v60a56 56 0 0 0 56 56Z" fill="#14372d" /><text className="bn-serif" fontSize="44" fill="#fff"><tspan x="-626" y="-14">We do! Shall we show you</tspan><tspan x="-626" dy="54">some on Thursday?</tspan></text></g>
        <g data-k="chat.day"><rect x="-300" y="-118" width="640" height="236" rx="36" fill="#fff" /><path d="M-264-118h136v236h-136a36 36 0 0 1-36-36V-82a36 36 0 0 1 36-36Z" fill="#ee5a2c" /><text x="-214" y="-34" textAnchor="middle" className="bn-sans" fontSize="30" fontWeight="700" fill="#1d0b05">Thu</text><text x="-214" y="54" textAnchor="middle" className="bn-serif" fontSize="86" fill="#1d0b05">11</text><text x="-88" y="0" className="bn-serif" fontSize="54" fill="#17102c">Booked</text><text x="-88" y="48" className="bn-sans" fontSize="28" fontWeight="600" fill="#17102c" fillOpacity=".7">Shop visit</text></g>
      </g>

      <g data-scene="growth">
        <defs><linearGradient id="bn-line" x1="0" x2="1"><stop stopColor="#5b34e0" stopOpacity="0" /><stop offset=".35" stopColor="#7b4dff" /><stop offset=".7" stopColor="#3f8cff" /><stop offset="1" stopColor="#ffb08f" /></linearGradient></defs>
        <g fill="#fff">{Array.from({ length: 46 }, (_, i) => <circle key={i} cx={(i * 397) % 2300 - 1250} cy={(i * 619) % 1160 - 80} r={1.6 + (i % 4)} opacity={0.18 + (i % 5) * 0.11} />)}</g>
        <path data-k="growth.line" d="M-1300 960C-1020 940-860 900-700 860S-380 900-200 800-20 660 120 690 330 640 400 560 520 520 560 480" fill="none" stroke="url(#bn-line)" strokeWidth="16" strokeLinecap="round" />
        {[0, 1, 2].map((i) => { const rx = 235 + i * 125; return <g key={i} data-k={`growth.orbit${i}`}><ellipse rx={rx} ry={rx * 0.6} fill="none" stroke="#ab92ff" strokeOpacity={0.55 - i * 0.12} strokeWidth="3" />{[0, 1].map((j) => <circle key={j} data-k={`growth.planet${i * 2 + j}`} r={[24, 15, 30, 19, 22, 34][i * 2 + j]} fill={["#bdebd6", "#ffb6c6", "#5b34e0", "#f5efe3", "#ee5a2c", "#2b5ce0"][i * 2 + j]} />)}</g>; })}
      </g>
    </svg>
  );
}

/** what lies on top of the dot */
export function Toppings() {
  return (
    <svg viewBox="0 0 1000 1000" className="bn-stage" aria-hidden>
      <g data-scene="site"><path data-k="site.arrow" d="M-15 0H15M4-12 16 0 4 12" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /><path data-k="site.cursor" d="M0 0 78 62 42 66 62 108 40 118 20 76-4 102Z" fill="#17102c" stroke="#fff" strokeWidth="7" strokeLinejoin="round" /></g>
      <g data-scene="search"><g data-k="search.mark"><Logo r={32} fill="#0c2a20" /></g></g>
      <g data-scene="map"><g data-k="map.mark"><circle r="68" fill="#fff" /><Logo r={42} fill="#2b5ce0" /></g></g>
      <g data-scene="growth"><text data-k="growth.name" textAnchor="middle" className="bn-serif" fontSize="48" fill="#1d0b05"><tspan x="0" y="-6">Your</tspan><tspan x="0" y="40">business</tspan></text></g>
      <g data-scene="chat"><path data-k="chat.tick" d="m-30 2 22 22 40-46" fill="none" stroke="#fff" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" /></g>
    </svg>
  );
}
