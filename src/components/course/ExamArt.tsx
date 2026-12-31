import { useEffect, useState } from 'react';

// A masjid by the water at night. Every part of the examination lights one window, and the two rak‘ahs open the door.
// Plain SVG shapes, no people or animals.

const WINDOWS = [162, 224, 286, 514, 576, 638]; // where the middle of each window is

const STARS: [number, number, number][] = [
  [84, 60, 1.6], [150, 112, 1.2], [196, 44, 1.8], [252, 96, 1.3], [302, 30, 1.5], [340, 84, 1.1], [476, 40, 1.6], [520, 100, 1.2], [556, 26, 1.5], [662, 56, 1.3], [716, 108, 1.6], [748, 40, 1.4], [40, 130, 1.5], [20, 40, 1.3],
  [-60, 84, 1.6], [-130, 30, 1.4], [-180, 120, 1.5], [-260, 60, 1.6], [-340, 110, 1.3], [-420, 40, 1.6], [860, 80, 1.6], [930, 34, 1.4], [980, 118, 1.5], [1060, 58, 1.6], [1140, 104, 1.3], [1220, 40, 1.6],
  [120, -40, 1.5], [260, -70, 1.3], [400, -30, 1.6], [560, -60, 1.4], [680, -20, 1.5], [-40, -30, 1.4], [860, -50, 1.5],
];

const arch = (x: number, half: number, top: number, bottom: number) => `M${x - half} ${bottom} V${top + half * 1.8} C${x - half} ${top + half} ${x - half * 0.35} ${top + half * 0.7} ${x} ${top} C${x + half * 0.35} ${top + half * 0.7} ${x + half} ${top + half} ${x + half} ${top + half * 1.8} V${bottom} Z`;

const Tree = ({ x, h }: { x: number; h: number }) => <path d={`M${x} ${362 - h} Q${x + h * 0.17} ${362 - h * 0.42} ${x + h * 0.1} 362 H${x - h * 0.1} Q${x - h * 0.17} ${362 - h * 0.42} ${x} ${362 - h} Z`} fill="#04231c" />;

const Minaret = ({ x }: { x: number }) => (
  <g>
    <rect x={x - 10} y="112" width="20" height="246" fill="url(#exam-wall)" />
    <rect x={x - 15} y="164" width="30" height="8" rx="2" fill="#d99a2b" /><rect x={x - 13} y="250" width="26" height="6" rx="2" fill="#d99a2b" />
    <path d={arch(x, 4.5, 130, 156)} fill="#fde68a" />
    <path d={`M${x - 12} 112 C${x - 10} 92 ${x - 2} 88 ${x} 68 C${x + 2} 88 ${x + 10} 92 ${x + 12} 112 Z`} fill="#d99a2b" />
    <circle cx={x} cy="65" r="3.6" fill="#fde68a" />
  </g>
);

