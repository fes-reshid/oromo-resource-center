import type { ReactNode } from 'react';

// The painting at the top of the Wudu Course, and the eight arches of “Light the eight lamps”.

const GOLD = '#e7b84f';
const STARS = [[-690, 60, 3], [-560, 130, 2.4], [-430, 52, 3], [-300, 150, 2.6], [-190, 70, 3], [-80, 172, 2.6], [30, 60, 3], [128, 150, 2.4], [230, 66, 3], [330, 168, 2.4], [470, 60, 3], [560, 120, 2.4], [700, 76, 3], [790, 170, 2.6], [880, 66, 3], [990, 150, 2.4], [1070, 80, 3]];

const Lamp = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r="21" cy="18" fill="#fde68a" opacity=".3" className="motion-safe:animate-twinkle" style={{ animationDuration: '4s', animationDelay: `${(Math.abs(x) % 5) * -0.7}s` }} />
    <path d="M0 -14 V6" stroke={GOLD} strokeWidth="1.6" /><path d="M-7 8 Q0 -2 7 8 Z" fill="#d99a2b" /><path d="M-8 8 H8 L9.5 15 L6 27 H-6 L-9.5 15 Z" fill="#fff4cf" stroke="#d99a2b" strokeWidth="1.8" strokeLinejoin="round" /><path d="M0 11 Q4 18 0 23 Q-4 18 0 11 Z" fill="#f59e0b" />
  </g>
);

