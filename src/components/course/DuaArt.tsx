// A garden at night with a lantern for every du‘a of the salah. Reading a du‘a lights its lantern.
// Plain SVG shapes, no people or animals.

const STARS: [number, number, number][] = [
  [128, 20, 1.5], [204, 74, 1.2], [262, 8, 1.6], [332, 82, 1.2], [398, 4, 1.4], [470, 78, 1.3], [548, 10, 1.6], [618, 70, 1.3], [676, 22, 1.5],
  [40, 60, 1.6], [10, 150, 1.3], [-60, 24, 1.4], [-120, 120, 1.6], [-200, 50, 1.5], [-290, 140, 1.4], [-380, 40, 1.6], [760, 60, 1.6], [800, 150, 1.3], [870, 24, 1.4], [930, 120, 1.6], [1010, 50, 1.5], [1100, 140, 1.4], [1190, 40, 1.6],
  [90, -60, 1.5], [230, -100, 1.3], [380, -70, 1.6], [540, -110, 1.4], [690, -60, 1.5], [-80, -70, 1.4], [890, -80, 1.5],
];

// Four strings between the two poles. The lanterns of a string hang at the same distance from each other.
const STRINGS = [12, 70, 128, 186];
const [LEFT, RIGHT, SAG, EACH] = [96, 704, 30, 10];
const MIDDLE = (LEFT + RIGHT) / 2;
const hangs = (y: number, x: number) => y + SAG * (1 - ((x - MIDDLE) / (RIGHT - MIDDLE)) ** 2);
const spot = (i: number) => {
  const x = LEFT + ((i % EACH) + 1) * ((RIGHT - LEFT) / (EACH + 1));
  return { x, y: hangs(STRINGS[Math.floor(i / EACH)], x) };
};

const Cypress = ({ x, h }: { x: number; h: number }) => <path d={`M${x} ${352 - h} Q${x + h * 0.17} ${352 - h * 0.42} ${x + h * 0.1} 352 H${x - h * 0.1} Q${x - h * 0.17} ${352 - h * 0.42} ${x} ${352 - h} Z`} fill="#04231c" />;

const Pole = ({ x }: { x: number }) => (
  <g>
    <rect x={x - 5} y="14" width="10" height="336" fill="url(#dua-pole)" />
    {STRINGS.map((y) => <rect key={y} x={x - 8} y={y - 4} width="16" height="7" rx="2" fill="#e7b84f" />)}
    <path d={`M${x - 8} 12 H${x + 8} L${x + 6} 4 Q${x} -2 ${x} -14 Q${x} -2 ${x - 6} 4 Z`} fill="#e7b84f" />
    <path d={`M${x - 12} 350 L${x - 8} 338 H${x + 8} L${x + 12} 350 Z`} fill="#d99a2b" />
  </g>
);