/** ‘lit’: how many windows have their light on. ‘justLit’: the last of them goes on while you are looking. */
export const ExamMasjid = ({ lit, open = false, justLit = false }: { lit: number; open?: boolean; justLit?: boolean }) => {
  const [shown, setShown] = useState(justLit ? lit - 1 : lit);
  useEffect(() => {
    const t = window.setTimeout(() => setShown(lit), justLit ? 500 : 0);
    return () => window.clearTimeout(t);
  }, [lit, justLit]);
  const light = (on: boolean) => ({ opacity: on ? 1 : 0, transition: 'opacity 1.4s ease' });
  return (
    <svg aria-hidden viewBox="70 6 660 432" preserveAspectRatio="xMidYMax meet" className="absolute inset-0 h-full w-full overflow-visible">
      <defs>
        <linearGradient id="exam-sky" gradientUnits="userSpaceOnUse" x1="0" y1="-40" x2="0" y2="366"><stop offset="0" stopColor="#03161c" /><stop offset=".45" stopColor="#06343a" /><stop offset=".78" stopColor="#0f5f54" /><stop offset="1" stopColor="#3b8a69" /></linearGradient>
        <linearGradient id="exam-water" gradientUnits="userSpaceOnUse" x1="0" y1="372" x2="0" y2="440"><stop offset="0" stopColor="#0c4a44" /><stop offset="1" stopColor="#021a19" /></linearGradient>
        <linearGradient id="exam-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#11705a" /><stop offset="1" stopColor="#063c30" /></linearGradient>
        <linearGradient id="exam-dome" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#0d6450" /><stop offset=".4" stopColor="#23a07d" /><stop offset="1" stopColor="#084436" /></linearGradient>
        <linearGradient id="exam-door" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#083b2f" /><stop offset=".5" stopColor="#14654f" /><stop offset="1" stopColor="#083b2f" /></linearGradient>
        <linearGradient id="exam-pane" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffbeb" /><stop offset=".55" stopColor="#fde68a" /><stop offset="1" stopColor="#fbbf24" /></linearGradient>
        <linearGradient id="exam-streak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fde68a" stopOpacity=".85" /><stop offset="1" stopColor="#fbbf24" stopOpacity="0" /></linearGradient>
        <radialGradient id="exam-glow"><stop offset="0" stopColor="#fde68a" stopOpacity=".7" /><stop offset=".5" stopColor="#fbbf24" stopOpacity=".25" /><stop offset="1" stopColor="#fbbf24" stopOpacity="0" /></radialGradient>
        <radialGradient id="exam-moon"><stop offset="0" stopColor="#fef3c7" stopOpacity=".45" /><stop offset="1" stopColor="#fef3c7" stopOpacity="0" /></radialGradient>
      </defs>

      <rect x="-1200" y="-700" width="3200" height="1080" fill="url(#exam-sky)" />
      {STARS.map(([x, y, r], i) => <circle key={`${x}|${y}`} cx={x} cy={y} r={r} fill="#fff7d6" className="motion-safe:animate-twinkle" style={{ animationDelay: `${(i % 6) * 0.5}s` }} />)}
      <circle cx="618" cy="84" r="58" fill="url(#exam-moon)" />
      <path d="M632 58 A28 28 0 1 0 646 102 A23 23 0 1 1 632 58 Z" fill="#fde68a" />
      <ellipse cx="400" cy="300" rx="430" ry="200" fill="url(#exam-glow)" style={{ opacity: 0.12 + shown * 0.13 + (open ? 0.1 : 0), transition: 'opacity 1.4s ease' }} />

      <path d="M-1200 330 Q-900 270 -640 322 T-200 318 Q-60 282 90 328 T420 330 T740 322 Q900 280 1080 324 T1500 318 T2000 330 V380 H-1200 Z" fill="#0a4b40" opacity=".8" />
      {[-330, -300, -210, -90, -58, 10, 40, 764, 792, 868, 900, 1010, 1120, 1150].map((x, i) => <Tree key={x} x={x} h={[86, 60, 92, 74, 52, 96, 66, 68, 98, 56, 78, 92, 60, 84][i]} />)}

      <Minaret x={98} /><Minaret x={702} />
      <g>
        <path d="M196 238 C190 204 220 198 224 172 C228 198 258 204 252 238 Z M548 238 C542 204 572 198 576 172 C580 198 610 204 604 238 Z" fill="url(#exam-dome)" />
        <path d="M224 172 V160 M576 172 V160" stroke="#e7b84f" strokeWidth="3" /><circle cx="224" cy="157" r="3.4" fill="#fde68a" /><circle cx="576" cy="157" r="3.4" fill="#fde68a" />
        <rect x="126" y="240" width="548" height="118" fill="url(#exam-wall)" />
        <path d={`M126 240 ${Array.from({ length: 27 }, (_, i) => `l5 -9 h10 l5 9 ${i < 26 ? 'h.3' : ''}`).join(' ')} V244 H126 Z`} fill="#11705a" />
        <rect x="126" y="240" width="548" height="6" fill="#e7b84f" />

        <rect x="342" y="174" width="116" height="26" fill="#0d5a48" /><rect x="338" y="172" width="124" height="5" rx="2" fill="#e7b84f" />
        <path d="M338 172 C324 112 388 110 400 60 C412 110 476 112 462 172 Z" fill="url(#exam-dome)" />
        <path d="M400 60 V42" stroke="#e7b84f" strokeWidth="3.6" />
        <path d="M404 24 A10 10 0 1 0 404 42 A8 8 0 1 1 404 24 Z" fill="#fde68a" />
        <rect x="322" y="198" width="156" height="160" fill="url(#exam-wall)" /><rect x="322" y="198" width="156" height="160" fill="none" stroke="#e7b84f" strokeWidth="4" />
        <path d={arch(400, 50, 204, 358)} fill="#073b2f" stroke="#e7b84f" strokeWidth="2.4" />
        <path d={arch(400, 37, 226, 358)} fill="url(#exam-pane)" />
        <path d={arch(400, 37, 226, 358)} fill="url(#exam-door)" style={light(!open)} />
        <g style={light(!open)} fill="none" stroke="#e7b84f" strokeWidth="2.2">
          <path d="M400 232 V358" strokeWidth="2.6" /><path d="M370 306 H394 V350 H370 Z M430 306 H406 V350 H430 Z M372 296 V288 C374 274 386 268 394 256 V296 Z M428 296 V288 C426 274 414 268 406 256 V296 Z" />
        </g>
        <g style={light(open)}>
          <circle cx="400" cy="300" r="110" fill="url(#exam-glow)" />
          <path d="M363 293 L376 300 V354 L363 358 Z M437 293 L424 300 V354 L437 358 Z" fill="#0b4a39" stroke="#e7b84f" strokeWidth="1.6" />
        </g>
      </g>
      <path d="M118 356 H682 L692 366 H108 Z" fill="#e7b84f" />

      {WINDOWS.map((x, i) => (
        <g key={x}>
          <path d={arch(x, 21, 252, 344)} fill="#d99a2b" />
          <path d={arch(x, 16.5, 262, 340)} fill="#052a22" />
          <g style={light(i < shown)}>
            <circle cx={x} cy="304" r="58" fill="url(#exam-glow)" />
            <path d={arch(x, 16.5, 262, 340)} fill="url(#exam-pane)" />
          </g>
          <path d={`M${x} 264 V340 M${x - 16} 298 H${x + 16} M${x - 16} 319 H${x + 16}`} stroke={i < shown ? '#b7791f' : '#0f5a48'} strokeWidth="2" style={{ transition: 'stroke 1.4s ease' }} />
        </g>
      ))}

      <rect x="-1200" y="364" width="3200" height="12" fill="#04231c" />
      <rect x="-1200" y="374" width="3200" height="200" fill="url(#exam-water)" />
      {WINDOWS.map((x, i) => <rect key={x} x={x - 13} y="376" width="26" height="62" fill="url(#exam-streak)" style={light(i < shown)} />)}
      <path d="M368 376 H432 L452 440 H348 Z" fill="url(#exam-streak)" style={light(open)} />
      <g stroke="#0f6a5e" strokeWidth="2" strokeLinecap="round" opacity=".8"><path d="M60 392 H150 M196 402 H300 M330 390 H380 M440 400 H560 M600 390 H690 M110 418 H240 M300 424 H470 M520 416 H650 M-160 398 H-40 M-300 414 H-190 M840 400 H960 M1000 416 H1130 M760 424 H880" /></g>
    </svg>
  );
};

