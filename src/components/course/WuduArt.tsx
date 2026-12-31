import type { ReactNode } from 'react';

// Drawings for the Wudu Course: hands, feet, water and things. Plain SVG shapes, with no faces and no people.

const SKIN = '#b9784a';
const SHADE = '#9a5f37';
const NAIL = '#e7b98f';
const WATER = '#38bdf8';
const DEEP = '#0284c7';
const GOLD = '#e7b84f';
const EMERALD = '#0f6a54';

export const Drop = ({ x, y, k = 1, fill = WATER, delay }: { x: number; y: number; k?: number; fill?: string; delay?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M0 -9 Q8 2 6 6 A6.6 6.6 0 0 1 -6 6 Q-8 2 0 -9 Z" fill={fill} className={delay === undefined ? '' : 'motion-safe:animate-drip'} style={delay === undefined ? undefined : { animationDelay: `${delay}s` }} />
  </g>
);

/** A hand with its fingers up. The palm is about 66 wide; the wrist ends at y = 132. */
export const Hand = ({ fill = SKIN, back }: { fill?: string; back?: boolean }) => (
  <g>
    <g transform="rotate(-38 6 88)"><rect x="-8" y="40" width="17" height="56" rx="8.5" fill={fill} />{back && <rect x="-4.5" y="43" width="10" height="11" rx="4.5" fill={NAIL} />}</g>
    {[[0, 16], [17, 6], [34, 12], [51, 26]].map(([x, y]) => (
      <g key={x}><rect x={x} y={y} width="14.5" height="66" rx="7.25" fill={fill} />{back && <rect x={x + 2.7} y={y + 3} width="9" height="10.5" rx="4.2" fill={NAIL} />}</g>
    ))}
    <rect x="0" y="54" width="65.5" height="56" rx="18" fill={fill} />
    <path d="M12 96 H54 V136 H12 Z" fill={fill} />
    {back
      ? <path d="M7 33 q3.5 2.5 7 0 M24 24 q3.5 2.5 7 0 M41 30 q3.5 2.5 7 0 M58 42 q3 2 6 0" stroke={SHADE} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      : <path d="M10 74 Q30 64 56 72 M14 100 Q16 76 34 72" stroke={SHADE} strokeWidth="1.8" fill="none" strokeLinecap="round" />}
  </g>
);

/** A foot from the side, with its heel on the left and its toes on the right. */
const Foot = () => (
  <g>
    <path d="M52 0 V62 Q50 78 42 90 Q34 106 46 116 Q52 121 66 120 H172 Q192 120 192 106 Q191 92 168 88 Q128 80 112 60 Q104 48 104 34 V0 Z" fill={SKIN} />
    <circle cx="80" cy="66" r="9.5" fill={SHADE} opacity=".38" />
    <path d="M186 95 q-9 -3 -14 4 M176 91 q-8 -1 -12 6 M165 88 q-7 0 -10 6" stroke={SHADE} strokeWidth="2" fill="none" strokeLinecap="round" />
    <rect x="181" y="97" width="8" height="7" rx="3" fill={NAIL} />
  </g>
);

/** An arm lying down: fingers on the left, the elbow at the bottom right, and a rolled-up sleeve above it. */
const Arm = () => (
  <g>
    <path d="M58 7 L146 3 Q160 2 161 -10 L164 -52 H205 L203 18 Q201 46 174 46 L58 37 Z" fill={SKIN} />
    <rect x="30" y="0" width="42" height="43" rx="13" fill={SKIN} />
    {[[0, 0], [-7, 11], [-4, 22], [6, 33]].map(([x, y]) => <rect key={y} x={x} y={y} width={52 - x} height={y === 33 ? 10 : 10.4} rx="5" fill={SKIN} />)}
    <path d="M10 10.7 H40 M4 21.7 H40 M12 32.7 H42" stroke={SHADE} strokeWidth="1.5" strokeLinecap="round" />
    <path d="M70 9 Q58 -2 40 -12 Q29 -17 26 -9 Q24 -3 34 2 L48 12 Z" fill={SKIN} /><path d="M46 4 Q54 8 60 10" stroke={SHADE} strokeWidth="1.5" fill="none" strokeLinecap="round" />
    <path d="M188 38 Q196 32 197 20" stroke={SHADE} strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d="M157 -62 H212 L209 -34 Q184 -27 159 -34 Z" fill={EMERALD} /><path d="M159 -35 Q184 -28 209 -35" stroke={GOLD} strokeWidth="4.5" fill="none" strokeLinecap="round" />
  </g>
);

const Tap = ({ x = 120, on }: { x?: number; on?: boolean }) => (
  <g transform={`translate(${x} 0)`}>
    <path d="M-46 10 H-6 Q10 10 10 26 V34 H-7 V28 Q-7 26 -10 26 H-46 Z" fill={GOLD} /><path d="M-46 10 H-6 Q10 10 10 26 V28 Q7 15 -8 15 H-46 Z" fill="#fde9a8" />
    <rect x="-10" y="33" width="23" height="6" rx="2.5" fill="#b7791f" /><rect x="-25" y="2" width="6" height="10" fill="#b7791f" /><rect x="-36" y="-2" width="28" height="7" rx="3.5" fill={GOLD} />
    {on && (
      <g>
        <path d="M-5 39 H8 V62 H-5 Z" fill={WATER} opacity=".75" /><path d="M-1 39 V62 M4 39 V62" stroke="#e0f7ff" strokeWidth="1.7" strokeDasharray="8 6" className="motion-safe:animate-pour" />
      </g>
    )}
  </g>
);

const Splash = ({ x, y, k = 1 }: { x: number; y: number; k?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} stroke={WATER} strokeWidth="4" strokeLinecap="round" fill="none">
    <path d="M-20 4 Q-26 -8 -36 -10 M20 4 Q26 -8 36 -10 M-9 -2 Q-12 -14 -18 -20 M9 -2 Q12 -14 18 -20" />
  </g>
);

/** The wash place behind every step: tiles above, and a stone basin of water below. */
const WashPlace = ({ children }: { children: ReactNode }) => (
  <>
    <rect width="240" height="180" fill="#ecfeff" />
    <g stroke="#99e2e6" strokeWidth="1.2" opacity=".75">{[30, 60, 90, 120].map((y) => <path key={y} d={`M0 ${y} H240`} />)}{[0, 1, 2, 3, 4].map((r) => [24, 72, 120, 168, 216].map((x) => <path key={`${r}-${x}`} d={`M${x + (r % 2 ? 24 : 0)} ${r * 30} v30`} />))}</g>
    <path d="M0 150 H240 V180 H0 Z" fill="#7dd3e0" /><path d="M0 150 Q20 145 40 150 T80 150 T120 150 T160 150 T200 150 T240 150 V158 H0 Z" fill="#a5e8f0" />
    {children}
    <path d="M0 168 H240 V180 H0 Z" fill="#d8c79a" /><path d="M0 168 H240 V171.5 H0 Z" fill="#f3e6bf" />
  </>
);

/** A quiet blue night, for bed and the light of the Last Day. */
export const Night = ({ children }: { children: ReactNode }) => (
  <>
    <rect width="240" height="180" fill="#1e1b4b" /><path d="M0 0 H240 V60 Q120 90 0 60 Z" fill="#17153b" />
    {[[22, 24], [58, 48], [96, 18], [150, 30], [214, 60], [30, 84], [206, 22]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2" fill="#fde68a" />)}
    {children}
  </>
);

/** Rays of light around a point. */
export const Rays = ({ x, y, from, to, n = 16 }: { x: number; y: number; from: number; to: number; n?: number }) => (
  <g stroke="#fcd34d" strokeWidth="4" strokeLinecap="round">{Array.from({ length: n }, (_, i) => <path key={i} d={`M${x} ${y - from} V${y - (i % 2 ? (from + to) / 2 : to)}`} transform={`rotate(${(i * 360) / n} ${x} ${y})`} />)}</g>
);

const Ring = ({ x, colour }: { x: number; colour: string }) => <circle cx={x} cy="88" r="36" fill="none" stroke={colour} strokeWidth="11" />;

/** A small masjid with two minarets, standing on (x, y). */
export const Dome = ({ x, y, k = 1 }: { x: number; y: number; k?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-44 0 V-34 H44 V0 Z" fill="#fff7dc" /><path d="M-32 -34 C-34 -64 -8 -66 0 -84 C8 -66 34 -64 32 -34 Z" fill={EMERALD} /><path d="M0 -84 V-94" stroke={GOLD} strokeWidth="3" /><path d="M3 -104 A6 6 0 1 0 3 -94 A4.8 4.8 0 1 1 3 -104 Z" fill={GOLD} />
    <path d="M-9 0 V-16 Q-9 -23 0 -28 Q9 -23 9 -16 V0 Z" fill="#92502a" /><path d="M-32 -10 V-22 Q-26 -30 -20 -22 V-10 Z M20 -10 V-22 Q26 -30 32 -22 V-10 Z" fill="#7dd3e0" />
    <path d="M-62 0 V-66 H-51 V0 Z M51 0 V-66 H62 V0 Z" fill="#f3e6bf" /><path d="M-64 -66 H-49 L-56.5 -86 Z M49 -66 H64 L56.5 -86 Z" fill={EMERALD} />
  </g>
);

const Arrow = ({ d, both }: { d: string; both?: boolean }) => <path d={d} fill="none" stroke="#b45309" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" markerEnd="url(#wudu-arrow)" markerStart={both ? 'url(#wudu-arrow)' : undefined} />;

const PICTURES: Record<string, (on: boolean) => ReactNode> = {
  niyyah: () => (
    <>
      <rect width="240" height="180" fill="#064e3b" /><g className="motion-safe:animate-twinkle" style={{ animationDuration: '5s' }}><circle cx="120" cy="88" r="78" fill="#fde68a" opacity=".16" /><circle cx="120" cy="88" r="58" fill="#fde68a" opacity=".22" /></g>
      <g stroke="#fcd34d" strokeWidth="4" strokeLinecap="round">{Array.from({ length: 12 }, (_, i) => <path key={i} d="M120 4 V15" transform={`rotate(${i * 30} 120 88)`} />)}</g>
      <path d="M120 142 C62 104 64 50 96 48 C110 47 118 58 120 66 C122 58 130 47 144 48 C176 50 178 104 120 142 Z" fill={GOLD} /><path d="M120 131 C74 100 76 60 98 58 C111 58 118 70 120 80 C122 70 129 58 142 58 C164 60 166 100 120 131 Z" fill="#fff7d6" />
      <path d="M120 72 Q134 92 120 108 Q106 92 120 72 Z" fill="#f59e0b" /><path d="M120 84 Q127 95 120 104 Q113 95 120 84 Z" fill="#fff7d6" />
    </>
  ),
  bismillah: () => (
    <>
      <rect width="240" height="180" fill="#0f6a54" /><g fill="none" stroke="#fcd34d" strokeOpacity=".22" strokeWidth="1.5">{[0, 60, 120, 180].map((x) => [0, 60, 120].map((y) => <path key={`${x}-${y}`} d={`M${x + 30} ${y + 6} L${x + 54} ${y + 30} L${x + 30} ${y + 54} L${x + 6} ${y + 30} Z`} />))}</g>
      <rect x="28" y="38" width="184" height="104" rx="16" fill={GOLD} /><rect x="35" y="45" width="170" height="90" rx="11" fill="#fffdf6" />
      <text x="120" y="106" textAnchor="middle" direction="rtl" lang="ar" fontFamily="Amiri, serif" fontSize="50" fill="#064e3b">بِسْمِ اللَّهِ</text>
    </>
  ),
  hands: (on) => (
    <WashPlace>
      <g transform="translate(64 48) rotate(12 33 60) scale(.8)"><Hand back /></g><g transform="translate(176 48) scale(-1 1) rotate(12 33 60) scale(.8)"><Hand back /></g>
      <Tap on={on} />{on && <><Splash x={121} y={68} /><Drop x={70} y={126} delay={0} /><Drop x={121} y={118} delay={0.5} /><Drop x={172} y={126} delay={0.9} /></>}
    </WashPlace>
  ),
  'mouth-nose': (on) => (
    <WashPlace>
      <g transform="translate(120 118)"><path d="M-62 -6 Q-58 36 -10 38 H26 Q62 34 70 0 L58 -8 Q40 12 6 12 Q-30 12 -44 -14 Z" fill={SKIN} /><path d="M62 0 L104 30 V56 H70 L40 34 Z" fill={SKIN} /><path d="M-62 -6 Q-66 -22 -54 -24 Q-44 -24 -40 -8 Z" fill={SKIN} /><path d="M-44 -10 Q-34 14 6 14 Q42 14 58 -8 Q8 2 -44 -10 Z" fill={WATER} /><path d="M-36 -6 Q8 5 50 -5" stroke="#e0f7ff" strokeWidth="3" fill="none" strokeLinecap="round" /><path d="M-40 14 Q-20 28 10 28 M-26 30 Q-6 36 14 35" stroke={SHADE} strokeWidth="2" fill="none" strokeLinecap="round" /></g>
      <Tap on={on} />{on && <Splash x={121} y={104} k={0.9} />}
      <path d="M34 96 c-16 -22 6 -42 22 -30 c13 11 0 28 -12 20 c-7 -6 -1 -14 5 -11" fill="none" stroke={DEEP} strokeWidth="5" strokeLinecap="round" /><path d="M204 100 q-12 -14 0 -26 t0 -26" fill="none" stroke={DEEP} strokeWidth="5" strokeLinecap="round" /><path d="M197 55 L204 44 L212 54" fill="none" stroke={DEEP} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </WashPlace>
  ),
  face: (on) => (
    <WashPlace>
      <ellipse cx="120" cy="78" rx="52" ry="65" fill={GOLD} /><ellipse cx="120" cy="78" rx="44" ry="57" fill="#cdf3f7" /><path d="M86 96 L128 32 M100 112 L148 40" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".85" />
      <path d="M120 27 V129" stroke="#b45309" strokeWidth="4.5" strokeLinecap="round" strokeDasharray="1 10" /><path d="M82 78 H158" stroke="#b45309" strokeWidth="4.5" strokeLinecap="round" strokeDasharray="1 10" />
      <path d="M113 33 L120 25 L127 33 M113 123 L120 131 L127 123 M88 71 L80 78 L88 85 M152 71 L160 78 L152 85" stroke="#b45309" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Drop x={52} y={50} k={1.5} delay={on ? 0 : undefined} /><Drop x={40} y={96} k={1.2} delay={on ? 0.6 : undefined} /><Drop x={190} y={56} k={1.4} delay={on ? 0.3 : undefined} /><Drop x={202} y={104} k={1.7} delay={on ? 0.9 : undefined} />
    </WashPlace>
  ),
  'right-arm': (on) => (
    <WashPlace>
      <g transform="translate(22 94)"><Arm /></g><Tap x={78} on={on} />{on && <><Splash x={80} y={86} k={0.8} /><Drop x={64} y={146} delay={0} /><Drop x={112} y={142} delay={0.5} /><Drop x={196} y={152} delay={0.9} /></>}
      <Arrow d="M42 154 H176" />
    </WashPlace>
  ),
  'left-arm': (on) => (
    <WashPlace>
      <g transform="translate(218 94) scale(-1 1)"><Arm /></g><Tap x={162} on={on} />{on && <><Splash x={162} y={86} k={0.8} /><Drop x={176} y={146} delay={0} /><Drop x={128} y={142} delay={0.5} /><Drop x={44} y={152} delay={0.9} /></>}
      <Arrow d="M198 154 H64" />
    </WashPlace>
  ),
  'head-ears': (on) => (
    <WashPlace>
      <Arrow both d="M46 66 Q120 -10 194 66" />
      <g transform="translate(66 62) rotate(24 32 60) scale(.72)"><Hand back /></g><g transform="translate(174 62) scale(-1 1) rotate(24 32 60) scale(.72)"><Hand back /></g>
      <Drop x={46} y={104} k={1.2} delay={on ? 0 : undefined} /><Drop x={194} y={104} k={1.2} delay={on ? 0.6 : undefined} /><Drop x={120} y={128} k={1.2} delay={on ? 0.9 : undefined} />
      <g fontFamily="Nunito, sans-serif" fontWeight="800" fontSize="14" fill="#7c2d12"><text x="30" y="90" textAnchor="middle">front</text><text x="211" y="90" textAnchor="middle">back</text></g>
    </WashPlace>
  ),
  'right-foot': (on) => (
    <WashPlace>
      <g transform="translate(20 36)"><Foot /></g><Tap x={150} on={on} />{on && <><path d="M145 62 H158 V116 H145 Z" fill={WATER} opacity=".7" /><Splash x={151} y={122} k={0.9} /><Drop x={52} y={156} delay={0} /><Drop x={196} y={156} delay={0.6} /></>}
    </WashPlace>
  ),
  'left-foot': (on) => (
    <WashPlace>
      <g transform="translate(220 36) scale(-1 1)"><Foot /></g><Tap x={90} on={on} />{on && <><path d="M85 62 H98 V116 H85 Z" fill={WATER} opacity=".7" /><Splash x={91} y={122} k={0.9} /><Drop x={188} y={156} delay={0} /><Drop x={44} y={156} delay={0.6} /></>}
    </WashPlace>
  ),
  dua: () => (
    <>
      <rect width="240" height="180" fill="#0d5a48" /><g className="motion-safe:animate-twinkle" style={{ animationDuration: '5s' }}><circle cx="120" cy="92" r="100" fill="#fde68a" opacity=".14" /></g>
      <g transform="rotate(-2 120 92)"><rect x="30" y="34" width="180" height="116" rx="4" fill="#fb8c00" /><g stroke="#7c2d12" strokeOpacity=".55" strokeWidth="1">{[66, 84, 102, 120, 138].map((y) => <path key={y} d={`M30 ${y} H210`} />)}</g><image href="/posters/dua-after-wudu-0.svg" x="96" y="36" width="106" height="32" /><image href="/posters/dua-after-wudu-1.svg" x="42" y="65" width="156" height="26" /><image href="/posters/dua-after-wudu-5.svg" x="106" y="101" width="92" height="26" /><image href="/posters/dua-after-wudu-6.svg" x="42" y="101" width="66" height="26" /></g>
      <circle cx="120" cy="30" r="5" fill={GOLD} />
    </>
  ),
  mat: () => (
    <>
      <rect width="240" height="180" fill="#e0f2fe" /><circle cx="196" cy="34" r="17" fill="#fde047" /><path d="M0 116 Q60 96 120 112 T240 104 V180 H0 Z" fill="#86d99a" />
      <path d="M92 64 H148 L186 166 H54 Z" fill="#9f1239" /><path d="M96 70 H144 L177 160 H63 Z" fill="none" stroke={GOLD} strokeWidth="3" /><path d="M100 150 L107 104 Q110 92 120 84 Q130 92 133 104 L140 150 Z" fill={EMERALD} stroke={GOLD} strokeWidth="2.5" /><path d="M120 96 V112" stroke={GOLD} strokeWidth="2" /><path d="M114 112 H126 L123 124 H117 Z" fill="#fde68a" />
      <g stroke={GOLD} strokeWidth="2.5" strokeLinecap="round">{[62, 76, 90, 104, 118, 132, 146, 160, 174].map((x) => <path key={x} d={`M${x} 166 v7`} />)}</g>
    </>
  ),

  // Where water comes from, and drinks that are not for wudu
  tap: () => <WashPlace><g transform="translate(-24 6) scale(1.5)"><Tap x={98} on /></g><path d="M115 96 H135 V150 H115 Z" fill={WATER} opacity=".75" /><Splash x={125} y={150} k={1.2} /></WashPlace>,
  rain: () => (
    <><rect width="240" height="180" fill="#bae6fd" /><g fill="#64748b"><ellipse cx="96" cy="62" rx="46" ry="26" /><ellipse cx="144" cy="58" rx="46" ry="30" /><ellipse cx="120" cy="44" rx="34" ry="28" /></g><g fill="#94a3b8"><ellipse cx="112" cy="64" rx="50" ry="17" /></g>{[[64, 108], [96, 122], [128, 106], [160, 122], [190, 106], [80, 150], [112, 156], [144, 150], [176, 156]].map(([x, y], i) => <Drop key={x} x={x} y={y} k={1.15} fill={DEEP} delay={(i % 4) * 0.3} />)}</>
  ),
  earth: () => (
    <>
      <rect width="240" height="180" fill="#bae6fd" /><circle cx="194" cy="38" r="18" fill="#fde047" /><path d="M0 92 Q56 66 120 86 T240 78 V180 H0 Z" fill="#f0cd8a" /><path d="M0 116 Q70 92 140 112 T240 104 V180 H0 Z" fill="#e2b062" />
      <path d="M36 164 Q84 96 120 92 Q156 96 204 164 Z" fill="#d19a45" /><path d="M120 92 Q156 96 204 164 H140 Q150 122 120 92 Z" fill="#bd8433" /><path d="M66 146 Q92 136 112 144 M84 126 Q102 118 118 124 M150 150 Q166 144 180 152" fill="none" stroke="#f3d9a4" strokeWidth="4" strokeLinecap="round" />
      <g fill="#a16207"><ellipse cx="34" cy="158" rx="8" ry="5" /><ellipse cx="214" cy="140" rx="9" ry="5" /><ellipse cx="48" cy="126" rx="5" ry="3.4" /></g>
      <g fill="#fffbeb" className="motion-safe:animate-twinkle"><path d="M88 74 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 Z M152 66 l2.4 6.4 6.4 2.4 -6.4 2.4 -2.4 6.4 -2.4 -6.4 -6.4 -2.4 6.4 -2.4 Z" /></g>
    </>
  ),
  river: () => <><rect width="240" height="180" fill="#bae6fd" /><path d="M0 76 Q60 44 120 72 T240 60 V180 H0 Z" fill="#86d99a" /><path d="M108 70 Q150 92 104 114 Q48 140 86 180 H204 Q150 142 184 114 Q206 92 128 70 Z" fill={WATER} /><path d="M126 92 Q146 100 128 112 M106 140 Q122 128 138 134 M124 162 Q140 152 154 160" stroke="#e0f7ff" strokeWidth="4" fill="none" strokeLinecap="round" /><g fill="#15803d"><circle cx="42" cy="96" r="17" /><circle cx="212" cy="92" r="19" /></g><path d="M39 108 h6 v18 h-6 Z M209 106 h6 v20 h-6 Z" fill="#7c4a21" /></>,
  sea: () => <><rect width="240" height="180" fill="#bae6fd" /><circle cx="190" cy="40" r="19" fill="#fde047" /><path d="M0 92 Q20 78 40 92 T80 92 T120 92 T160 92 T200 92 T240 92 V180 H0 Z" fill="#38a9d8" /><path d="M0 122 Q20 108 40 122 T80 122 T120 122 T160 122 T200 122 T240 122 V180 H0 Z" fill="#0284c7" /><path d="M0 150 Q20 138 40 150 T80 150 T120 150 T160 150 T200 150 T240 150 V180 H0 Z" fill="#fdeec4" /></>,
  well: () => <><rect width="240" height="180" fill="#fef3c7" /><path d="M0 128 Q120 108 240 128 V180 H0 Z" fill="#e2a94a" /><path d="M76 40 H84 V108 H76 Z M156 40 H164 V108 H156 Z" fill="#7c4a21" /><path d="M62 46 L120 14 L178 46 Z" fill="#92502a" /><path d="M80 58 H160" stroke="#7c4a21" strokeWidth="6" /><path d="M120 58 V84" stroke="#475569" strokeWidth="2.5" /><path d="M108 84 H132 L128 104 H112 Z" fill="#64748b" /><path d="M64 104 H176 V154 Q120 172 64 154 Z" fill="#cbd5e1" /><ellipse cx="120" cy="105" rx="56" ry="12" fill="#94a3b8" /><ellipse cx="120" cy="106" rx="45" ry="8" fill={DEEP} /><path d="M64 128 Q120 146 176 128 M92 114 V138 M120 118 V142 M148 114 V138 M78 134 V158 M106 140 V164 M134 140 V164 M162 134 V158" stroke="#94a3b8" strokeWidth="2.5" fill="none" /></>,
  snow: () => <><rect width="240" height="180" fill="#dbeafe" /><path d="M0 138 Q60 112 120 132 T240 124 V180 H0 Z" fill="#fff" /><g stroke="#60a5fa" strokeWidth="7" strokeLinecap="round">{[0, 60, 120].map((r) => <g key={r} transform={`rotate(${r} 120 78)`}><path d="M120 26 V130 M108 36 L120 48 L132 36 M108 120 L120 108 L132 120" fill="none" /></g>)}</g></>,
  juice: () => <><rect width="240" height="180" fill="#ffedd5" /><path d="M84 40 H156 L146 158 H94 Z" fill="#fff" stroke="#cbd5e1" strokeWidth="4" /><path d="M89 66 H151 L143.5 154 H96.5 Z" fill="#fb923c" /><path d="M128 66 L146 14 L154 17 L138 66 Z" fill="#dc2626" /><circle cx="86" cy="42" r="22" fill="#fb923c" stroke="#ea580c" strokeWidth="4" /><path d="M86 22 V62 M66 42 H106 M72 28 L100 56 M100 28 L72 56" stroke="#fff7ed" strokeWidth="2.5" /></>,
  milk: () => <><rect width="240" height="180" fill="#e0e7ff" /><path d="M86 44 H154 L145 158 H95 Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="4" /><path d="M89 70 Q104 62 120 70 T151 70 L144 154 H96 Z" fill="#fff" stroke="#cbd5e1" strokeWidth="2" /></>,
  tea: () => <><rect width="240" height="180" fill="#fef3c7" /><path d="M66 76 H158 V116 Q158 148 126 148 H98 Q66 148 66 116 Z" fill="#fff" stroke="#b7791f" strokeWidth="4" /><path d="M158 88 Q188 84 186 106 Q184 126 156 124" fill="none" stroke="#b7791f" strokeWidth="8" /><ellipse cx="112" cy="78" rx="44" ry="9" fill="#92400e" /><ellipse cx="112" cy="156" rx="66" ry="8" fill="#e7b84f" /><path d="M94 58 q-8 -12 0 -22 t0 -20 M120 58 q-8 -12 0 -22 t0 -20" stroke="#a8a29e" strokeWidth="4.5" fill="none" strokeLinecap="round" /></>,

  // Things to remember, one for each point of a lesson
  key: () => (
    <>
      <rect width="240" height="180" fill="#0d5a48" /><g className="motion-safe:animate-twinkle" style={{ animationDuration: '5s' }}><circle cx="176" cy="92" r="66" fill="#fde68a" opacity=".2" /></g>
      <path d="M138 166 V76 Q138 44 176 24 Q214 44 214 76 V166 Z" fill={GOLD} /><path d="M146 166 V78 Q146 51 176 34 Q206 51 206 78 V166 Z" fill="#fff7d6" /><path d="M146 166 V78 Q146 51 176 34 V166 Z" fill="#92502a" /><path d="M153 160 V80 Q153 60 170 48 V160 Z" fill="#a9643a" /><circle cx="169" cy="110" r="3.5" fill={GOLD} />
      <g transform="translate(66 92) rotate(-18)"><circle cx="0" cy="-34" r="22" fill="none" stroke={GOLD} strokeWidth="11" /><path d="M-5.5 -12 H5.5 V60 H-5.5 Z" fill={GOLD} /><path d="M4 32 H22 V42 H4 Z M4 48 H28 V59 H4 Z" fill={GOLD} /><path d="M0 -44 Q7 -34 0 -27 Q-7 -34 0 -44 Z" fill={WATER} /><path d="M-3 -10 V58" stroke="#fde9a8" strokeWidth="2.5" /></g>
    </>
  ),
  mushaf: () => (
    <>
      <rect width="240" height="180" fill="#fef3c7" /><circle cx="120" cy="78" r="70" fill="#fde68a" opacity=".6" />
      <path d="M70 168 L150 104 L160 114 L84 172 Z M170 168 L90 104 L80 114 L156 172 Z" fill="#7c4a21" />
      <path d="M120 60 Q86 36 40 50 V122 Q86 108 120 130 Q154 108 200 122 V50 Q154 36 120 60 Z" fill={EMERALD} /><path d="M120 60 Q88 41 47 53 V113 Q88 102 120 122 Q152 102 193 113 V53 Q152 41 120 60 Z" fill="#fffdf6" /><path d="M120 60 V122" stroke="#d6c59a" strokeWidth="2.5" />
      <g stroke="#94a3b8" strokeWidth="2.6" strokeLinecap="round" fill="none">{[0, 12, 24, 36].map((y) => <path key={y} d={`M57 ${66 + y} Q84 ${60 + y} 108 ${72 + y} M183 ${66 + y} Q156 ${60 + y} 132 ${72 + y}`} />)}</g><path d="M42 49 H54 V117 Q48 118 42 121 Z M198 49 H186 V117 Q192 118 198 121 Z" fill="none" stroke={GOLD} strokeWidth="2" />
    </>
  ),
  jug: () => (
    <WashPlace>
      <path d="M92 62 Q72 84 80 118 Q86 142 120 142 Q154 142 160 118 Q168 84 146 62 Z" fill="#d99a2b" /><path d="M96 62 H142 V48 L148 38 H90 L96 48 Z" fill="#b7791f" /><path d="M98 38 Q119 14 140 38 Z" fill={GOLD} /><circle cx="119" cy="20" r="5" fill={GOLD} /><path d="M82 104 Q56 102 56 70 L44 56" stroke="#d99a2b" strokeWidth="11" fill="none" strokeLinecap="round" /><path d="M150 60 Q188 62 176 98 Q172 112 160 116" stroke="#b7791f" strokeWidth="9" fill="none" strokeLinecap="round" /><path d="M80 96 Q120 110 163 96" stroke="#fff4cf" strokeWidth="5" fill="none" />
      <Drop x={42} y={82} k={1.2} delay={0} /><Drop x={42} y={116} k={1.2} delay={0.7} />
    </WashPlace>
  ),
  masjid: () => (
    <>
      <rect width="240" height="180" fill="#bae6fd" /><circle cx="42" cy="38" r="17" fill="#fde047" /><path d="M0 108 Q80 88 160 104 T240 96 V180 H0 Z" fill="#86d99a" /><path d="M150 112 Q126 126 146 140 Q166 154 96 180 H176 Q200 152 172 136 Q156 126 170 112 Z" fill="#f6e3b4" />
      <Dome x={160} y={114} k={0.94} />
      <g fill="#a97e3a">{[[150, 128, 12], [158, 146, -8], [134, 158, 30], [128, 172, 30]].map(([x, y, r]) => <ellipse key={y} cx={x} cy={y} rx="4" ry="6.5" transform={`rotate(${r} ${x} ${y})`} />)}</g>
      <path d="M36 150 h7 v-22 h-7 Z" fill="#7c4a21" /><circle cx="39.5" cy="114" r="20" fill="#2f855a" />
    </>
  ),
  bed: () => (
    <Night>
      <path d="M176 28 A24 24 0 1 0 196 68 A19 19 0 1 1 176 28 Z" fill="#fde68a" />
      <path d="M26 96 H36 V160 H26 Z M204 118 H214 V160 H204 Z" fill="#92502a" /><path d="M30 136 H210 V150 H30 Z" fill="#b06a38" /><path d="M40 122 Q40 112 52 112 H82 Q92 112 92 122 V136 H40 Z" fill="#fff" /><path d="M78 136 Q80 110 112 110 H196 Q208 110 208 124 V138 H78 Z" fill="#0f766e" /><path d="M78 136 Q80 110 112 110 H122 Q100 114 98 137 Z" fill="#fcd34d" />{[134, 158, 182].map((x) => <path key={x} d={`M${x} 118 l5 6 l-5 6 l-5 -6 Z`} fill="#fcd34d" />)}
    </Night>
  ),
  'light-face': () => <Night><circle cx="120" cy="92" r="76" fill="#fde68a" opacity=".16" /><circle cx="120" cy="92" r="58" fill="#fde68a" opacity=".3" /><Rays x={120} y={92} from={50} to={76} n={24} /><circle cx="120" cy="92" r="40" fill="#fff7d6" /><circle cx="120" cy="92" r="29" fill="#fffdf4" /></Night>,
  'light-hands': () => <Night><circle cx="120" cy="96" r="80" fill="#fde68a" opacity=".2" /><Rays x={120} y={100} from={74} to={96} n={20} /><g transform="translate(58 42) rotate(-6 33 60) scale(.86)"><Hand fill="#fff1c2" back /></g><g transform="translate(182 42) scale(-1 1) rotate(-6 33 60) scale(.86)"><Hand fill="#fff1c2" back /></g></Night>,
  'light-feet': () => (
    <Night>
      <circle cx="120" cy="100" r="78" fill="#fde68a" opacity=".2" /><Rays x={120} y={100} from={68} to={92} n={20} />
      {[1, -1].map((side) => (
        <g key={side} transform={`translate(120 0) scale(${side} 1)`} fill="#fff1c2"><path d="M14 92 Q10 60 30 58 Q50 58 48 88 Q46 104 44 118 Q42 144 28 144 Q14 144 16 118 Q17 104 14 92 Z" />{[[19, 50, 7], [31, 46, 5], [40, 49, 4.6], [47, 55, 4], [52, 62, 3.6]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g>
      ))}
    </Night>
  ),
  'clean-heart': () => (
    <>
      <rect width="240" height="180" fill="#ecfeff" /><Rays x={120} y={92} from={74} to={96} n={18} />
      <path d="M120 150 C54 106 58 46 94 44 C110 43 118 54 120 62 C122 54 130 43 146 44 C182 46 186 106 120 150 Z" fill="#fff" stroke="#38bdf8" strokeWidth="6" /><path d="M78 74 Q82 58 96 58" stroke="#bae6fd" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M98 94 L114 110 L146 76" stroke={EMERALD} strokeWidth="11" fill="none" strokeLinecap="round" strokeLinejoin="round" /><Drop x={42} y={110} k={1.3} /><Drop x={200} y={104} k={1.5} />
    </>
  ),
  cold: (on) => (
    <>
      <rect width="240" height="180" fill="#dbeafe" /><g fill="#fff">{[[24, 26], [62, 58], [96, 22], [176, 30], [212, 66], [150, 64], [30, 96], [206, 116]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" />)}</g>
      <Tap x={120} on={on} /><path d="M115 62 H128 V104 H115 Z" fill={WATER} opacity=".7" /><path d="M58 104 H184 Q180 152 146 152 H96 Q62 152 58 104 Z" fill="#fff" stroke="#93c5fd" strokeWidth="5" /><ellipse cx="121" cy="106" rx="59" ry="10" fill={WATER} /><Splash x={121} y={102} k={0.8} /><path d="M0 158 Q60 146 120 156 T240 150 V180 H0 Z" fill="#fff" />
      <g stroke="#60a5fa" strokeWidth="3.5" strokeLinecap="round">{[0, 60, 120].map((r) => <path key={r} d="M200 14 V46" transform={`rotate(${r} 200 30)`} />)}</g>
    </>
  ),
  shoes: () => (
    <>
      <rect width="240" height="180" fill="#fef3c7" /><path d="M0 126 H240 V180 H0 Z" fill="#e7c77d" /><path d="M20 118 H220 V158 H20 Z" fill="#0f766e" /><path d="M28 124 H212 V152 H28 Z" fill="none" stroke={GOLD} strokeWidth="3" />
      {[1, -1].map((side) => (
        <g key={side} transform={`translate(120 0) scale(${side} 1)`}><path d="M12 134 V88 Q12 52 34 52 Q58 52 58 88 V134 Q58 146 35 146 Q12 146 12 134 Z" fill="#7c4a21" /><path d="M20 132 V108 H50 V132 Q50 139 35 139 Q20 139 20 132 Z" fill="#f6e3b4" /><path d="M14 80 Q35 66 56 80 V98 Q35 84 14 98 Z" fill={side === 1 ? GOLD : '#c9a36a'} /></g>
      ))}
      <path d="M196 60 l-10 14 l-7 -7" stroke="#15803d" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" /><text x="155" y="40" textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="800" fontSize="17" fill="#7c2d12">right first</text>
    </>
  ),
  dates: () => (
    <>
      <rect width="240" height="180" fill="#ffedd5" /><ellipse cx="120" cy="152" rx="96" ry="12" fill="#f6c98a" />
      <g fill="#7c2d12">{[[78, 78, -18], [108, 66, 8], [140, 68, -10], [168, 80, 16], [94, 92, 10], [124, 86, -6], [152, 94, 12]].map(([x, y, r]) => <g key={x} transform={`rotate(${r} ${x} ${y})`}><rect x={x - 21} y={y - 12} width="42" height="24" rx="12" /><path d={`M${x - 11} ${y - 5} Q${x} ${y - 9} ${x + 9} ${y - 5}`} stroke="#c2703a" strokeWidth="3" fill="none" strokeLinecap="round" /></g>)}</g>
      <path d="M44 96 H196 Q190 150 150 152 H90 Q50 150 44 96 Z" fill={EMERALD} /><path d="M44 96 H196 L194 106 H46 Z" fill={GOLD} />{[74, 104, 136, 166].map((x) => <path key={x} d={`M${x} 116 l8 11 l-8 11 l-8 -11 Z`} fill="#fde68a" />)}
    </>
  ),
  'tap-little': () => <WashPlace><g transform="translate(-24 6) scale(1.5)"><Tap x={98} /></g><Drop x={125} y={86} k={1.3} delay={0} /><Drop x={125} y={122} k={1.3} delay={0.6} /></WashPlace>,
  'no-water': () => (
    <>
      <rect width="240" height="180" fill="#fdf0d2" /><path d="M0 140 Q60 128 120 138 T240 134 V180 H0 Z" fill="#e2b062" /><path d="M30 158 l22 -8 l14 10 l26 -8 M150 152 l24 10 l18 -9 l22 7" fill="none" stroke="#a16207" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      <g transform="translate(-24 6) scale(1.5)"><Tap x={98} /></g><path d="M125 88 C117 100 112 107 112 114 A13 13 0 0 0 138 114 C138 107 133 100 125 88 Z" fill="none" stroke="#94a3b8" strokeWidth="3.5" strokeDasharray="6 6" />
    </>
  ),
  'tap-off': () => <WashPlace><g transform="translate(-24 6) scale(1.5)"><Tap x={98} /></g><circle cx="176" cy="104" r="30" fill="#15803d" /><path d="M161 104 L172 116 L192 92" stroke="#fff" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" /></WashPlace>,
  three: () => (
    <>
      <rect width="240" height="180" fill="#ecfeff" />{[52, 120, 188].map((x, i) => <g key={x}><Drop x={x} y={96} k={5.2} fill={i % 2 ? DEEP : WATER} /><text x={x} y="118" textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="900" fontSize="34" fill="#fff">{i + 1}</text></g>)}
    </>
  ),
  'dry-floor': () => (
    <>
      <rect width="240" height="180" fill="#ecfeff" /><g stroke="#99e2e6" strokeWidth="1.5">{[90, 120, 150].map((y) => <path key={y} d={`M0 ${y} H240`} />)}{[40, 80, 120, 160, 200].map((x) => <path key={x} d={`M${x} 90 L${(x - 120) * 1.7 + 120} 180`} />)}</g>
      <path d="M156 18 L108 128" stroke="#92502a" strokeWidth="8" strokeLinecap="round" /><path d="M84 122 L136 144 L130 158 L76 136 Z" fill={EMERALD} /><path d="M76 136 L130 158 L128 165 L73 142 Z" fill="#1e293b" /><g stroke={GOLD} strokeWidth="4" strokeLinecap="round">{[[186, 66], [52, 60], [206, 128]].map(([x, y]) => <path key={x} d={`M${x} ${y - 13} V${y + 13} M${x - 13} ${y} H${x + 13}`} />)}</g>
    </>
  ),
  'in-order': () => (
    <>
      <rect width="240" height="180" fill="#d1fae5" /><path d="M36 138 Q60 100 92 112 Q124 124 140 88 Q152 58 206 44" stroke="#fff" strokeWidth="15" fill="none" strokeLinecap="round" /><path d="M36 138 Q60 100 92 112 Q124 124 140 88 Q152 58 206 44" stroke={GOLD} strokeWidth="3.5" strokeDasharray="7 9" fill="none" />
      {[[36, 138], [92, 112], [140, 88], [204, 45]].map(([x, y], i) => <g key={x}><circle cx={x} cy={y} r="23" fill={EMERALD} stroke={GOLD} strokeWidth="5" /><text x={x} y={y + 9.5} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="900" fontSize="26" fill="#fff">{i + 1}</text></g>)}
    </>
  ),
  'no-stop': () => (
    <>
      <rect width="240" height="180" fill="#e0f2fe" /><Ring x={66} colour={GOLD} /><Ring x={120} colour={EMERALD} /><Ring x={174} colour={GOLD} /><path d="M93 62 A36 36 0 0 1 102 88" fill="none" stroke={GOLD} strokeWidth="11" /><path d="M147 62 A36 36 0 0 1 156 88" fill="none" stroke={EMERALD} strokeWidth="11" /><Drop x={62} y={90} k={2} /><Drop x={120} y={90} k={2} /><Drop x={178} y={90} k={2} />
      <path d="M40 150 H192 M180 140 L194 150 L180 160" stroke="#b45309" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  door: () => (
    <>
      <rect width="240" height="180" fill="#e0e7ff" /><path d="M0 152 H240 V180 H0 Z" fill="#a5b4fc" /><path d="M82 20 H158 V154 H82 Z" fill="#7c4a21" /><path d="M89 27 H151 V154 H89 Z" fill="#b06a38" /><path d="M98 38 H142 V82 H98 Z M98 94 H142 V142 H98 Z" fill="#92502a" /><circle cx="143" cy="90" r="5" fill={GOLD} />
      <path d="M178 44 H222 V88 H178 Z" fill="#0284c7" /><text x="200" y="74" textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="900" fontSize="23" fill="#fff">WC</text>
    </>
  ),
  wind: () => (
    <>
      <rect width="240" height="180" fill="#f0fdf4" /><g fill="none" stroke="#5eead4" strokeWidth="11" strokeLinecap="round"><path d="M30 70 H142 Q170 70 170 48 Q170 28 150 28 Q134 28 134 44" /><path d="M46 100 H188 Q214 100 214 122 Q214 144 192 144 Q176 144 176 130" stroke="#2dd4bf" /><path d="M30 130 H110 Q130 130 130 146 Q130 160 116 160" /></g>
    </>
  ),
  dizzy: () => (
    <>
      <rect width="240" height="180" fill="#fdf4ff" /><path d="M120 92 m0 -8 a8 8 0 1 1 -8 8 a18 18 0 1 0 18 -18 a30 30 0 1 0 30 30 a42 42 0 1 1 -42 -42 a54 54 0 0 1 54 54" fill="none" stroke="#a78bfa" strokeWidth="8" strokeLinecap="round" />
      {[[38, 44], [204, 40], [44, 144], [208, 140]].map(([x, y]) => <path key={`${x}${y}`} d={`M${x} ${y - 16} L${x + 5} ${y - 5} L${x + 16} ${y} L${x + 5} ${y + 5} L${x} ${y + 16} L${x - 5} ${y + 5} L${x - 16} ${y} L${x - 5} ${y - 5} Z`} fill="#fbbf24" />)}
    </>
  ),

  // “Find the dry spots”: everything is wet but the places to tap
  'dry-hand': () => <WashPlace><g transform="translate(64 8) scale(1.18)"><Hand back /><rect x="33" y="40" width="16.5" height="7" rx="3" fill={GOLD} /><circle cx="41" cy="40" r="4" fill="#ef4444" /></g></WashPlace>,
  'dry-arm': () => <WashPlace><g transform="translate(14 96)"><Arm /><rect x="78" y="1" width="16" height="42" rx="3" fill="#1e293b" /><circle cx="86" cy="21" r="12" fill="#e2e8f0" stroke={GOLD} strokeWidth="3" /><path d="M86 14 V21 L91 24" stroke="#1e293b" strokeWidth="2" fill="none" /></g></WashPlace>,
  'dry-foot': () => <WashPlace><g transform="translate(18 34)"><Foot /></g></WashPlace>,
};

/** The picture of a step, of some water, or of something to wash. on: the water is running. */
export const WuduPicture = ({ id, on = true, className = '' }: { id: string; on?: boolean; className?: string }) => (
  <svg aria-hidden viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice" className={`block h-full w-full ${className}`}>
    <defs><marker id="wudu-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto-start-reverse"><path d="M1 1 L9 5 L1 9 Z" fill="#b45309" /></marker></defs>
    {PICTURES[id]?.(on)}
  </svg>
);