const Tree = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 0)`}>
    <path d="M-3 392 V356 H3 V392 Z" fill="#5b3717" /><circle cy="338" r="26" fill="#0b4a39" /><circle cx="-8" cy="330" r="16" fill="#146b50" />
    {[[-13, 344], [2, 326], [13, 342], [-3, 352]].map(([cx, cy]) => <circle key={cx} cx={cx} cy={cy} r="4.5" fill="#fb923c" />)}
    <path d="M-17 384 H17 L13 408 H-13 Z" fill="#0e7490" /><path d="M-20 380 H20 V387 H-20 Z" fill="#155e75" /><path d="M-10 399 l5 -5 l5 5 l5 -5 l5 5" stroke="#fde68a" strokeWidth="2" fill="none" />
  </g>
);

const FALL = 'motion-safe:animate-pour';

/** A courtyard before sunrise, with water playing in its fountain. The words stand on the left. */
export const WuduHero = () => (
  <svg aria-hidden viewBox="-746 0 1860 443" preserveAspectRatio="xMidYMax slice" className="absolute bottom-0 right-[-12.6rem] h-full w-auto max-w-none sm:inset-0 sm:w-full">
    <defs>
      <linearGradient id="wudu-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#04222f" /><stop offset=".34" stopColor="#0a4f63" /><stop offset=".52" stopColor="#2f93a3" /><stop offset=".64" stopColor="#f2b869" /><stop offset=".72" stopColor="#ffe4a8" /></linearGradient>
      <radialGradient id="wudu-glow"><stop offset="0" stopColor="#fff1c2" stopOpacity=".9" /><stop offset=".55" stopColor="#fcd34d" stopOpacity=".32" /><stop offset="1" stopColor="#fcd34d" stopOpacity="0" /></radialGradient>
      <linearGradient id="wudu-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6dfa8" /><stop offset="1" stopColor="#d3a65c" /></linearGradient>
      <linearGradient id="wudu-dome" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#0f6a70" /><stop offset=".45" stopColor="#1b8f93" /><stop offset="1" stopColor="#0a464d" /></linearGradient>
      <linearGradient id="wudu-stone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#b98a45" /><stop offset=".4" stopColor="#f6dfa8" /><stop offset="1" stopColor="#a87734" /></linearGradient>
    </defs>
    <rect x="-746" width="1860" height="443" fill="url(#wudu-sky)" />
    <circle cx="400" cy="262" r="230" fill="url(#wudu-glow)" />
    {STARS.map(([x, y, r], i) => <circle key={x} cx={x} cy={y} r={r} fill="#fff7d6" className="motion-safe:animate-twinkle" style={{ animationDelay: `${(i % 6) * 0.5}s` }} />)}
    <path d="M698 160 A24 24 0 1 0 709 199 A19.5 19.5 0 1 1 698 160 Z" fill="#fde68a" />

    {/* A great dome behind the wall, with two minarets */}
    {[[244, 0.82], [556, 0.82], [-420, 0.7], [940, 0.7]].map(([x, k]) => (
      <g key={x} transform={`translate(${x} 270) scale(${k})`}><path d="M-9 20 V-92 H9 V20 Z" fill="#0a464d" /><path d="M-15 -52 H15 V-46 H-15 Z M-13 -96 H13 V-89 H-13 Z" fill={GOLD} /><path d="M-10 -96 Q-10 -112 0 -128 Q10 -112 10 -96 Z" fill="url(#wudu-dome)" /><path d="M0 -128 V-138" stroke={GOLD} strokeWidth="2.5" /></g>
    ))}
    <g transform="translate(400 262) scale(.72) translate(-400 -262)"><path d="M296 270 V244 H504 V270 Z" fill="#0a464d" /><path d="M296 241 H504 V247 H296 Z" fill={GOLD} /><path d="M316 241 C304 178 380 168 400 126 C420 168 496 178 484 241 Z" fill="url(#wudu-dome)" /><path d="M400 126 V108" stroke={GOLD} strokeWidth="3" /><path d="M403 90 A8.5 8.5 0 1 0 403 105 A7 7 0 1 1 403 90 Z" fill="#fde68a" /></g>

    {/* The wall and its arches */}
    <path d="M-746 262 H1114 V392 H-746 Z" fill="url(#wudu-wall)" /><path d="M-746 256 H1114 V266 H-746 Z" fill="#b7791f" /><path d="M-746 266 H1114 V269 H-746 Z" fill="#fff1cf" />
    {Array.from({ length: 19 }, (_, i) => -740 + i * 100).map((x) => (
      <g key={x}>
        <path d={`M${x + 8} 392 V326 Q${x + 8} 296 ${x + 50} 276 Q${x + 92} 296 ${x + 92} 326 V392 Z`} fill="#0b5563" /><path d={`M${x + 15} 392 V328 Q${x + 15} 302 ${x + 50} 285 Q${x + 85} 302 ${x + 85} 328 V392 Z`} fill="#0f3f4a" /><path d={`M${x + 15} 392 V358 H${x + 85} V392 Z`} fill="#fcd34d" opacity=".16" />
        <path d={`M${x - 4} 392 V322 H${x + 4} V392 Z`} fill="#fff1cf" /><path d={`M${x - 8} 316 H${x + 8} V324 H${x - 8} Z`} fill={GOLD} />
        <Lamp x={x + 50} y={302} />
      </g>
    ))}

    {/* The floor, wet and shining */}
    <path d="M-746 392 H1114 V443 H-746 Z" fill="#1f7f8c" /><path d="M-746 392 H1114 V396 H-746 Z" fill="#fff1cf" opacity=".8" /><path d="M-746 408 H1114 M-746 426 H1114" stroke="#8fdbe0" strokeOpacity=".4" strokeWidth="1.5" />
    {[-690, -480, -290, -90, 110, 700, 900, 1060].map((x) => <path key={x} d={`M${x} 402 H${x + 60} M${x + 12} 415 H${x + 46}`} stroke="#fde68a" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" />)}
    {[170, 630, -30, 830, -240, -640, 1040].map((x) => <Tree key={x} x={x} />)}

    {/* The fountain */}
    <ellipse cx="400" cy="424" rx="182" ry="15" fill="#0b4a56" opacity=".55" />
    <path d="M236 400 Q240 432 292 436 H508 Q560 432 564 400 Z" fill="url(#wudu-stone)" /><ellipse cx="400" cy="400" rx="166" ry="18" fill="#c79a55" /><ellipse cx="400" cy="400" rx="155" ry="14" fill="#22b3cf" />
    <g fill="none" stroke="#e0f7ff" strokeWidth="2.5">{[[330, 0], [470, 1.4], [400, 2.6]].map(([x, d]) => <ellipse key={x} cx={x} cy="401" rx="46" ry="6" className="motion-safe:animate-ripple" style={{ transformOrigin: `${x}px 401px`, animationDelay: `-${d}s` }} />)}</g>
    <path d="M384 400 L390 344 H410 L416 400 Z" fill="url(#wudu-stone)" /><path d="M378 398 H422 V404 H378 Z" fill="#a87734" />
    <path d="M322 332 Q330 356 382 360 H418 Q470 356 478 332 Z" fill="url(#wudu-stone)" /><ellipse cx="400" cy="332" rx="79" ry="10" fill="#c79a55" /><ellipse cx="400" cy="332" rx="71" ry="7.5" fill="#3cc8e0" />
    <path d="M393 332 L396 300 H404 L407 332 Z" fill="url(#wudu-stone)" /><circle cx="400" cy="295" r="8" fill={GOLD} />
    <g fill="none" strokeLinecap="round">
      <g stroke="#d6f5ff" strokeWidth="4"><path d="M400 288 Q372 258 356 330 M400 288 Q428 258 444 330 M400 288 Q386 262 376 330 M400 288 Q414 262 424 330" /><path d="M326 336 Q300 328 290 398 M474 336 Q500 328 510 398 M344 343 Q324 340 318 402 M456 343 Q476 340 482 402" /></g>
      <g stroke="#fff" strokeWidth="2" strokeDasharray="9 12" className={FALL}><path className={FALL} d="M400 288 Q372 258 356 330" /><path className={FALL} d="M400 288 Q428 258 444 330" /><path className={FALL} d="M326 336 Q300 328 290 398" /><path className={FALL} d="M474 336 Q500 328 510 398" /></g>
    </g>
    <g fill="#e0f7ff">{[[290, 396], [318, 400], [482, 400], [510, 396]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="12" ry="3.5" />)}</g>
  </svg>
);

/** One arch with its lamp. It is dark until its part is said. */
export const LampArch = ({ lit, now, children }: { lit: boolean; now?: boolean; children?: ReactNode }) => (
  <span className="relative block">
    <svg aria-hidden viewBox="0 0 120 160" className={`block w-full transition ${now ? 'drop-shadow-[0_0_10px_rgba(252,211,77,.9)]' : ''}`}>
      <path d="M8 158 V66 Q8 34 60 6 Q112 34 112 66 V158 Z" fill={lit || now ? GOLD : '#5b7f86'} />
      <path d="M17 158 V69 Q17 43 60 18 Q103 43 103 69 V158 Z" fill={lit ? '#fff3c4' : '#0b2f3a'} />
      {lit && <><path d="M17 158 V69 Q17 43 60 18 Q103 43 103 69 V158 Z" fill="#fde68a" opacity=".55" className="motion-safe:animate-twinkle" style={{ animationDuration: '4s' }} /><circle cx="60" cy="76" r="33" fill="#fff" opacity=".8" /><g stroke="#f59e0b" strokeWidth="3" strokeLinecap="round">{Array.from({ length: 12 }, (_, i) => <path key={i} d="M60 38 V44" transform={`rotate(${i * 30} 60 76)`} />)}</g></>}
      <path d="M60 18 V52" stroke={lit ? '#b7791f' : '#5b7f86'} strokeWidth="2.5" /><path d="M46 58 Q60 40 74 58 Z" fill={lit ? '#d99a2b' : '#5b7f86'} />
      <path d="M45 58 H75 L78 72 L71 96 H49 L42 72 Z" fill={lit ? '#fff8dd' : '#14414d'} stroke={lit ? '#d99a2b' : '#5b7f86'} strokeWidth="3" strokeLinejoin="round" />
      {lit && <path d="M60 63 Q69 78 60 89 Q51 78 60 63 Z" fill="#f59e0b" />}
      <path d="M51 96 H69 L65 104 H55 Z" fill={lit ? '#b7791f' : '#5b7f86'} />
    </svg>
    <span className={`absolute inset-x-0 bottom-[7%] text-center text-lg font-extrabold leading-none ${lit ? 'text-amber-900' : 'text-white'}`}>{children}</span>
  </span>
);