/** ‘lit’ has one place for each lantern. ‘fresh’ is the one that was lit just now. */
export const LanternGarden = ({ lit, fresh }: { lit: boolean[]; fresh?: number }) => {
  const share = lit.filter(Boolean).length / lit.length;
  return (
    <svg aria-hidden viewBox="70 -22 660 400" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 h-full w-full overflow-visible">
      <defs>
        <linearGradient id="dua-sky" gradientUnits="userSpaceOnUse" x1="0" y1="-60" x2="0" y2="350"><stop offset="0" stopColor="#03161c" /><stop offset=".5" stopColor="#07393c" /><stop offset=".82" stopColor="#12705c" /><stop offset="1" stopColor="#58a077" /></linearGradient>
        <linearGradient id="dua-pole" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#063c30" /><stop offset=".45" stopColor="#1b8a6b" /><stop offset="1" stopColor="#063c30" /></linearGradient>
        <linearGradient id="dua-dome" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#0a4a3c" /><stop offset=".45" stopColor="#1b8a6b" /><stop offset="1" stopColor="#083b2f" /></linearGradient>
        <linearGradient id="dua-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffbeb" /><stop offset=".55" stopColor="#fde68a" /><stop offset="1" stopColor="#fbbf24" /></linearGradient>
        <radialGradient id="dua-glow"><stop offset="0" stopColor="#fde68a" stopOpacity=".8" /><stop offset=".45" stopColor="#fbbf24" stopOpacity=".28" /><stop offset="1" stopColor="#fbbf24" stopOpacity="0" /></radialGradient>
        <g id="dua-lantern" strokeLinejoin="round">
          <path d="M0 0 V7" stroke="#e7b84f" strokeWidth="1.8" />
          <path d="M-9 15 Q0 2 9 15 Z" fill="#d99a2b" />
          <path d="M-10 15 H10 L12.500 24 L8.500 38 H-8.500 L-12.500 24 Z" stroke="#d99a2b" strokeWidth="2" />
          <path d="M0 15 V38 M-12.500 24 H12.500 M-6 15 L-8 24 L-5 38 M6 15 L8 24 L5 38" stroke="#b7791f" strokeWidth="1.1" fill="none" />
          <path d="M-8.500 38 H8.500 L6 43 H-6 Z" fill="#b7791f" />
        </g>
      </defs>

      <rect x="-1400" y="-900" width="3600" height="1260" fill="url(#dua-sky)" />
      {STARS.map(([x, y, r], i) => <circle key={`${x}|${y}`} cx={x} cy={y} r={r} fill="#fff7d6" className="motion-safe:animate-twinkle" style={{ animationDelay: `${(i % 6) * 0.5}s` }} />)}
      <ellipse cx="400" cy="230" rx="470" ry="230" fill="url(#dua-glow)" style={{ opacity: 0.1 + share * 0.75, transition: 'opacity 1.4s ease' }} />

      <path d="M-1400 326 Q-1000 282 -700 322 T-160 316 Q-20 284 130 322 T420 324 T700 316 Q900 280 1100 322 T1600 316 T2200 326 V380 H-1400 Z" fill="#0a4b40" opacity=".85" />
      {[-320, -286, -170, -130, -40, 6, 44, 756, 794, 840, 930, 970, 1086, 1120].map((x, i) => <Cypress key={x} x={x} h={[96, 66, 80, 104, 70, 112, 76, 78, 114, 68, 100, 72, 92, 64][i]} />)}

      <g transform="translate(80 70) scale(.8)">
        <circle cx="400" cy="326" r="76" fill="url(#dua-glow)" style={{ opacity: 0.35 + share * 0.65, transition: 'opacity 1.4s ease' }} />
        <path d="M352 300 C346 276 390 276 400 252 C410 276 454 276 448 300 Z" fill="url(#dua-dome)" /><path d="M400 252 V244" stroke="#e7b84f" strokeWidth="2.4" /><circle cx="400" cy="242" r="2.8" fill="#fde68a" />
        <rect x="346" y="299" width="108" height="6" rx="1.5" fill="#e7b84f" />
        <path d="M352 305 H448 V350 H440 V326 Q440 315 428 312 Q416 315 416 326 V350 H384 V326 Q384 315 372 312 Q360 315 360 326 V350 H352 Z" fill="#0b4a39" /><path d="M360 350 V326 Q360 315 372 312 Q384 315 384 326 V350 Z M416 350 V326 Q416 315 428 312 Q440 315 440 326 V350 Z" fill="#fde68a" opacity=".85" />
        <path d="M388 350 V328 Q388 317 400 312 Q412 317 412 328 V350 Z" fill="#fffbeb" />
      </g>
      <path d="M-1400 352 Q-900 336 -500 350 T100 346 T400 350 T700 346 T1300 350 T2200 346 V900 H-1400 Z" fill="#052a22" />
      <path d="M390 350 H410 L436 400 H364 Z" fill="#fde68a" opacity=".28" />
      {[[150, 356], [214, 362], [286, 357], [514, 357], [586, 362], [650, 356], [-60, 360], [-190, 358], [866, 360], [1000, 358]].map(([x, y], i) => <g key={x}><circle cx={x} cy={y} r="4" fill={i % 2 ? '#fda4af' : '#fde68a'} /><circle cx={x + 10} cy={y + 4} r="3" fill="#fbcfe8" /><circle cx={x - 8} cy={y + 5} r="2.800" fill="#fff" /></g>)}

      <Pole x={LEFT} /><Pole x={RIGHT} />
      {STRINGS.map((y) => <path key={y} d={`M${LEFT} ${y} Q${MIDDLE} ${y + SAG * 2} ${RIGHT} ${y}`} fill="none" stroke="#e7b84f" strokeWidth="1.8" opacity=".9" />)}
      {lit.map((on, i) => {
        const { x, y } = spot(i);
        return (
          <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
            {on && <circle cy="26" r={i === fresh ? 52 : 34} fill="url(#dua-glow)" className="motion-safe:animate-twinkle" style={{ animationDelay: `${(i % 7) * 0.45}s` }} />}
            <use href="#dua-lantern" fill={on ? 'url(#dua-glass)' : '#08362c'} opacity={on ? 1 : 0.8} />
          </g>
        );
      })}
    </svg>
  );
};

/** One lantern, for a row of the list. */
export const SmallLantern = ({ on }: { on: boolean }) => (
  <svg aria-hidden viewBox="0 0 24 34" className="h-7 w-5 overflow-visible">
    {on && <circle cx="12" cy="19" r="14" fill="#fbbf24" opacity=".32" />}
    <circle cx="12" cy="3" r="2" fill="none" stroke={on ? '#b7791f' : '#94a3b8'} strokeWidth="1.4" />
    <path d="M5 11 Q12 1 19 11 Z" fill={on ? '#d99a2b' : '#94a3b8'} />
    <path d="M4 11.500 H20 L22 18 L18.500 28 H5.500 L2 18 Z" fill={on ? '#fde68a' : '#f1f5f9'} stroke={on ? '#b7791f' : '#94a3b8'} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M12 12 V28 M2 18 H22" stroke={on ? '#d99a2b' : '#cbd5e1'} strokeWidth="1.1" />
    <path d="M6 28.500 H18 L16.500 32 H7.500 Z" fill={on ? '#b7791f' : '#94a3b8'} />
  </svg>
);
