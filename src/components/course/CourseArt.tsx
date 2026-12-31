import type { Posture } from '@/content/salah-walk';

// Painted artwork for the course home and the whole-salah practice. Plain SVG shapes, no people or animals.

const STARS: [number, number, number][] = [
  [60, 40, 1.6], [120, 96, 1.2], [176, 28, 1.8], [236, 82, 1.3], [300, 34, 1.5], [352, 104, 1.1], [420, 26, 1.7], [470, 86, 1.2], [536, 44, 1.6], [586, 116, 1.2], [700, 38, 1.5], [744, 104, 1.8], [30, 130, 1.3], [510, 136, 1.1],
  [-730, 214, 1.8], [-640, 178, 1.4], [-560, 236, 1.7], [-470, 170, 1.8], [-390, 220, 1.4], [-300, 180, 1.8], [-220, 238, 1.5], [-140, 174, 1.8], [-70, 226, 1.4], [10, 184, 1.8],
  [80, 238, 1.5], [150, 196, 1.8], [214, 168, 1.4], [330, 214, 1.5], [470, 178, 1.6], [560, 246, 1.4], [690, 170, 1.8], [726, 236, 1.5], [786, 192, 1.8], [842, 224, 1.5], [906, 176, 1.7], [962, 226, 1.4], [1024, 184, 1.8], [1080, 220, 1.5],
];

const Cypress = ({ x, y, h, fill }: { x: number; y: number; h: number; fill: string }) => (
  <path d={`M${x} ${y - h} Q${x + h * 0.17} ${y - h * 0.42} ${x + h * 0.1} ${y} H${x - h * 0.1} Q${x - h * 0.17} ${y - h * 0.42} ${x} ${y - h} Z`} fill={fill} />
);

const Minaret = ({ x }: { x: number }) => (
  <g>
    <rect x={x - 8} y="226" width="16" height="150" fill="#0a4a3c" />
    <rect x={x - 12} y="256" width="24" height="7" rx="2" fill="#e7b84f" />
    <path d={`M${x - 9} 226 L${x} 194 L${x + 9} 226 Z`} fill="#e7b84f" />
    <circle cx={x} cy="190" r="3.4" fill="#fde68a" />
    <path d={`M${x - 3.5} 244 V238 Q${x} 232 ${x + 3.5} 238 V244 Z`} fill="#fde68a" />
  </g>
);

