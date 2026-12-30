import type { ReactNode } from 'react';
import { SHIELD } from './IslamArt';

// The painting at the top of “Keep My Islam Safe”, and its golden shields.

const GOLD = '#e7b84f';
const DARK_GOLD = '#b7791f';
const STARS = [[-690, 60, 3], [-560, 130, 2.4], [-430, 172, 3], [-300, 150, 2.6], [-190, 180, 3], [-80, 172, 2.6], [30, 160, 3], [128, 190, 2.4], [230, 166, 3], [560, 176, 2.4], [640, 158, 3], [790, 170, 2.6], [880, 190, 3], [990, 160, 2.4], [1070, 182, 3], [470, 60, 3], [330, 90, 2.4], [700, 76, 3]];
const LEAVES: [number, number, number][] = [[338, 262, 40], [462, 262, 40], [362, 224, 44], [438, 224, 44], [400, 204, 48], [400, 258, 54]];
const LIGHT_LEAVES: [number, number, number][] = [[350, 250, 26], [450, 250, 26], [378, 214, 27], [424, 212, 27], [400, 236, 34]];
const FRUIT = [[330, 254], [352, 224], [372, 256], [386, 196], [402, 226], [420, 188], [430, 252], [448, 220], [470, 254], [404, 270]];

const Cypress = ({ x, y, h, fill }: { x: number; y: number; h: number; fill: string }) => (
  <path d={`M${x} ${y - h} Q${x + h * 0.17} ${y - h * 0.42} ${x + h * 0.1} ${y} H${x - h * 0.1} Q${x - h * 0.17} ${y - h * 0.42} ${x} ${y - h} Z`} fill={fill} />
);