/** The six windows and the door, small, for the top of a page. */
export const ExamWindows = ({ done, now }: { done: boolean[]; now?: number }) => (
  <span aria-hidden className="flex items-end justify-center gap-2.5">
    {done.map((on, i) => (
      <svg key={i} viewBox="0 0 28 44" className={`h-9 w-6 overflow-visible transition ${i === now ? 'scale-125' : ''}`}>
        {on && <circle cx="14" cy="26" r="20" fill="#fbbf24" opacity=".28" />}
        <path d={arch(14, 11, 4, 42)} fill={on ? '#fde68a' : '#052a22'} stroke={i === now ? '#fffbeb' : '#d99a2b'} strokeWidth={i === now ? 3 : 2} />
        <path d="M14 8 V42 M4 28 H24" stroke={on ? '#b7791f' : '#1b7a62'} strokeWidth="1.6" />
      </svg>
    ))}
  </span>
);

const LABEL = { textAnchor: 'middle', fontSize: 17, fontWeight: 800, fill: '#5b3410', fontFamily: 'Nunito, sans-serif' } as const;

/** Where the phone stands, seen from above, and what it should see. */
export const PhonePlace = () => (
  <div className="grid gap-4 sm:grid-cols-2">
    <figure className="space-y-2 text-center">
      <svg role="img" aria-label="Seen from above: the phone stands on a chair beside the prayer mat, three big steps away, and looks at the whole mat. The front of the mat points to the Qiblah." viewBox="0 0 400 250" className="h-auto w-full rounded-2xl">
        <defs><linearGradient id="room-view" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#10b981" stopOpacity=".6" /><stop offset="1" stopColor="#10b981" stopOpacity=".14" /></linearGradient></defs>
        <rect width="400" height="250" fill="#efd9a4" /><path d="M0 50 H400 M0 100 H400 M0 150 H400 M0 200 H400" stroke="#e2c584" strokeWidth="2" />
        <path d="M190 206 L62 14 H318 Z" fill="url(#room-view)" />
        <rect x="92" y="38" width="196" height="78" rx="4" fill="#0f6a54" stroke="#e7b84f" strokeWidth="5" />
        <path d="M272 51 H152 C138 51 136 68 114 77 C136 86 138 103 152 103 H272 Z" fill="none" stroke="#fde68a" strokeWidth="3" strokeLinejoin="round" /><circle cx="168" cy="77" r="7" fill="#fde68a" />
        <path d="M74 77 H38 M50 67 L38 77 L50 87" fill="none" stroke="#7c4a12" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /><text x="48" y="58" {...LABEL}>Qiblah</text>
        <rect x="150" y="200" width="80" height="40" rx="8" fill="#8a5a24" /><rect x="162" y="204" width="56" height="13" rx="5" fill="#0f172a" /><circle cx="190" cy="206" r="3" fill="#6ee7b7" />
        <path d="M306 126 V200 M298 137 L306 124 L314 137 M298 189 L306 202 L314 189" fill="none" stroke="#7c4a12" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <text x="356" y="160" {...LABEL}>3 big</text><text x="356" y="180" {...LABEL}>steps</text>
      </svg>
      <figcaption className="text-sm font-semibold text-slate-700">From above: the phone stands beside your mat.</figcaption>
    </figure>
    <figure className="space-y-2 text-center">
      <svg role="img" aria-label="The screen of the phone, lying on its side: the whole mat is in the picture, with room above it for someone who stands." viewBox="0 0 400 250" className="h-auto w-full rounded-2xl">
        <defs><linearGradient id="room-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffbeb" /><stop offset="1" stopColor="#fbe7b6" /></linearGradient></defs>
        <rect width="400" height="250" fill="#d6ebe2" />
        <rect x="22" y="26" width="356" height="198" rx="28" fill="#0f172a" />
        <rect x="46" y="38" width="294" height="174" rx="8" fill="url(#room-wall)" /><path d="M46 172 H340 V204 Q340 212 332 212 H54 Q46 212 46 204 Z" fill="#dcb671" />
        <path d={arch(98, 22, 60, 134)} fill="#bfe6da" stroke="#d99a2b" strokeWidth="4" /><path d="M98 68 V134 M76 106 H120" stroke="#d99a2b" strokeWidth="2.4" />
        <path d="M82 200 L96 184 H298 L312 200 Z" fill="#0f6a54" stroke="#e7b84f" strokeWidth="3" strokeLinejoin="round" /><path d="M110 192 L123 187 L136 192 L123 197 Z" fill="#fde68a" />
        <path d="M212 174 V68" stroke="#047857" strokeWidth="5" strokeDasharray="2 11" strokeLinecap="round" /><path d="M200 80 L212 66 L224 80" fill="none" stroke="#047857" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="359" cy="125" r="9" fill="#f43f5e" stroke="#fff" strokeWidth="2.6" />
      </svg>
      <figcaption className="text-sm font-semibold text-slate-700">On the screen: the whole mat, and room to stand.</figcaption>
    </figure>
  </div>
);