/** An emerald dawn over a mosque on the right, with a road leading to its door. There is room for words on the left. */
export const HeroScene = () => (
  <svg aria-hidden viewBox="-746 0 1860 443" preserveAspectRatio="xMidYMax slice" className="absolute bottom-0 right-[-12.6rem] h-full w-auto max-w-none sm:inset-0 sm:w-full">
    <defs>
      <linearGradient id="hero-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#022c22" />
        <stop offset=".42" stopColor="#065143" />
        <stop offset=".62" stopColor="#3f8a63" />
        <stop offset=".76" stopColor="#e9b45c" />
        <stop offset=".88" stopColor="#ffe4a8" />
      </linearGradient>
      <radialGradient id="hero-glow"><stop offset="0" stopColor="#fff1c2" stopOpacity=".95" /><stop offset=".5" stopColor="#fcd34d" stopOpacity=".4" /><stop offset="1" stopColor="#fcd34d" stopOpacity="0" /></radialGradient>
      <radialGradient id="moon-glow"><stop offset="0" stopColor="#fef3c7" stopOpacity=".5" /><stop offset="1" stopColor="#fef3c7" stopOpacity="0" /></radialGradient>
      <linearGradient id="hero-dome" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#0f6a54" /><stop offset=".45" stopColor="#1b8a6b" /><stop offset="1" stopColor="#0a4a3c" /></linearGradient>
    </defs>
    <rect x="-746" width="1860" height="460" fill="url(#hero-sky)" />
    <circle cx="400" cy="330" r="220" fill="url(#hero-glow)" />
    {STARS.map(([x, y, r], i) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#fff7d6" className="motion-safe:animate-twinkle" style={{ animationDelay: `${(i % 6) * 0.5}s` }} />)}
    <circle cx="604" cy="230" r="56" fill="url(#moon-glow)" />
    <path d="M616 206 A26 26 0 1 0 628 248 A21 21 0 1 1 616 206 Z" fill="#fde68a" />

    <path d="M-746 356 Q-660 354 -580 334 Q-460 304 -330 336 Q-100 391 0 346 Q110 296 240 334 T500 322 T800 340 Q900 380 1114 334 V460 H-746 Z" fill="#2b7a5e" opacity=".55" />
    <path d="M-746 372 Q-700 370 -640 352 Q-480 300 -330 352 Q-170 407 0 366 Q150 330 300 358 T620 350 Q720 328 820 356 T1114 352 V460 H-746 Z" fill="#17614b" opacity=".85" />

    <g>
      <Minaret x={262} /><Minaret x={538} />
      <rect x="286" y="306" width="228" height="72" fill="#0a4a3c" />
      <rect x="286" y="303" width="228" height="6" fill="#e7b84f" />
      <path d="M296 303 C296 274 316 270 322 252 C328 270 348 274 348 303 Z" fill="url(#hero-dome)" />
      <path d="M452 303 C452 274 472 270 478 252 C484 270 504 274 504 303 Z" fill="url(#hero-dome)" />
      <rect x="346" y="292" width="108" height="14" fill="#0d5a48" />
      <path d="M344 292 C338 244 388 236 400 200 C412 236 462 244 456 292 Z" fill="url(#hero-dome)" />
      <path d="M400 200 V186" stroke="#e7b84f" strokeWidth="3" />
      <path d="M403 172 A8 8 0 1 0 403 186 A6.4 6.4 0 1 1 403 172 Z" fill="#fde68a" />
      <path d="M384 378 V338 Q384 322 400 314 Q416 322 416 338 V378 Z" fill="#fde68a" />
      <path d="M390 378 V341 Q390 329 400 322 Q410 329 410 341 V378 Z" fill="#fffbeb" />
      {[306, 332, 356, 444, 468, 494].map((x) => <path key={x} d={`M${x - 7} 358 V336 Q${x - 7} 328 ${x} 323 Q${x + 7} 328 ${x + 7} 336 V358 Z`} fill="#fcd34d" />)}
    </g>

    <path d="M-746 392 Q-680 390 -600 376 Q-450 344 -330 370 Q-170 413 0 384 Q190 352 400 378 T800 372 T1114 378 V460 H-746 Z" fill="#0f5a45" />
    {[[150, 392, 66], [178, 396, 48], [214, 390, 58], [586, 390, 58], [622, 396, 48], [650, 390, 66], [56, 398, 54], [740, 392, 56], [-70, 404, 58], [-216, 396, 70], [-244, 398, 50], [-420, 372, 62], [-448, 374, 46], [-690, 396, 68], [-718, 398, 50], [842, 386, 66], [872, 390, 48], [1010, 388, 62], [1040, 392, 46]].map(([x, y, h]) => <Cypress key={x} x={x} y={y} h={h} fill="#053b2f" />)}
    <path d="M-746 412 Q-690 412 -620 400 Q-460 368 -330 400 Q-170 438 0 412 Q200 382 400 402 T800 398 T1114 404 V460 H-746 Z" fill="#0b4a39" />
    <path d="M388 378 C392 392 428 398 424 414 C420 430 352 432 330 460 H470 C466 440 470 424 456 410 C444 396 414 392 412 378 Z" fill="#f6e3b4" />
    <path d="M400 384 C404 396 440 400 438 414 C434 432 400 436 396 460" fill="none" stroke="#c79a4b" strokeWidth="2.4" strokeDasharray="7 9" />
    {[[60, 426], [-120, 432], [-280, 424], [-470, 426], [-640, 430], [120, 434], [236, 428], [556, 426], [660, 432], [736, 422], [830, 432], [930, 424], [1060, 430]].map(([x, y], i) => (
      <g key={x}><circle cx={x} cy={y} r="4.6" fill={i % 2 ? '#fda4af' : '#fde68a'} /><circle cx={x + 11} cy={y + 5} r="3.6" fill={i % 2 ? '#fde68a' : '#fbcfe8'} /><circle cx={x - 9} cy={y + 6} r="3.2" fill="#fff" /></g>
    ))}
  </svg>
);

/** A lantern on a chain. Set the chain's length with `drop` and hang it from the top of a box. */
export const HangingLantern = ({ drop, className = '', delay = 0 }: { drop: number; className?: string; delay?: number }) => (
  <span aria-hidden className={`pointer-events-none absolute top-0 origin-top motion-safe:animate-sway ${className}`} style={{ animationDelay: `-${delay}s` }}>
    <span className="mx-auto block w-px bg-amber-300/80" style={{ height: drop }} />
    <svg viewBox="0 0 44 66" className="block h-[4.1rem] w-11 drop-shadow-[0_0_14px_rgba(253,224,71,.65)]">
      <circle cx="22" cy="5" r="3.6" fill="none" stroke="#fcd34d" strokeWidth="2" />
      <path d="M9 22 Q22 4 35 22 Z" fill="#d99a2b" />
      <path d="M8 23 H36 L39 34 L34 53 H10 L5 34 Z" fill="#fff4cf" stroke="#d99a2b" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M22 23 V53 M5 34 H39 M13 24 L10 34 L14 52 M31 24 L34 34 L30 52" stroke="#d99a2b" strokeWidth="1.4" fill="none" />
      <path d="M22 29 Q29 40 22 47 Q15 40 22 29 Z" fill="#f59e0b" />
      <path d="M11 54 H33 L30 60 H14 Z" fill="#b7791f" />
    </svg>
  </span>
);

/** An arched double door with a gold padlock, and light behind it. */
export const ClosedDoor = ({ className = '' }: { className?: string }) => (
  <svg aria-hidden viewBox="0 0 260 230" className={className}>
    <defs>
      <radialGradient id="door-glow"><stop offset="0" stopColor="#fde68a" stopOpacity=".95" /><stop offset=".55" stopColor="#fcd34d" stopOpacity=".45" /><stop offset="1" stopColor="#fcd34d" stopOpacity="0" /></radialGradient>
      <linearGradient id="door-wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#0b4a39" /><stop offset=".5" stopColor="#17755c" /><stop offset="1" stopColor="#0b4a39" /></linearGradient>
    </defs>
    <circle cx="130" cy="122" r="128" fill="url(#door-glow)" className="motion-safe:animate-twinkle" />
    <path d="M44 222 V104 C44 56 104 52 130 12 C156 52 216 56 216 104 V222 Z" fill="#d99a2b" />
    <path d="M52 222 V106 C52 64 108 59 130 26 C152 59 208 64 208 106 V222 Z" fill="#fff1c2" />
    <path d="M57 222 V108 C57 69 111 63 130 34 C149 63 203 69 203 108 V222 Z" fill="url(#door-wood)" />
    <path d="M130 34 V222" stroke="#062d23" strokeWidth="3" />
    <g fill="none" stroke="#e7b84f" strokeWidth="2.6" strokeLinejoin="round">
      <path d="M70 132 V112 C70 88 104 82 120 64 V132 Z" /><path d="M190 132 V112 C190 88 156 82 140 64 V132 Z" />
      <path d="M70 146 H120 V210 H70 Z" /><path d="M190 146 H140 V210 H190 Z" />
      <path d="M95 154 L118 178 L95 202 L72 178 Z" strokeWidth="1.8" /><path d="M165 154 L188 178 L165 202 L142 178 Z" strokeWidth="1.8" />
    </g>
    <g fill="#e7b84f"><circle cx="95" cy="178" r="5" /><circle cx="165" cy="178" r="5" /><circle cx="95" cy="110" r="4" /><circle cx="165" cy="110" r="4" /></g>
    <path d="M118 134 V122 C118 106 142 106 142 122 V134" fill="none" stroke="#fef3c7" strokeWidth="6" />
    <rect x="109" y="132" width="42" height="34" rx="7" fill="#fbbf24" stroke="#b7791f" strokeWidth="2.4" />
    <path d="M130 142 a5 5 0 0 1 3 9 l1.500 8 h-9 l1.500 -8 a5 5 0 0 1 3 -9 Z" fill="#7c4a12" />
    <path d="M28 222 H232" stroke="#b7791f" strokeWidth="6" strokeLinecap="round" />
  </svg>
);

/** An eight-pointed gold star with a number or an icon in the middle. */
export const StarMedal = ({ children, size = 'h-14 w-14', dim }: { children: React.ReactNode; size?: string; dim?: boolean }) => (
  <span className={`relative grid shrink-0 place-items-center ${size}`}>
    <svg aria-hidden viewBox="0 0 60 60" className="absolute inset-0 h-full w-full drop-shadow">
      <g fill={dim ? '#e2e8f0' : '#fbbf24'} stroke={dim ? '#cbd5e1' : '#b7791f'} strokeWidth="1.6" strokeLinejoin="round">
        <rect x="11" y="11" width="38" height="38" rx="2" /><rect x="11" y="11" width="38" height="38" rx="2" transform="rotate(45 30 30)" />
      </g>
      <g fill={dim ? '#e2e8f0' : '#fbbf24'}><rect x="12" y="12" width="36" height="36" /><rect x="12" y="12" width="36" height="36" transform="rotate(45 30 30)" /></g>
      <circle cx="30" cy="30" r="17" fill={dim ? '#f1f5f9' : '#fffbeb'} stroke={dim ? '#cbd5e1' : '#d99a2b'} strokeWidth="1.6" />
    </svg>
    <span className={`relative ${dim ? 'text-slate-500' : 'text-emerald-900'}`}>{children}</span>
  </span>
);

export const SKY: Record<string, { sky: string; hill: string; near: string }> = {
  fajr: { sky: 'from-indigo-950 via-violet-600 to-amber-200', hill: '#5b3f8c', near: '#33245c' },
  dhuhr: { sky: 'from-sky-600 via-sky-400 to-sky-100', hill: '#4d9a6a', near: '#23704a' },
  asr: { sky: 'from-sky-500 via-amber-200 to-orange-300', hill: '#c98b3c', near: '#8f5a20' },
  maghrib: { sky: 'from-purple-950 via-rose-600 to-orange-300', hill: '#8a2f4d', near: '#4d1631' },
  isha: { sky: 'from-slate-950 via-indigo-950 to-indigo-700', hill: '#2f3a86', near: '#1a2059' },
};

/** The sky at the time of each prayer, over the same small mosque. */
export const PrayerSky = ({ prayer }: { prayer: string }) => {
  const { hill, near } = SKY[prayer];
  return (
    <svg aria-hidden viewBox="0 0 200 130" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
      {prayer === 'fajr' && (<><path d="M150 20 A11 11 0 1 0 155 38 A9 9 0 1 1 150 20 Z" fill="#fef3c7" /><ellipse cx="100" cy="104" rx="90" ry="20" fill="#fde68a" opacity=".75" /></>)}
      {prayer === 'dhuhr' && (
        <><circle cx="100" cy="26" r="13" fill="#fef08a" /><circle cx="100" cy="26" r="21" fill="#fef08a" opacity=".35" /><g fill="#fff" opacity=".9"><ellipse cx="38" cy="38" rx="18" ry="5" /><ellipse cx="48" cy="33" rx="10" ry="6" /><ellipse cx="166" cy="48" rx="15" ry="4.4" /></g></>
      )}
      {prayer === 'asr' && (<><circle cx="154" cy="50" r="13" fill="#fff3b0" /><circle cx="154" cy="50" r="23" fill="#fff3b0" opacity=".35" /></>)}
      {prayer === 'maghrib' && (<><circle cx="100" cy="96" r="24" fill="#fdba74" /><circle cx="100" cy="96" r="38" fill="#fdba74" opacity=".35" /></>)}
      {prayer === 'isha' && (<path d="M52 18 A13 13 0 1 0 58 40 A10.6 10.6 0 1 1 52 18 Z" fill="#fde68a" />)}
      {(prayer === 'isha' || prayer === 'fajr') && [[22, 22], [82, 16], [112, 36], [140, 58], [178, 24], [186, 58], [30, 56], [96, 58]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.3" fill="#fff" />)}
      <path d="M0 130 V100 Q50 84 100 98 T200 94 V130 Z" fill={hill} />
      <g fill={near}>
        <rect x="72" y="88" width="56" height="30" /><path d="M84 88 C84 70 97 68 100 56 C103 68 116 70 116 88 Z" />
        <rect x="60" y="66" width="6" height="52" /><path d="M58.500 66 L63 54 L67.500 66 Z" /><rect x="134" y="66" width="6" height="52" /><path d="M132.500 66 L137 54 L141.500 66 Z" />
      </g>
      <path d="M96 118 V104 Q96 98 100 95 Q104 98 104 104 V118 Z" fill="#fde68a" />
      <path d="M0 130 V116 Q100 104 200 116 V130 Z" fill={near} />
    </svg>
  );
};

const MARK: Record<Posture, { d: string; label: string }> = {
  ready: { d: 'M24 8 L29 21 L42 24 L29 27 L24 40 L19 27 L6 24 L19 21 Z', label: 'Getting ready' },
  stand: { d: 'M24 7 V41', label: 'Standing' },
  bow: { d: 'M32 41 V21 H10', label: 'Bowing' },
  rise: { d: 'M24 41 V9 M15 18 L24 9 L33 18', label: 'Rising' },
  sujud: { d: 'M43 41 H35 L31 23 L9 41', label: 'Sujud' },
  sit: { d: 'M22 13 V39 H40', label: 'Sitting' },
  salam: { d: 'M24 41 V25 M24 25 H8 M24 25 H40 M14 18 L8 25 L14 32 M34 18 L40 25 L34 32', label: 'Salam' },
};

/** One line that shows the shape of a position in salah. */
export const PostureMark = ({ posture, className = 'h-8 w-8' }: { posture: Posture; className?: string }) => (
  <svg role="img" aria-label={MARK[posture].label} viewBox="0 0 48 48" className={className} fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
    <path d={MARK[posture].d} fill={posture === 'ready' ? 'currentColor' : 'none'} strokeWidth={posture === 'ready' ? 1.5 : 5} />
    {posture !== 'ready' && <path d="M5 46 H43" strokeWidth="2.4" opacity=".55" />}
  </svg>
);