/** The good tree of Surah Ibrahim at sunrise, in a garden with a strong wall and ten golden shields. The words stand on the left. */
export const IslamHero = () => (
  <svg aria-hidden viewBox="-746 0 1860 443" preserveAspectRatio="xMidYMax slice" className="absolute bottom-0 right-[-12.6rem] h-full w-auto max-w-none sm:inset-0 sm:w-full">
    <defs>
      <linearGradient id="islam-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#15123f" /><stop offset=".3" stopColor="#3a1c5f" /><stop offset=".45" stopColor="#8c2f62" /><stop offset=".57" stopColor="#e8794f" /><stop offset=".68" stopColor="#ffd98a" /></linearGradient>
      <radialGradient id="islam-glow"><stop offset="0" stopColor="#fff6d2" stopOpacity="1" /><stop offset=".45" stopColor="#fde68a" stopOpacity=".55" /><stop offset="1" stopColor="#fcd34d" stopOpacity="0" /></radialGradient>
      <linearGradient id="islam-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f1cf93" /><stop offset="1" stopColor="#b98046" /></linearGradient>
      <linearGradient id="islam-trunk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#5b3214" /><stop offset=".45" stopColor="#9a6233" /><stop offset="1" stopColor="#4a2810" /></linearGradient>
    </defs>
    <rect x="-746" width="1860" height="443" fill="url(#islam-sky)" />
    {STARS.map(([x, y, r], i) => <circle key={x} cx={x} cy={y} r={r} fill="#fff7d6" className="motion-safe:animate-twinkle" style={{ animationDelay: `${(i % 6) * 0.5}s` }} />)}
    <path d="M712 176 A22 22 0 1 0 722 212 A18 18 0 1 1 712 176 Z" fill="#fde68a" />
    <circle cx="400" cy="244" r="210" fill="url(#islam-glow)" />
    <g className="motion-safe:animate-twinkle" style={{ animationDuration: '6s' }} stroke="#fff3c4" strokeWidth="5" strokeLinecap="round" opacity=".7">{Array.from({ length: 24 }, (_, i) => <path key={i} d={`M400 ${i % 2 ? 122 : 108} V${i % 2 ? 104 : 74}`} transform={`rotate(${i * 15} 400 244)`} />)}</g>

    {/* Hills, with a masjid far away on each side */}
    <path d="M-746 300 Q-600 262 -430 290 T-90 286 T260 296 T620 284 T900 292 T1114 278 V400 H-746 Z" fill="#7a3f63" />
    {[-330, 900].map((x) => <g key={x} transform={`translate(${x} 292)`} fill="#54284f"><path d="M-40 6 V-24 H40 V6 Z M-28 -24 C-30 -50 -8 -52 0 -68 C8 -52 30 -50 28 -24 Z M-60 6 V-56 H-50 V6 Z M-62 -56 L-55 -74 L-48 -56 Z M50 6 V-56 H60 V6 Z M48 -56 L55 -74 L62 -56 Z" /><path d="M-6 6 V-8 Q-6 -14 0 -18 Q6 -14 6 -8 V6 Z" fill="#fde68a" /></g>)}

    {/* The strong wall around the garden */}
    <path d="M-746 312 H1114 V404 H-746 Z" fill="url(#islam-wall)" />
    {Array.from({ length: 47 }, (_, i) => -742 + i * 40).map((x) => <path key={x} d={`M${x} 312 V300 Q${x} 292 ${x + 13} 287 Q${x + 26} 292 ${x + 26} 300 V312 Z`} fill="#eac588" stroke={DARK_GOLD} strokeWidth="1.2" />)}
    <path d="M-746 309 H1114 V317 H-746 Z" fill={DARK_GOLD} /><path d="M-746 317 H1114 V319.5 H-746 Z" fill="#fff1cf" />
    <g stroke="#9c6a37" strokeOpacity=".5" strokeWidth="1.6"><path d="M-746 340 H1114 M-746 361 H1114 M-746 382 H1114" />{Array.from({ length: 36 }, (_, i) => -730 + i * 52).map((x) => <path key={x} d={`M${x} 319 V340 M${x + 26} 340 V361 M${x} 361 V382 M${x + 26} 382 V404`} />)}</g>
    {[-272, -160, -48, 64, 176, 624, 736, 848, 960, 1072].map((x) => <g key={x} transform={`translate(${x - 30} 322) scale(.5)`}><path d={SHIELD} fill={GOLD} stroke="#8a5a17" strokeWidth="4" /><path d={SHIELD} transform="translate(9 9.5) scale(.85)" fill="#0f6a54" /><path d="M60 14.5 C46 22 31 25.5 18.5 25.7 V58 C18.5 85 37 104 60 115 Z" fill="#1f9270" /><g fill="none" stroke="#fde68a" strokeWidth="5" strokeLinejoin="round"><path d="M44 44 H76 V76 H44 Z" /><path d="M44 44 H76 V76 H44 Z" transform="rotate(45 60 60)" /></g></g>)}

    {/* The golden arch, and the tree inside it */}
    <path d="M262 408 V286 C262 212 372 196 400 128 C428 196 538 212 538 286 V408 Z" fill={GOLD} /><path d="M262 408 V286 C262 212 372 196 400 128 C428 196 538 212 538 286 V408" fill="none" stroke="#8a5a17" strokeWidth="2.5" />
    <path d="M276 408 V288 C276 222 378 208 400 152 C422 208 524 222 524 288 V408 Z" fill="#fff0bf" /><circle cx="400" cy="250" r="118" fill="#fffbe6" opacity=".8" />
    <path d="M276 380 Q400 344 524 380 V408 H276 Z" fill="#7cc98b" /><path d="M276 392 Q400 364 524 392 V408 H276 Z" fill="#4fa868" />
    <path d="M382 378 Q392 330 380 282 H420 Q408 330 418 378 Q424 388 442 392 H358 Q376 388 382 378 Z" fill="url(#islam-trunk)" /><path d="M388 312 Q358 298 344 268 M412 308 Q442 294 456 266" stroke="#6f4120" strokeWidth="11" fill="none" strokeLinecap="round" />
    <g fill="#17704a">{LEAVES.map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} />)}</g><g fill="#2f9e5e">{LIGHT_LEAVES.map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} />)}</g>
    {FRUIT.map(([x, y], i) => <g key={x}><circle cx={x} cy={y} r="12" fill="#fde68a" opacity=".4" className="motion-safe:animate-twinkle" style={{ animationDelay: `${(i % 5) * -0.8}s`, animationDuration: '4s' }} /><circle cx={x} cy={y} r="6.5" fill="#fbbf24" stroke="#d97706" strokeWidth="1.6" /></g>)}

    {/* The garden in front, and the roots that hold the tree */}
    <path d="M-746 404 Q-500 392 -240 402 T260 402 H540 T1114 400 V443 H-746 Z" fill="#2a7a4b" /><path d="M-746 418 Q-440 406 -140 416 T400 414 T1114 414 V443 H-746 Z" fill="#17614b" />
    <g fill="none" stroke="#fcd34d" strokeLinecap="round"><path d="M386 392 Q370 412 326 414 Q290 416 268 434 M414 392 Q430 412 474 414 Q510 416 532 434 M400 392 V438" strokeWidth="7" /><path d="M378 402 Q352 424 348 440 M422 402 Q448 424 452 440 M320 414 Q286 408 250 416 M480 414 Q514 408 550 416" strokeWidth="4" /></g>
    {[[-690, 404, 78], [-650, 408, 56], [-420, 404, 70], [-216, 406, 84], [-104, 408, 62], [8, 404, 78], [120, 408, 62], [680, 406, 78], [792, 408, 62], [904, 404, 82], [1016, 408, 64]].map(([x, y, h]) => <Cypress key={x} x={x} y={y} h={h} fill="#0b4a39" />)}
    {[[-560, 424], [-480, 430], [-330, 426], [-160, 430], [-40, 424], [70, 430], [190, 424], [610, 428], [720, 424], [850, 430], [960, 424], [1070, 430]].map(([x, y], i) => <g key={x}><circle cx={x} cy={y} r="5" fill={i % 2 ? '#fda4af' : '#fde68a'} /><circle cx={x + 12} cy={y + 5} r="4" fill={i % 2 ? '#fde68a' : '#fbcfe8'} /><circle cx={x - 10} cy={y + 6} r="3.5" fill="#fff" /></g>)}
  </svg>
);

/** One golden shield with a number or a sign. It is dark until it is won. */
export const GoldShield = ({ won, now, children }: { won: boolean; now?: boolean; children?: ReactNode }) => (
  <span className="relative block">
    <svg aria-hidden viewBox="0 0 120 130" className={`block w-full transition ${now ? 'drop-shadow-[0_0_10px_rgba(252,211,77,.95)]' : ''}`}>
      <path d={SHIELD} fill={won || now ? GOLD : '#64608c'} stroke={won || now ? '#8a5a17' : '#3b3766'} strokeWidth="2.5" />
      <g transform="translate(9 9.5) scale(.85)"><path d={SHIELD} fill={won ? '#fde68a' : '#241f52'} />{won && <path d="M60 5 C44 15 26 19 10 19 V58 C10 90 32 112 60 124 Z" fill="#fff3c4" />}</g>
      {won && <path d="M22 40 Q30 60 26 78" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".9" className="motion-safe:animate-twinkle" />}
    </svg>
    <span className={`absolute inset-0 grid place-items-center pb-[8%] text-xl font-extrabold leading-none sm:text-2xl ${won ? 'text-emerald-900' : 'text-white'}`}>{children}</span>
  </span>
);
