import type { ReactNode } from 'react';
import { Dome, Drop, Hand, Night, Rays, WuduPicture } from './WuduArt';

// Drawings for “Keep My Islam Safe”: the gift, the shield, the good tree and the things in its lessons and stories.
// Plain SVG shapes, with no people and no animals.

const GOLD = '#e7b84f';
const DARK_GOLD = '#b7791f';
const EMERALD = '#0f6a54';
const CREAM = '#fffdf6';

const Sky = ({ fill, children }: { fill: string; children: ReactNode }) => <><rect width="240" height="180" fill={fill} />{children}</>;

const Glow = ({ x = 120, y = 92, r = 74, fill = '#fde68a' }: { x?: number; y?: number; r?: number; fill?: string }) => (
  <g className="motion-safe:animate-twinkle" style={{ animationDuration: '5s' }}><circle cx={x} cy={y} r={r} fill={fill} opacity=".22" /><circle cx={x} cy={y} r={r * 0.72} fill={fill} opacity=".3" /></g>
);

const Stars = () => <>{[[22, 24], [58, 48], [92, 18], [150, 30], [214, 60], [30, 84], [206, 22]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2" fill="#fde68a" />)}</>;

/** An eight-pointed star of two squares, the way it is on the poster. */
const Star8 = ({ x, y, r, fill = 'none', stroke = GOLD, w = 3 }: { x: number; y: number; r: number; fill?: string; stroke?: string; w?: number }) => (
  <g fill={fill} stroke={stroke} strokeWidth={w} strokeLinejoin="round"><rect x={x - r} y={y - r} width={r * 2} height={r * 2} /><rect x={x - r} y={y - r} width={r * 2} height={r * 2} transform={`rotate(45 ${x} ${y})`} /></g>
);

const No = ({ r = 62 }: { r?: number }) => <g fill="none" stroke="#dc2626" strokeWidth="11"><circle cx="120" cy="90" r={r} /><path d={`M${120 - r * 0.7} ${90 - r * 0.7} L${120 + r * 0.7} ${90 + r * 0.7}`} strokeLinecap="round" /></g>;

/** Two open hands, side by side, the way we raise them in du‘a. */
const DuaHands = ({ fill }: { fill?: string }) => (
  <><g transform="translate(116 46) scale(-1 1) rotate(-7 33 60) scale(.88)"><Hand fill={fill} /></g><g transform="translate(124 46) rotate(-7 33 60) scale(.88)"><Hand fill={fill} /></g></>
);

export const SHIELD = 'M60 5 C44 15 26 19 10 19 V58 C10 90 32 112 60 124 C88 112 110 90 110 58 V19 C94 19 76 15 60 5 Z';
const Shield = ({ x, y, k = 1, children }: { x: number; y: number; k?: number; children?: ReactNode }) => (
  <g transform={`translate(${x - 60 * k} ${y - 64 * k}) scale(${k})`}>
    <path d={SHIELD} fill={GOLD} stroke={DARK_GOLD} strokeWidth="3" /><path d={SHIELD} transform="translate(9 9.5) scale(.85)" fill={EMERALD} /><path d="M60 14.5 C46 22 31 25.5 18.5 25.7 V58 C18.5 85 37 104 60 115 Z" fill="#1b8a6b" />
    {children}
  </g>
);

const Mountain = ({ fill = '#86d99a' }: { fill?: string }) => <path d="M0 128 Q60 104 120 122 T240 116 V180 H0 Z" fill={fill} />;

/** The good tree. Its roots go deep, and its crown is full of light. */
const GoodTree = ({ roots, sky }: { roots?: boolean; sky?: boolean }) => (
  <g>
    <path d="M110 126 Q114 96 108 74 H132 Q126 96 130 126 Q132 132 140 136 H100 Q108 132 110 126 Z" fill="#7c4a21" /><path d="M117 126 Q120 98 117 78" stroke="#a9743c" strokeWidth="3" fill="none" />
    <path d="M112 92 Q92 84 82 66 M128 92 Q148 82 158 64" stroke="#7c4a21" strokeWidth="7" fill="none" strokeLinecap="round" />
    <g fill="#1f7a47"><circle cx="78" cy="58" r="28" /><circle cx="162" cy="58" r="28" /><circle cx="120" cy="40" r="36" /></g><g fill="#2f9e5e"><circle cx="94" cy="66" r="21" /><circle cx="146" cy="66" r="21" /><circle cx="120" cy="54" r="26" /><circle cx="104" cy="28" r="15" /></g>
    {[[72, 50], [92, 72], [108, 38], [130, 24], [124, 62], [148, 74], [168, 52], [146, 42]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5.5" fill="#fbbf24" stroke="#d97706" strokeWidth="1.4" />)}
    {sky && <g fill="#fff" opacity=".92"><ellipse cx="40" cy="40" rx="30" ry="9" /><ellipse cx="54" cy="33" rx="17" ry="10" /><ellipse cx="204" cy="28" rx="26" ry="8" /><ellipse cx="192" cy="22" rx="14" ry="9" /></g>}
    {roots && <g fill="none" stroke={GOLD} strokeLinecap="round"><path d="M112 134 Q104 152 78 156 Q58 160 50 174 M128 134 Q136 152 162 156 Q182 160 190 174 M120 134 V176" strokeWidth="7" /><path d="M104 146 Q92 162 92 176 M136 146 Q148 162 148 176 M74 157 Q56 152 36 160 M166 157 Q184 152 204 160" strokeWidth="4" /></g>}
  </g>
);

const Phone = ({ children }: { children: ReactNode }) => (
  <><rect x="76" y="10" width="88" height="160" rx="15" fill="#1e293b" /><rect x="83" y="24" width="74" height="128" rx="5" fill="#e0f2fe" /><path d="M110 17 H130" stroke="#64748b" strokeWidth="3.5" strokeLinecap="round" /><circle cx="120" cy="161" r="4.5" fill="#64748b" />{children}</>
);

const Charm = () => (
  <>
    <path d="M74 16 Q80 62 120 74 Q160 62 166 16" fill="none" stroke="#7c2d12" strokeWidth="4" strokeDasharray="7 4" /><circle cx="120" cy="78" r="6" fill="none" stroke={DARK_GOLD} strokeWidth="4" />
    <path d="M90 98 Q90 84 104 84 H136 Q150 84 150 98 V126 Q150 146 120 158 Q90 146 90 126 Z" fill="#7c3aed" stroke="#4c1d95" strokeWidth="4" /><path d="M120 98 L126 114 L143 115 L130 125 L134 141 L120 132 L106 141 L110 125 L97 115 L114 114 Z" fill="#c4b5fd" />
  </>
);

const StarSigns = () => (
  <><rect x="44" y="20" width="152" height="136" rx="12" fill="#312e81" stroke="#a5b4fc" strokeWidth="4" /><path d="M68 118 L92 72 L128 84 L150 48 L174 72 L158 118 L128 84" stroke="#a5b4fc" strokeWidth="2.5" fill="none" strokeDasharray="5 5" />{[[68, 118], [92, 72], [128, 84], [150, 48], [174, 72], [158, 118]].map(([x, y]) => <path key={x} d={`M${x} ${y - 11} L${x + 3.5} ${y - 3.5} L${x + 11} ${y} L${x + 3.5} ${y + 3.5} L${x} ${y + 11} L${x - 3.5} ${y + 3.5} L${x - 11} ${y} L${x - 3.5} ${y - 3.5} Z`} fill="#fde68a" />)}<text x="112" y="146" textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="900" fontSize="34" fill="#c7d2fe">?</text></>
);

const Bubble = ({ x, y, w, h, fill, tail }: { x: number; y: number; w: number; h: number; fill: string; tail: 1 | -1 }) => (
  <path d={`M${x + 14} ${y} H${x + w - 14} Q${x + w} ${y} ${x + w} ${y + 14} V${y + h - 14} Q${x + w} ${y + h} ${x + w - 14} ${y + h} H${tail === 1 ? x + 46 : x + w - 24} L${tail === 1 ? x + 20 : x + w - 18} ${y + h + 22} L${tail === 1 ? x + 24 : x + w - 46} ${y + h} H${x + 14} Q${x} ${y + h} ${x} ${y + h - 14} V${y + 14} Q${x} ${y} ${x + 14} ${y} Z`} fill={fill} />
);

const PICTURES: Record<string, () => ReactNode> = {
  gift: () => (
    <Sky fill="#0d5a48">
      <Glow y={96} r={92} /><Rays x={120} y={96} from={78} to={98} n={20} />
      <path d="M62 84 H178 V156 H62 Z" fill="#fb8c00" /><path d="M62 84 H120 V156 H62 Z" fill="#ff9d1f" /><path d="M54 66 H186 V90 H54 Z" fill="#ffb347" /><path d="M54 84 H186 V90 H54 Z" fill="#c2560a" opacity=".4" />
      <path d="M109 66 H131 V156 H109 Z" fill={CREAM} /><path d="M120 66 Q92 64 86 46 Q86 32 102 36 Q116 42 120 66 Q124 42 138 36 Q154 32 154 46 Q148 64 120 66 Z" fill={CREAM} stroke={GOLD} strokeWidth="3" /><circle cx="120" cy="64" r="7" fill={GOLD} />
      <Star8 x={86} y={122} r={8} stroke="#fff4cf" w={2.5} /><Star8 x={154} y={122} r={8} stroke="#fff4cf" w={2.5} />
    </Sky>
  ),
  compass: () => (
    <Sky fill="#e0f2fe">
      <Mountain /><circle cx="120" cy="88" r="66" fill={GOLD} /><circle cx="120" cy="88" r="56" fill={CREAM} /><g stroke={DARK_GOLD} strokeWidth="4" strokeLinecap="round">{[0, 45, 90, 135, 180, 225, 270, 315].map((r) => <path key={r} d={`M120 40 V${r % 90 ? 46 : 51}`} transform={`rotate(${r} 120 88)`} />)}</g>
      <g transform="rotate(38 120 88)"><path d="M120 46 L133 88 H107 Z" fill={EMERALD} /><path d="M120 130 L133 88 H107 Z" fill="#cbd5e1" /></g><circle cx="120" cy="88" r="7" fill={GOLD} stroke={DARK_GOLD} strokeWidth="2.5" /><circle cx="120" cy="17" r="8" fill="none" stroke={DARK_GOLD} strokeWidth="5" />
    </Sky>
  ),
  gate: () => (
    <Sky fill="#0b4a39">
      <Glow y={100} r={98} /><Rays x={120} y={104} from={80} to={100} n={22} />
      <path d="M60 164 V84 C60 48 104 44 120 14 C136 44 180 48 180 84 V164 Z" fill={GOLD} /><path d="M69 164 V86 C69 56 108 50 120 28 C132 50 171 56 171 86 V164 Z" fill="#fff7d6" /><path d="M69 142 Q120 118 171 142 V164 H69 Z" fill="#86d99a" /><path d="M112 126 H128 L142 164 H98 Z" fill="#f6e3b4" />
      <path d="M69 164 V86 C69 70 82 62 94 54 V156 Z M171 164 V86 C171 70 158 62 146 54 V156 Z" fill="#92502a" /><path d="M75 156 V90 Q77 74 88 68 V150 Z M165 156 V90 Q163 74 152 68 V150 Z" fill="#a9643a" /><circle cx="89" cy="112" r="4" fill={GOLD} /><circle cx="151" cy="112" r="4" fill={GOLD} />
    </Sky>
  ),
  poster: () => (
    <Sky fill="#ede4d3">
      <g transform="rotate(-3 120 90)"><rect x="66" y="10" width="108" height="160" rx="3" fill="#f8f5ea" stroke="#1f3b33" strokeWidth="2.5" /><rect x="71" y="15" width="98" height="38" fill="#1f3b33" /><Star8 x={120} y={24} r={4} w={1.5} /><path d="M84 36 H156" stroke="#fff" strokeWidth="5" strokeLinecap="round" /><path d="M94 46 H146" stroke="#cbb27a" strokeWidth="3" strokeLinecap="round" />
        <path d="M120 60 V142" stroke="#cbb27a" strokeWidth="1.5" />{[0, 1, 2, 3, 4].flatMap((r) => [0, 1].map((c) => <g key={`${r}${c}`} transform={`translate(${c ? 125 : 74} ${62 + r * 16})`}><circle cx="4" cy="5" r="4" fill="none" stroke={DARK_GOLD} strokeWidth="1.5" /><path d="M14 2 H42" stroke="#1f3b33" strokeWidth="3" strokeLinecap="round" /><path d={`M12 8.5 H${34 + ((r + c) % 3) * 4}`} stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" /></g>))}<rect x="75" y="146" width="90" height="16" fill="#ebe0cc" stroke="#cbb27a" /><path d="M86 151 H154 M94 157 H146" stroke="#1f3b33" strokeWidth="2" strokeLinecap="round" /></g>
      <circle cx="116" cy="12" r="5" fill="#dc2626" />
    </Sky>
  ),
  mirror: () => (
    <Sky fill="#ecfdf5">
      <Rays x={120} y={76} from={68} to={82} n={20} /><path d="M112 124 H128 V168 Q120 176 112 168 Z" fill={DARK_GOLD} /><ellipse cx="120" cy="76" rx="50" ry="56" fill={GOLD} /><ellipse cx="120" cy="76" rx="41" ry="47" fill="#cdf3f7" /><path d="M94 96 L134 40 M108 106 L148 52" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".85" />
      <path d="M120 108 C86 86 90 58 106 57 C114 57 118 63 120 68 C122 63 126 57 134 57 C150 58 154 86 120 108 Z" fill={EMERALD} />
    </Sky>
  ),
  books: () => (
    <Sky fill="#fef3c7">
      <circle cx="120" cy="80" r="72" fill="#fde68a" opacity=".55" /><path d="M20 154 H220 V164 H20 Z" fill="#92502a" />
      <rect x="52" y="126" width="136" height="28" rx="5" fill={EMERALD} /><rect x="60" y="131" width="128" height="18" fill={CREAM} /><rect x="62" y="98" width="122" height="28" rx="5" fill="#b45309" /><rect x="62" y="103" width="114" height="18" fill={CREAM} /><rect x="56" y="70" width="124" height="28" rx="5" fill="#0e7490" /><rect x="64" y="75" width="116" height="18" fill={CREAM} />
      <g stroke="#d6c59a" strokeWidth="1.5">{[80, 86, 108, 114, 136, 142].map((y) => <path key={y} d={`M66 ${y} H174`} />)}</g><path d="M120 62 Q96 46 66 52 V26 Q96 20 120 36 Q144 20 174 26 V52 Q144 46 120 62 Z" fill={CREAM} stroke={GOLD} strokeWidth="4" strokeLinejoin="round" /><path d="M120 36 V62" stroke={GOLD} strokeWidth="3" />
    </Sky>
  ),
  ask: () => (
    <Sky fill="#ecfeff">
      <Bubble x={26} y={20} w={112} h={76} fill={EMERALD} tail={1} /><text x="82" y="80" textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="900" fontSize="62" fill="#fff">?</text>
      <Bubble x={112} y={86} w={104} h={56} fill={GOLD} tail={-1} /><path d="M130 106 H196 M130 122 H178" stroke="#7c4a21" strokeWidth="6" strokeLinecap="round" />
    </Sky>
  ),
  'ask-no': () => <Sky fill="#f1f5f9"><Bubble x={52} y={26} w={136} h={96} fill="#94a3b8" tail={1} /><text x="120" y="98" textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="900" fontSize="72" fill="#fff">?</text><path d="M58 142 L186 22" stroke="#dc2626" strokeWidth="11" strokeLinecap="round" /></Sky>,
  basket: () => (
    <Sky fill="#d1fae5">
      <ellipse cx="120" cy="158" rx="86" ry="9" fill="#86d99a" /><path d="M66 82 Q120 -26 174 82" fill="none" stroke="#7c4a21" strokeWidth="8" />
      <g><circle cx="88" cy="76" r="18" fill="#ef4444" /><circle cx="122" cy="68" r="20" fill="#f97316" /><circle cx="156" cy="77" r="17" fill="#65a30d" /><path d="M88 58 Q90 50 96 48 M122 48 Q124 41 130 40" stroke="#7c4a21" strokeWidth="4" fill="none" strokeLinecap="round" /></g>
      <path d="M52 82 H188 L172 156 H68 Z" fill="#c98a3d" /><path d="M46 78 H194 V94 H46 Z" fill="#a9643a" /><path d="M58 112 H182 M62 132 H178 M88 94 L92 156 M120 94 V156 M152 94 L148 156" stroke="#a9643a" strokeWidth="4" />
      <path d="M120 144 C98 130 101 112 111 111 C116 111 119 115 120 118 C121 115 124 111 129 111 C139 112 142 130 120 144 Z" fill={CREAM} />
    </Sky>
  ),
  scales: () => (
    <Sky fill="#fef3c7">
      <circle cx="120" cy="84" r="72" fill="#fde68a" opacity=".5" /><path d="M116 40 H124 V146 H116 Z" fill={DARK_GOLD} /><path d="M82 146 H158 L166 160 H74 Z" fill={DARK_GOLD} /><path d="M48 48 H192" stroke={GOLD} strokeWidth="9" strokeLinecap="round" /><circle cx="120" cy="42" r="11" fill={GOLD} stroke={DARK_GOLD} strokeWidth="3" />
      {[58, 182].map((x) => <g key={x}><path d={`M${x} 50 L${x - 28} 104 M${x} 50 L${x + 28} 104`} stroke={DARK_GOLD} strokeWidth="2.5" /><path d={`M${x - 34} 104 H${x + 34} Q${x + 28} 130 ${x} 130 Q${x - 28} 130 ${x - 34} 104 Z`} fill={EMERALD} /><path d={`M${x - 34} 104 H${x + 34}`} stroke={GOLD} strokeWidth="5" strokeLinecap="round" /></g>)}
    </Sky>
  ),
  'heart-lock': () => (
    <Sky fill="#0d5a48">
      <Glow r={90} /><path d="M120 158 C44 108 50 40 90 38 C108 37 117 50 120 60 C123 50 132 37 150 38 C190 40 196 108 120 158 Z" fill={GOLD} /><path d="M120 146 C58 104 62 50 92 48 C108 48 116 60 120 72 C124 60 132 48 148 48 C178 50 182 104 120 146 Z" fill="#fff7d6" />
      <path d="M106 84 V74 Q106 60 120 60 Q134 60 134 74 V84" fill="none" stroke={DARK_GOLD} strokeWidth="6" /><rect x="98" y="83" width="44" height="34" rx="6" fill={EMERALD} /><circle cx="120" cy="96" r="5" fill={GOLD} /><path d="M118 98 H122 L124 110 H116 Z" fill={GOLD} />
    </Sky>
  ),
  speech: () => (
    <Sky fill="#fef9c3">
      <Bubble x={34} y={24} w={172} h={98} fill={EMERALD} tail={1} /><path d="M120 108 C84 84 88 52 106 51 C114 51 118 57 120 63 C122 57 126 51 134 51 C152 52 156 84 120 108 Z" fill="#fde68a" /><path d="M54 48 H72 M54 66 H76 M54 84 H70 M168 48 H186 M164 66 H186 M170 84 H186" stroke="#fff" strokeOpacity=".75" strokeWidth="5" strokeLinecap="round" />
    </Sky>
  ),
  dua: () => (
    <Sky fill="#134e63">
      <path d="M0 0 H240 V70 Q120 110 0 70 Z" fill="#0c3a4e" /><Stars /><g className="motion-safe:animate-twinkle" style={{ animationDuration: '5s' }}><path d="M120 -20 L30 180 H210 Z" fill="#fde68a" opacity=".2" /></g><circle cx="120" cy="34" r="18" fill="#fff7d6" opacity=".35" />
      <DuaHands /><path d="M46 180 V160 Q70 148 92 162 L92 180 Z M194 180 V160 Q170 148 148 162 L148 180 Z" fill={EMERALD} />
    </Sky>
  ),
  moon: () => (
    <Night>
      <path d="M130 24 A52 52 0 1 0 166 112 A42 42 0 1 1 130 24 Z" fill="#fde68a" transform="translate(-14 8)" /><Star8 x={150} y={66} r={9} fill={GOLD} stroke="#fff4cf" w={2} />
      <path d="M0 160 Q120 140 240 160 V180 H0 Z" fill="#312e81" />
    </Night>
  ),
  kaabah: () => (
    <Sky fill="#fde9c0">
      <circle cx="120" cy="66" r="82" fill="#fff7d6" opacity=".8" /><path d="M0 128 H240 V180 H0 Z" fill="#f3ead6" /><path d="M0 128 H240 V132 H0 Z" fill={GOLD} /><g fill="none" stroke="#d6c59a" strokeWidth="2.5"><ellipse cx="120" cy="154" rx="82" ry="15" /><ellipse cx="120" cy="154" rx="110" ry="22" /></g>
      <path d="M70 44 L128 34 V152 L70 140 Z" fill="#111827" /><path d="M128 34 L176 46 V138 L128 152 Z" fill="#1f2937" /><path d="M70 62 L128 53 V66 L70 74 Z M128 53 L176 63 V75 L128 66 Z" fill={GOLD} /><path d="M76 68.5 L122 61 M134 61 L170 68" stroke="#7c4a21" strokeWidth="2.5" strokeDasharray="6 4" />
      <path d="M142 94 L160 91 V141.5 L142 146 Z" fill={GOLD} /><path d="M147 99 L155 97.5 V137 L147 139 Z" fill={DARK_GOLD} />
    </Sky>
  ),
  ball: () => <Sky fill="#dbeafe"><Mountain /><ellipse cx="120" cy="154" rx="44" ry="6" fill="#4d9a6a" opacity=".6" /><circle cx="120" cy="100" r="50" fill="#f97316" /><path d="M120 50 V150 M70 100 H170 M84 66 Q106 100 84 134 M156 66 Q134 100 156 134" stroke="#7c2d12" strokeWidth="4" fill="none" /></Sky>,
  road: () => (
    <Sky fill="#0f4c5c">
      <Stars /><Glow y={42} r={56} /><Rays x={120} y={42} from={26} to={42} n={16} /><circle cx="120" cy="42" r="17" fill="#fff7d6" /><path d="M0 92 Q60 76 120 86 T240 82 V180 H0 Z" fill="#17614b" /><path d="M116 84 H124 L172 180 H68 Z" fill="#f6e3b4" /><path d="M120 92 V172" stroke={DARK_GOLD} strokeWidth="5" strokeDasharray="4 13" strokeLinecap="round" />
      {[[46, 130], [194, 130], [78, 104], [162, 104]].map(([x, y], i) => <path key={x} d={`M${x} ${y - (i < 2 ? 44 : 24)} Q${x + (i < 2 ? 9 : 5)} ${y - 16} ${x + (i < 2 ? 6 : 3)} ${y} H${x - (i < 2 ? 6 : 3)} Q${x - (i < 2 ? 9 : 5)} ${y - 16} ${x} ${y - (i < 2 ? 44 : 24)} Z`} fill="#0b4a39" />)}
    </Sky>
  ),
  'day-night': () => (
    <>
      <path d="M0 0 H120 V180 H0 Z" fill="#bae6fd" /><path d="M120 0 H240 V180 H120 Z" fill="#1e1b4b" /><Rays x={60} y={64} from={32} to={44} n={12} /><circle cx="60" cy="64" r="25" fill="#fde047" /><path d="M186 34 A32 32 0 1 0 208 88 A26 26 0 1 1 186 34 Z" fill="#fde68a" />
      {[[140, 28], [150, 100], [224, 30], [136, 66]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.5" fill="#fff" />)}<path d="M0 130 Q60 112 120 126 V180 H0 Z" fill="#86d99a" /><path d="M120 126 Q180 138 240 122 V180 H120 Z" fill="#312e81" /><path d="M120 0 V180" stroke={GOLD} strokeWidth="4" />
      <Dome x={120} y={160} k={0.62} />
    </>
  ),
  home: () => (
    <Sky fill="#bae6fd">
      <circle cx="196" cy="36" r="17" fill="#fde047" /><Mountain /><path d="M66 82 H174 V156 H66 Z" fill={CREAM} /><path d="M50 88 L120 32 L190 88 Z" fill="#b45309" /><path d="M50 88 L120 32 L190 88 L180 88 L120 42 L60 88 Z" fill="#d97706" /><path d="M106 156 V122 Q106 108 120 104 Q134 108 134 122 V156 Z" fill={EMERALD} /><circle cx="128" cy="134" r="2.5" fill={GOLD} />
      <path d="M78 100 H98 V122 H78 Z M142 100 H162 V122 H142 Z" fill="#fde68a" stroke={DARK_GOLD} strokeWidth="3" /><path d="M88 100 V122 M152 100 V122" stroke={DARK_GOLD} strokeWidth="2.5" /><path d="M108 156 H132 L142 180 H98 Z" fill="#f6e3b4" />
    </Sky>
  ),
  lanterns: () => (
    <Night>
      <path d="M-4 36 Q120 76 244 36" stroke={GOLD} strokeWidth="3" fill="none" />
      {[[24, 44], [72, 54], [120, 57], [168, 54], [216, 44]].map(([x, y], i) => <g key={x} transform={`translate(${x} ${y}) scale(${i === 2 ? 1.5 : 1})`}><circle cy="34" r="27" fill="#fde68a" opacity=".26" /><path d="M0 0 V14" stroke={GOLD} strokeWidth="2" /><path d="M-10 17 Q0 4 10 17 Z" fill="#d99a2b" /><path d="M-11 17 H11 L14 28 L9 48 H-9 L-14 28 Z" fill="#fff4cf" stroke="#d99a2b" strokeWidth="2.2" strokeLinejoin="round" /><path d="M0 23 Q6 33 0 41 Q-6 33 0 23 Z" fill="#f59e0b" /></g>)}
      <path d="M0 164 Q120 148 240 164 V180 H0 Z" fill="#312e81" />
    </Night>
  ),
  sun: () => <Sky fill="#bae6fd"><circle cx="120" cy="84" r="76" fill="#fef9c3" opacity=".8" /><Rays x={120} y={84} from={50} to={72} n={20} /><circle cx="120" cy="84" r="41" fill="#fbbf24" /><circle cx="110" cy="74" r="18" fill="#fde68a" /><path d="M0 150 Q60 130 120 146 T240 140 V180 H0 Z" fill="#86d99a" /></Sky>,
  heart: () => <Sky fill="#fff1f2"><Rays x={120} y={88} from={78} to={94} n={20} /><path d="M120 154 C44 104 50 38 90 36 C108 35 117 48 120 58 C123 48 132 35 150 36 C190 38 196 104 120 154 Z" fill="#e11d48" /><path d="M70 74 Q72 52 92 50" stroke="#fda4af" strokeWidth="9" fill="none" strokeLinecap="round" /><Star8 x={122} y={92} r={15} stroke="#ffe4e6" w={4} /></Sky>,
  'dawn-clock': () => (
    <>
      <rect width="240" height="180" fill="#312e81" /><path d="M0 90 H240 V180 H0 Z" fill="#b4538a" /><path d="M0 124 H240 V180 H0 Z" fill="#fdba74" /><circle cx="120" cy="156" r="40" fill="#fff3b0" opacity=".8" /><path d="M0 152 Q120 134 240 152 V180 H0 Z" fill="#5b2a5c" /><path d="M34 26 A16 16 0 1 0 45 53 A13 13 0 1 1 34 26 Z" fill="#fde68a" />
      <circle cx="84" cy="42" r="14" fill={DARK_GOLD} /><circle cx="156" cy="42" r="14" fill={DARK_GOLD} /><path d="M88 132 L76 148 M152 132 L164 148" stroke={DARK_GOLD} strokeWidth="8" strokeLinecap="round" /><circle cx="120" cy="92" r="52" fill={GOLD} /><circle cx="120" cy="92" r="42" fill={CREAM} /><path d="M120 92 V62 M120 92 L131 111" stroke="#1f3b33" strokeWidth="6" strokeLinecap="round" /><circle cx="120" cy="92" r="5" fill="#1f3b33" /><g stroke={DARK_GOLD} strokeWidth="4" strokeLinecap="round"><path d="M120 55 V59 M120 125 V129 M83 92 H87 M153 92 H157" /></g>
    </>
  ),
  adhan: () => (
    <Sky fill="#fde9c0">
      <circle cx="120" cy="92" r="74" fill="#fff7d6" /><path d="M0 146 Q120 126 240 146 V180 H0 Z" fill="#86d99a" /><path d="M106 156 V70 H134 V156 Z" fill={CREAM} stroke={GOLD} strokeWidth="2.5" /><path d="M96 82 H144 V92 H96 Z" fill={GOLD} /><path d="M104 70 Q104 48 120 34 Q136 48 136 70 Z" fill={EMERALD} /><path d="M120 34 V24" stroke={GOLD} strokeWidth="3.5" /><path d="M123 10 A7.5 7.5 0 1 0 123 23 A6 6 0 1 1 123 10 Z" fill={DARK_GOLD} /><path d="M114 118 V108 Q120 100 126 108 V118 Z M114 146 V134 Q120 126 126 134 V146 Z" fill={EMERALD} />
      <g fill="none" stroke="#b45309" strokeWidth="6" strokeLinecap="round">{[24, 44, 64].map((r) => <path key={r} d={`M${84 - r * 0.7} ${66 - r * 0.5} Q${72 - r} 82 ${84 - r * 0.7} ${98 + r * 0.5} M${156 + r * 0.7} ${66 - r * 0.5} Q${168 + r} 82 ${156 + r * 0.7} ${98 + r * 0.5}`} opacity={1.15 - r / 90} />)}</g>
    </Sky>
  ),
  door: () => (
    <Sky fill="#e2e8f0">
      <path d="M0 150 H240 V180 H0 Z" fill="#b6c2d1" /><path d="M70 22 H158 V152 H70 Z" fill="#7c4a21" /><path d="M78 30 H150 V152 H78 Z" fill="#bae6fd" /><path d="M78 124 Q114 108 150 122 V152 H78 Z" fill="#86d99a" /><circle cx="132" cy="54" r="11" fill="#fde047" /><path d="M78 30 L112 44 V166 L78 152 Z" fill="#b06a38" /><path d="M85 48 L105 56 V94 L85 88 Z M85 102 L105 108 V146 L85 138 Z" fill="#92502a" /><circle cx="106" cy="102" r="4" fill={GOLD} />
      <path d="M136 104 H206 M186 84 L208 104 L186 124" stroke="#15803d" strokeWidth="12" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Sky>
  ),
  shield: () => (
    <Night><Glow r={88} /><Rays x={120} y={90} from={78} to={96} n={22} /><Shield x={120} y={92} k={1.12}><path d="M66 34 A21 21 0 1 0 79 71 A17 17 0 1 1 66 34 Z" fill="#fde68a" /><Star8 x={74} y={52} r={4.5} fill="#fde68a" stroke="#fde68a" w={1} /></Shield></Night>
  ),
  'three-surahs': () => (
    <Sky fill="#0d5a48">
      <Glow r={92} />{[[43, 96, -6, 'النَّاس'], [197, 96, 6, 'الْإِخْلَاص'], [120, 86, 0, 'الْفَلَق']].map(([x, y, r, name]) => <g key={name} transform={`rotate(${r} ${x} ${y})`}><rect x={Number(x) - 36} y={Number(y) - 56} width="72" height="112" rx="9" fill={CREAM} stroke={GOLD} strokeWidth="4" /><rect x={Number(x) - 30} y={Number(y) - 49} width="60" height="30" rx="5" fill={EMERALD} /><text x={x} y={Number(y) - 27} textAnchor="middle" direction="rtl" lang="ar" fontFamily="Amiri, serif" fontSize="19" fill="#fde68a">{name}</text><path d={`M${Number(x) - 26} ${Number(y) - 4} H${Number(x) + 26} M${Number(x) - 26} ${Number(y) + 11} H${Number(x) + 26} M${Number(x) - 26} ${Number(y) + 26} H${Number(x) + 26} M${Number(x) - 14} ${Number(y) + 41} H${Number(x) + 14}`} stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" /></g>)}
    </Sky>
  ),
  charm: () => <Sky fill="#f3e8ff"><Charm /></Sky>,
  'charm-no': () => <Sky fill="#f3e8ff"><Charm /><No r={72} /></Sky>,
  stars: () => <Sky fill="#e0e7ff"><StarSigns /></Sky>,
  'stars-no': () => <Sky fill="#e0e7ff"><StarSigns /><No r={72} /></Sky>,
  wall: () => (
    <Sky fill="#fde9c0">
      <circle cx="190" cy="38" r="18" fill="#fbbf24" /><path d="M0 156 H240 V180 H0 Z" fill="#86d99a" />
      {[0, 1, 2, 3].flatMap((r) => [-1, 0, 1, 2, 3].map((c) => { const x = 18 + c * 52 + (r % 2 ? 26 : 0); const [a, b] = [Math.max(x, 18), Math.min(x + 49, 222)]; return b - a > 6 && <rect key={`${r}${c}`} x={a} y={56 + r * 26} width={b - a} height="23" rx="3" fill={(r + c) % 3 ? '#c2703a' : '#d98a4e'} />; }))}
      <path d="M14 48 H226 V57 H14 Z" fill="#92502a" /><path d="M120 142 C88 122 92 96 107 95 C114 95 118 101 120 106 C122 101 126 95 133 95 C148 96 152 122 120 142 Z" fill={EMERALD} stroke={CREAM} strokeWidth="4" />
    </Sky>
  ),
  globe: () => (
    <Night>
      <Glow r={90} /><circle cx="120" cy="90" r="60" fill="#0284c7" /><path d="M84 48 Q104 34 124 42 Q130 56 112 64 Q108 80 90 80 Q72 78 70 62 Z M142 58 Q164 56 172 74 Q178 94 164 104 Q146 102 142 86 Q132 72 142 58 Z M92 100 Q112 94 120 108 Q118 128 104 138 Q90 130 86 114 Z" fill="#4ade80" /><circle cx="120" cy="90" r="60" fill="none" stroke="#7dd3fc" strokeWidth="4" />
      <g fill="#fde68a">{[0, 60, 120, 180, 240, 300].map((r) => <path key={r} d="M120 10 L123.5 17 L131 18 L125.5 23 L127 31 L120 27 L113 31 L114.5 23 L109 18 L116.5 17 Z" transform={`rotate(${r} 120 90)`} />)}</g>
    </Night>
  ),
  crown: () => (
    <Sky fill="#fef3c7">
      <circle cx="120" cy="62" r="60" fill="#fde68a" opacity=".6" /><path d="M76 84 L68 34 L96 58 L120 22 L144 58 L172 34 L164 84 Z" fill={GOLD} stroke={DARK_GOLD} strokeWidth="4" strokeLinejoin="round" /><path d="M76 78 H164 V94 H76 Z" fill={DARK_GOLD} />{[92, 120, 148].map((x, i) => <circle key={x} cx={x} cy="86" r="5" fill={i === 1 ? '#dc2626' : '#0284c7'} />)}<circle cx="68" cy="32" r="6" fill="#dc2626" /><circle cx="120" cy="20" r="6" fill="#0284c7" /><circle cx="172" cy="32" r="6" fill="#dc2626" />
      <path d="M66 116 H174 L200 166 H40 Z" fill="#9f1239" /><path d="M72 121 H168 L189 160 H51 Z" fill="none" stroke={GOLD} strokeWidth="3" /><path d="M104 154 L108 136 Q112 129 120 125 Q128 129 132 136 L136 154 Z" fill={EMERALD} stroke={GOLD} strokeWidth="2" />
    </Sky>
  ),
  learn: () => (
    <Sky fill="#0d5a48">
      <Glow y={70} r={86} /><path d="M120 24 Q148 26 148 54 Q146 68 134 76 V90 H106 V76 Q94 68 92 54 Q92 26 120 24 Z" fill="#fff7d6" stroke={GOLD} strokeWidth="4" /><path d="M120 86 V60 M110 52 L120 62 L130 52" stroke="#f59e0b" strokeWidth="4" fill="none" strokeLinecap="round" /><path d="M107 94 H133 M111 102 H129" stroke={GOLD} strokeWidth="5" strokeLinecap="round" />
      <path d="M120 122 Q86 98 40 110 V166 Q86 154 120 174 Q154 154 200 166 V110 Q154 98 120 122 Z" fill={DARK_GOLD} /><path d="M120 122 Q88 102 47 113 V158 Q88 148 120 167 Q152 148 193 158 V113 Q152 102 120 122 Z" fill={CREAM} /><path d="M120 122 V167" stroke="#d6c59a" strokeWidth="3" /><g stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" fill="none">{[0, 13].map((y) => <path key={y} d={`M58 ${124 + y} Q86 ${119 + y} 108 ${130 + y} M182 ${124 + y} Q154 ${119 + y} 132 ${130 + y}`} />)}</g>
    </Sky>
  ),
  'water-plant': () => (
    <Sky fill="#e0f2fe">
      <circle cx="42" cy="34" r="16" fill="#fde047" /><path d="M0 142 Q120 122 240 142 V180 H0 Z" fill="#b7793b" /><path d="M0 142 Q120 122 240 142 V150 Q120 130 0 150 Z" fill="#86d99a" /><path d="M86 140 Q88 112 84 92" stroke="#15803d" strokeWidth="7" fill="none" strokeLinecap="round" /><path d="M85 112 Q50 112 44 84 Q76 80 85 112 Z M85 100 Q92 66 124 66 Q124 98 85 100 Z" fill="#22c55e" /><path d="M84 94 Q72 74 84 58 Q98 74 84 94 Z" fill="#4ade80" />
      <path d="M154 40 H206 L200 88 H160 Z" fill={EMERALD} /><path d="M154 40 H206 V48 H154 Z" fill={GOLD} /><path d="M204 50 Q230 54 224 74 Q218 86 202 82" fill="none" stroke={EMERALD} strokeWidth="7" /><path d="M160 78 L128 56 L122 64 L158 88 Z" fill={EMERALD} /><path d="M118 52 L132 60 L124 72 L112 62 Z" fill={GOLD} /><Drop x={112} y={84} delay={0} /><Drop x={100} y={104} delay={0.6} /><Drop x={120} y={108} delay={1} />
    </Sky>
  ),
  'tree-whole': () => <Sky fill="#bae6fd"><circle cx="120" cy="62" r="78" fill="#fef9c3" opacity=".75" /><path d="M0 138 Q120 116 240 138 V180 H0 Z" fill="#86d99a" /><GoodTree /></Sky>,
  'tree-roots': () => <Sky fill="#bae6fd"><path d="M0 134 H240 V180 H0 Z" fill="#6b3f1d" /><path d="M0 128 Q120 122 240 128 V138 H0 Z" fill="#4d9a5b" /><g className="motion-safe:animate-twinkle" style={{ animationDuration: '4s' }}><ellipse cx="120" cy="156" rx="92" ry="22" fill="#fde68a" opacity=".3" /></g><GoodTree roots /></Sky>,
  'tree-sky': () => <Sky fill="#7dd3fc"><circle cx="120" cy="20" r="64" fill="#fef9c3" opacity=".7" /><Rays x={120} y={10} from={48} to={70} n={18} /><path d="M0 168 Q120 154 240 168 V180 H0 Z" fill="#86d99a" /><g transform="translate(-14 22) scale(1.12)"><GoodTree sky /></g></Sky>,
  jokes: () => <Sky fill="#f1f5f9"><Bubble x={34} y={30} w={172} h={90} fill="#94a3b8" tail={1} /><text x="120" y="88" textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="900" fontSize="40" fill="#fff">ha ha</text><path d="M52 142 L190 20" stroke="#dc2626" strokeWidth="11" strokeLinecap="round" /></Sky>,
  statue: () => (
    <Sky fill="#fde9c0">
      <path d="M0 158 H240 V180 H0 Z" fill="#cbb27a" /><path d="M28 40 H212 V160 H28 Z" fill="#7c4a21" /><path d="M38 60 H202 V152 H38 Z" fill="#d9f0f5" /><path d="M20 30 H220 L212 62 H28 Z" fill={EMERALD} />{[0, 1, 2, 3, 4, 5].map((i) => i % 2 === 0 && <path key={i} d={`M${20 + i * 33.3} 30 H${53.3 + i * 33.3} L${59 + i * 30.7} 62 H${28 + i * 30.7} Z`} fill={CREAM} />)}
      <path d="M92 134 H148 V152 H92 Z" fill="#94a3b8" /><path d="M86 130 H154 V138 H86 Z" fill="#64748b" /><path d="M102 130 L108 84 Q120 68 132 84 L138 130 Z" fill="#a8b4c2" /><path d="M108 84 Q120 68 132 84 L130 92 Q120 82 110 92 Z M106 106 H134 M104 118 H136" fill="#7b8a9c" stroke="#7b8a9c" strokeWidth="3" />
      <path d="M48 140 V72 L66 66" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" opacity=".8" /><path d="M160 112 H190 V132 H160 Z" fill={GOLD} /><text x="175" y="127" textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="900" fontSize="15" fill="#7c2d12">$20</text>
    </Sky>
  ),
  phone: () => (
    <Sky fill="#fef3c7">
      <Phone><path d="M110 118 V74 H130 V118 Z" fill={CREAM} stroke={GOLD} strokeWidth="2" /><path d="M108 74 Q109 60 120 50 Q131 60 132 74 Z" fill={EMERALD} /><path d="M83 118 Q120 108 157 118 V152 H83 Z" fill="#86d99a" /><circle cx="120" cy="92" r="21" fill="#0f172a" opacity=".72" /><path d="M113 81 L131 92 L113 103 Z" fill="#fff" /></Phone>
      <g fontFamily="Nunito, sans-serif" fontWeight="900" fontSize="22" fill="#b45309"><text x="16" y="66" transform="rotate(-14 34 60)">ha ha</text><text x="174" y="52" transform="rotate(12 200 46)">ha ha</text><text x="176" y="128" transform="rotate(-10 200 122)">ha</text></g>
    </Sky>
  ),
  choose: () => (
    <Sky fill="#bae6fd">
      <circle cx="190" cy="40" r="17" fill="#fde047" /><g fill="#fff" opacity=".9"><ellipse cx="40" cy="34" rx="26" ry="8" /><ellipse cx="54" cy="28" rx="15" ry="9" /></g><path d="M0 102 Q60 80 120 96 T240 90 V180 H0 Z" fill="#a8d08d" /><path d="M0 116 Q80 100 160 112 T240 108 V180 H0 Z" fill="#7fbf7a" />
      <path d="M88 180 Q98 146 62 126 Q36 112 30 102 L44 100 Q56 112 84 122 Q112 134 118 148 Q126 134 154 122 Q180 112 190 98 L206 102 Q198 116 172 128 Q138 146 146 180 Z" fill="#f6e3b4" stroke="#c79a4b" strokeWidth="2.5" />
      <path d="M114 142 V38 H124 V142 Z" fill="#7c4a21" /><path d="M119 28 L127 38 H111 Z" fill={GOLD} /><path d="M124 48 H176 L190 60 L176 72 H124 Z" fill={EMERALD} /><path d="M114 78 H64 L50 90 L64 102 H114 Z" fill={GOLD} />
      <path d="M143 60 L151 67 L166 53" stroke="#fff" strokeWidth="5.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /><text x="86" y="98" textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="900" fontSize="22" fill="#7c2d12">?</text>
    </Sky>
  ),
};

/** A drawing of this course, or one that the Wudu Course already has. */
export const IslamPicture = ({ id, className = '' }: { id: string; className?: string }) => (PICTURES[id]
  ? <svg aria-hidden viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice" className={`block h-full w-full ${className}`}>{PICTURES[id]()}</svg>
  : <WuduPicture id={id} className={className} />);
