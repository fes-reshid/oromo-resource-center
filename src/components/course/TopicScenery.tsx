import type { Scene } from '@/content/course-topics';

// The painted background of a topic. Plain SVG shapes, no people or animals.

export const SCENES: Record<Scene, { sky: string; ground: string; road: string; roadEdge: string; ink: string; button: string }> = {
  garden: { sky: 'from-sky-300 to-sky-100', ground: 'from-lime-300 via-green-300 to-emerald-400', road: '#f6e3b4', roadEdge: '#c79a4b', ink: 'text-emerald-950', button: 'bg-emerald-600' },
  dawn: { sky: 'from-violet-300 via-rose-200 to-amber-100', ground: 'from-amber-100 via-orange-200 to-amber-300', road: '#fff6df', roadEdge: '#c98a3d', ink: 'text-amber-950', button: 'bg-orange-600' },
  gate: { sky: 'from-emerald-500 via-emerald-200 to-amber-100', ground: 'from-emerald-100 via-teal-100 to-emerald-300', road: '#fff4d6', roadEdge: '#b7791f', ink: 'text-emerald-950', button: 'bg-rose-700' },
  mountains: { sky: 'from-sky-400 to-cyan-100', ground: 'from-teal-200 via-teal-300 to-emerald-500', road: '#f1ead8', roadEdge: '#8d7a55', ink: 'text-teal-950', button: 'bg-teal-700' },
  sea: { sky: 'from-cyan-400 to-sky-100', ground: 'from-cyan-200 via-sky-300 to-blue-500', road: '#fdeec4', roadEdge: '#b98a3e', ink: 'text-sky-950', button: 'bg-blue-700' },
  oasis: { sky: 'from-teal-500 via-cyan-200 to-amber-100', ground: 'from-amber-200 via-yellow-300 to-amber-400', road: '#fffaf0', roadEdge: '#b7791f', ink: 'text-amber-950', button: 'bg-cyan-800' },
  orchard: { sky: 'from-fuchsia-300 via-orange-200 to-yellow-100', ground: 'from-yellow-200 via-lime-300 to-green-500', road: '#fff4d6', roadEdge: '#a06a34', ink: 'text-green-950', button: 'bg-fuchsia-800' },
  fountain: { sky: 'from-sky-400 via-cyan-200 to-amber-100', ground: 'from-cyan-100 via-teal-200 to-emerald-300', road: '#fff4d6', roadEdge: '#b7791f', ink: 'text-teal-950', button: 'bg-teal-700' },
  rain: { sky: 'from-slate-400 via-sky-200 to-sky-100', ground: 'from-lime-200 via-green-300 to-emerald-500', road: '#f3ecd6', roadEdge: '#8d7a55', ink: 'text-emerald-950', button: 'bg-sky-700' },
  waterfall: { sky: 'from-teal-500 via-cyan-200 to-cyan-50', ground: 'from-cyan-200 via-teal-300 to-teal-600', road: '#f1ead8', roadEdge: '#7a6a48', ink: 'text-teal-950', button: 'bg-cyan-800' },
  river: { sky: 'from-sky-300 via-amber-100 to-orange-100', ground: 'from-lime-300 via-green-300 to-emerald-500', road: '#f6e3b4', roadEdge: '#a97e3a', ink: 'text-emerald-950', button: 'bg-emerald-700' },
  well: { sky: 'from-orange-300 via-amber-200 to-yellow-50', ground: 'from-amber-200 via-yellow-200 to-orange-300', road: '#fffaf0', roadEdge: '#b7791f', ink: 'text-amber-950', button: 'bg-amber-700' },
  lake: { sky: 'from-indigo-950 via-violet-700 to-rose-300', ground: 'from-blue-900 via-sky-800 to-teal-700', road: '#e9d9a8', roadEdge: '#a77f2f', ink: 'text-white', button: 'bg-violet-700' },
  sunrise: { sky: 'from-rose-300 via-orange-200 to-amber-100', ground: 'from-amber-200 via-lime-200 to-green-400', road: '#fff6df', roadEdge: '#c98a3d', ink: 'text-emerald-950', button: 'bg-orange-700' },
  library: { sky: 'from-amber-300 via-orange-100 to-yellow-50', ground: 'from-amber-100 via-orange-200 to-amber-400', road: '#fffaf0', roadEdge: '#8a5527', ink: 'text-amber-950', button: 'bg-emerald-700' },
  makkah: { sky: 'from-sky-500 via-sky-200 to-amber-100', ground: 'from-stone-100 via-amber-100 to-amber-200', road: '#fffdf6', roadEdge: '#b7791f', ink: 'text-stone-900', button: 'bg-stone-800' },
  madinah: { sky: 'from-teal-500 via-emerald-200 to-amber-100', ground: 'from-emerald-100 via-lime-200 to-emerald-400', road: '#fff4d6', roadEdge: '#b7791f', ink: 'text-emerald-950', button: 'bg-emerald-700' },
  lamps: { sky: 'from-[#15123f] via-[#3a1c5f] to-[#c75a6a]', ground: 'from-[#3a1c5f] via-[#2a1a58] to-[#15123f]', road: '#f3dfae', roadEdge: '#a77f2f', ink: 'text-white', button: 'bg-fuchsia-800' },
  pavilion: { sky: 'from-rose-300 via-pink-100 to-amber-50', ground: 'from-emerald-200 via-lime-200 to-emerald-400', road: '#fff4d6', roadEdge: '#b7791f', ink: 'text-emerald-950', button: 'bg-pink-800' },
  bridge: { sky: 'from-indigo-400 via-sky-200 to-amber-100', ground: 'from-sky-200 via-indigo-200 to-indigo-400', road: '#fff4d6', roadEdge: '#8a6a3a', ink: 'text-indigo-950', button: 'bg-indigo-800' },
  tree: { sky: 'from-sky-400 via-cyan-100 to-lime-50', ground: 'from-lime-200 via-green-300 to-emerald-500', road: '#f6e3b4', roadEdge: '#a06a34', ink: 'text-emerald-950', button: 'bg-green-800' },
};

const Mosque = ({ fill }: { fill: string }) => (
  <g fill={fill}>
    <rect x="140" y="76" width="120" height="44" />
    <path d="M160 76 C160 40 190 38 200 20 C210 38 240 40 240 76 Z" />
    <rect x="112" y="36" width="12" height="84" /><path d="M110 36 L118 16 L126 36 Z" />
    <rect x="276" y="36" width="12" height="84" /><path d="M274 36 L282 16 L290 36 Z" />
  </g>
);

const Cypress = ({ x, y, h }: { x: number; y: number; h: number }) => (
  <path d={`M${x} ${y - h} Q${x + h * 0.17} ${y - h * 0.42} ${x + h * 0.1} ${y} H${x - h * 0.1} Q${x - h * 0.17} ${y - h * 0.42} ${x} ${y - h} Z`} fill="#0f5a45" />
);

const Roses = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-15 6 Q-17 -7 -6 -8 Q0 -15 7 -8 Q17 -7 15 6 Z" fill="#2f855a" />
    {[[-9, -2, '#fb7185'], [0, -7, '#fda4af'], [9, -2, '#fb7185'], [-2, 1, '#fff1f2']].map(([cx, cy, fill]) => <circle key={`${cx}`} cx={cx} cy={cy} r="2.7" fill={`${fill}`} />)}
  </g>
);

// Nine gold stars around the gate, one for each condition.
const GATE_STARS = [[157, 99], [157, 83], [160, 66], [174, 48], [200, 31], [226, 48], [240, 66], [243, 83], [243, 99]];

export const Horizon = ({ scene }: { scene: Scene }) => (
  <svg aria-hidden viewBox="0 0 400 120" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
    {scene === 'garden' && (
      <>
        <circle cx="345" cy="30" r="17" fill="#fde047" />
        <g fill="#fff" opacity=".85"><ellipse cx="70" cy="28" rx="26" ry="8" /><ellipse cx="88" cy="22" rx="16" ry="9" /></g>
        <path d="M0 120 V92 Q90 58 190 90 T400 80 V120 Z" fill="#86d99a" />
        <path d="M0 120 V106 Q120 84 240 106 T400 102 V120 Z" fill="#bef264" />
      </>
    )}
    {scene === 'dawn' && (
      <>
        <circle cx="200" cy="88" r="46" fill="#fff3c4" />
        <Mosque fill="#a8573a" />
        <path d="M0 120 V108 Q200 94 400 108 V120 Z" fill="#fef3c7" />
      </>
    )}
    {scene === 'gate' && (
      <>
        <circle cx="200" cy="66" r="72" fill="#fff7d6" opacity=".75" />
        <g fill="#fff" opacity=".8"><ellipse cx="86" cy="26" rx="22" ry="6" /><ellipse cx="100" cy="21" rx="13" ry="7" /><ellipse cx="312" cy="36" rx="18" ry="5" /></g>
        <path d="M0 120 V84 Q70 62 150 82 T300 76 T400 80 V120 Z" fill="#8fd3a8" />
        {[[30, 104, 58], [58, 104, 44], [342, 104, 44], [370, 104, 58]].map(([x, y, h]) => <Cypress key={x} x={x} y={y} h={h} />)}
        <path d="M0 114 V86 H400 V114 Z" fill="#fbecc6" /><path d="M0 82 H400 V88 H0 Z" fill="#d99a2b" />
        {[16, 40, 64, 88, 112, 288, 312, 336, 360, 384].map((x) => <path key={x} d={`M${x - 6} 112 V100 Q${x - 6} 95 ${x} 92 Q${x + 6} 95 ${x + 6} 100 V112 Z`} fill="#0f6a54" opacity=".8" />)}
        <path d="M142 114 V24 H258 V114 Z" fill="#0b4a39" /><path d="M147 114 V29 H253 V114 Z" fill="#0f6a54" />
        <path d="M138 25 V20 H262 V25 Z" fill="#e7b84f" /><path d="M147 20 L153 10 L159 20 Z M194 20 L200 8 L206 20 Z M241 20 L247 10 L253 20 Z" fill="#e7b84f" />
        <path d="M165 114 V72 C165 54 192 54 200 38 C208 54 235 54 235 72 V114 Z" fill="#e7b84f" />
        <path d="M169 114 V73 C169 58 194 57 200 45 C206 57 231 58 231 73 V114 Z" fill="#fffbe8" />
        <path d="M169 100 Q200 90 231 100 V114 H169 Z" fill="#a7e0b8" />
        <path d="M169 114 V73 Q170 66 177 63 V108 Z M231 114 V73 Q230 66 223 63 V108 Z" fill="#92502a" />
        {GATE_STARS.map(([x, y]) => <path key={`${x}-${y}`} d={`M${x} ${y - 5.4} L${x + 1.6} ${y - 1.6} L${x + 5.4} ${y} L${x + 1.6} ${y + 1.6} L${x} ${y + 5.4} L${x - 1.6} ${y + 1.6} L${x - 5.4} ${y} L${x - 1.6} ${y - 1.6} Z`} fill="#fde68a" />)}
        <path d="M0 120 V112 Q200 104 400 112 V120 Z" fill="#d1fae5" />
        <path d="M195 95 H205 L208.75 112 V120 H191.25 V112 Z" fill="#b7791f" /><path d="M196.3 95 H203.7 L207 112 V120 H193 V112 Z" fill="#fff4d6" />
        <Roses x={122} y={107} /><Roses x={278} y={107} /><Roses x={76} y={109} /><Roses x={324} y={109} />
      </>
    )}
    {scene === 'pavilion' && (
      <>
        <circle cx="200" cy="62" r="70" fill="#fff7d6" opacity=".8" />
        <g fill="#fff" opacity=".85"><ellipse cx="82" cy="28" rx="22" ry="6" /><ellipse cx="95" cy="23" rx="13" ry="7" /><ellipse cx="318" cy="38" rx="19" ry="5" /><ellipse cx="308" cy="34" rx="10" ry="5" /></g>
        <path d="M0 120 V86 Q66 64 146 84 T296 78 T400 84 V120 Z" fill="#9ad8ae" />
        {[[22, 107, 62], [48, 107, 46], [352, 107, 46], [378, 107, 62]].map(([x, y, h]) => <Cypress key={x} x={x} y={y} h={h} />)}
        <path d="M148 53 C146 30 192 31 200 9 C208 31 254 30 252 53 Z" fill="#0f766e" /><path d="M172 53 C172 36 197 32 200 9 C203 32 228 36 228 53" fill="none" stroke="#5eead4" strokeWidth="1.4" opacity=".7" />
        <path d="M200 10 V2" stroke="#d99a2b" strokeWidth="1.8" /><circle cx="200" cy="2.500" r="2.2" fill="#e7b84f" />
        <path d="M140 60 L146 52 H254 L260 60 Z" fill="#e7b84f" /><path d="M146 60 H254 V104 H247 V80 Q247 70 235 66 Q223 70 223 80 V104 H216 V78 Q216 66 200 61 Q184 66 184 78 V104 H177 V80 Q177 70 165 66 Q153 70 153 80 V104 H146 Z" fill="#fffaf0" stroke="#e2c584" strokeWidth=".8" />
        {[[165, 66, 10], [200, 61, 12], [235, 66, 10]].map(([x, y, d]) => <g key={x}><path d={`M${x} ${y} V${y + d}`} stroke="#b7791f" strokeWidth=".9" /><circle cx={x} cy={y + d + 5} r="8" fill="#fde68a" opacity=".55" /><path d={`M${x - 3} ${y + d} H${x + 3} L${x + 4.4} ${y + d + 4} L${x + 2.8} ${y + d + 9.500} H${x - 2.8} L${x - 4.4} ${y + d + 4} Z`} fill="#fbbf24" stroke="#b7791f" strokeWidth=".9" /></g>)}
        <path d="M138 104 H262 V108 H138 Z" fill="#f3dc9d" /><path d="M130 108 H270 V112 H130 Z" fill="#e7c878" />
        <path d="M0 120 V113 Q100 106 200 112 T400 113 V120 Z" fill="#c9f0c4" />
        <path d="M193 112 H207 L212 120 H188 Z" fill="#fff4d6" />
        <Roses x={112} y={108} /><Roses x={288} y={108} /><Roses x={74} y={111} /><Roses x={326} y={111} />
      </>
    )}
    {scene === 'mountains' && (
      <>
        <path d="M-20 120 L70 24 L160 120 Z" fill="#5d8d99" /><path d="M70 24 L50 46 L62 42 L70 51 L80 42 L90 45 Z" fill="#fff" />
        <path d="M230 120 L330 14 L430 120 Z" fill="#4c7c8b" /><path d="M330 14 L308 38 L320 34 L330 45 L341 34 L353 38 Z" fill="#fff" />
        <path d="M110 120 L205 44 L300 120 Z" fill="#7fb0b2" /><path d="M205 44 L186 60 L197 57 L205 66 L214 57 L225 60 Z" fill="#fff" />
        <path d="M0 120 V112 Q200 98 400 112 V120 Z" fill="#99f6e4" />
      </>
    )}
    {scene === 'sea' && (
      <>
        <circle cx="70" cy="30" r="16" fill="#fff3a8" />
        <path d="M0 120 V84 H400 V120 Z" fill="#38a9d8" />
        <path d="M255 86 Q310 52 372 86 Z" fill="#7cc06a" /><path d="M245 88 Q312 78 384 88 Z" fill="#f3dc9d" />
        <path d="M120 84 V48 L152 80 Z" fill="#fff" /><path d="M116 84 V56 L94 80 Z" fill="#fde68a" /><path d="M88 84 H158 L146 98 H100 Z" fill="#92502a" />
        <path d="M0 106 Q25 98 50 106 T100 106 T150 106 T200 106 T250 106 T300 106 T350 106 T400 106 V120 H0 Z" fill="#a5e3f5" />
      </>
    )}
    {scene === 'oasis' && (
      <>
        <circle cx="318" cy="26" r="15" fill="#fff7cc" />
        <path d="M0 120 V84 Q70 52 150 78 T300 66 T400 76 V120 Z" fill="#efc36a" />
        <path d="M0 120 V98 Q110 70 230 96 T400 88 V120 Z" fill="#e2a94a" />
        <path d="M150 78 Q196 88 230 96 Q180 92 128 84 Z" fill="#c98a35" opacity=".5" />
        <ellipse cx="104" cy="110" rx="62" ry="9" fill="#1d9aa8" /><path d="M58 108 Q104 101 150 108" stroke="#a5f3fc" strokeWidth="1.6" fill="none" />
        {[[52, 104, 1], [150, 106, 0.8], [30, 110, 0.7]].map(([x, y, k]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
            <path d="M-2 0 Q-5 -24 2 -46 L5 -46 Q0 -22 3 0 Z" fill="#7c4a21" />
            <path d="M3 -46 Q-12 -60 -26 -46 Q-10 -52 3 -46 Q-10 -46 -18 -30 Q-6 -42 3 -46 Q18 -60 32 -46 Q16 -52 3 -46 Q16 -46 24 -30 Q12 -42 3 -46 Z" fill="#2f855a" stroke="#2f855a" strokeWidth="2.6" strokeLinejoin="round" />
          </g>
        ))}
      </>
    )}
    {scene === 'orchard' && (
      <>
        <circle cx="205" cy="76" r="30" fill="#fb923c" />
        <path d="M0 120 V88 Q110 56 230 90 T400 78 V120 Z" fill="#84b34c" />
        {[40, 84, 128, 290, 334, 378].map((x, i) => (
          <g key={x}><rect x={x - 2} y={82 - (i % 2) * 4} width="4" height="18" fill="#7c4a21" /><circle cx={x} cy={76 - (i % 2) * 4} r="13" fill="#3f7d2c" /><circle cx={x - 5} cy={73 - (i % 2) * 4} r="2.5" fill="#f97316" /><circle cx={x + 5} cy={79 - (i % 2) * 4} r="2.5" fill="#f97316" /></g>
        ))}
        <path d="M0 120 V108 Q200 92 400 108 V120 Z" fill="#fef08a" />
      </>
    )}
    {scene === 'fountain' && (
      <>
        <circle cx="318" cy="22" r="13" fill="#fff3a8" />
        <path d="M0 98 V46 H400 V98 Z" fill="#fbecc6" /><path d="M0 41 H400 V48 H0 Z" fill="#d99a2b" /><path d="M0 48 H400 V50.5 H0 Z" fill="#fff7dc" />
        {[24, 68, 112, 156, 200, 244, 288, 332, 376].map((x) => (
          <g key={x}><path d={`M${x - 16} 98 V72 Q${x - 16} 60 ${x} 53 Q${x + 16} 60 ${x + 16} 72 V98 Z`} fill="#0f766e" /><path d={`M${x - 12} 98 V73 Q${x - 12} 63 ${x} 57 Q${x + 12} 63 ${x + 12} 73 V98 Z`} fill="#5fc3b4" /><path d={`M${x} 57 V67`} stroke="#b7791f" /><path d={`M${x - 2.5} 67 H${x + 2.5} L${x + 1.8} 73 H${x - 1.8} Z`} fill="#fde68a" /></g>
        ))}
        <path d="M0 97 H400 V120 H0 Z" fill="#d3f1ea" /><path d="M0 104 H400 M0 112 H400" stroke="#9ed8cb" strokeWidth=".8" />
        <g fill="none" stroke="#7dd3fc" strokeWidth="2.2" strokeLinecap="round"><path d="M200 52 Q184 40 178 72 M200 52 Q216 40 222 72 M200 52 Q192 38 187 70 M200 52 Q208 38 213 70" /><path d="M178 78 Q160 74 156 102 M222 78 Q240 74 244 102 M186 80 Q174 80 171 104 M214 80 Q226 80 229 104" strokeWidth="1.9" /></g>
        <path d="M196 54 H204 V74 H196 Z M194 78 H206 L209 104 H191 Z" fill="#cda85b" /><path d="M172 72 Q200 78 228 72 Q222 84 200 84 Q178 84 172 72 Z" fill="#e7c77d" /><ellipse cx="200" cy="72" rx="28" ry="3.6" fill="#38bdf8" /><circle cx="200" cy="52" r="3.4" fill="#e7b84f" />
        <path d="M138 102 Q200 112 262 102 L256 114 Q200 124 144 114 Z" fill="#e7c77d" /><ellipse cx="200" cy="102" rx="62" ry="7.5" fill="#cda85b" /><ellipse cx="200" cy="102" rx="57" ry="6" fill="#38bdf8" /><path d="M160 102 Q170 99.5 180 102 T200 102 M206 104 Q216 101.5 226 104 T240 103" stroke="#e0f7ff" strokeWidth="1.2" fill="none" />
        {[[116, 110, 44], [284, 110, 44], [40, 112, 52], [360, 112, 52]].map(([x, y, h]) => <Cypress key={x} x={x} y={y} h={h} />)}
      </>
    )}
    {scene === 'rain' && (
      <>
        <g fill="none" strokeWidth="5">{[['#ef4444', 78], ['#fb923c', 73], ['#fde047', 68], ['#4ade80', 63], ['#38bdf8', 58], ['#818cf8', 53]].map(([c, r]) => <path key={c} d={`M${212 - Number(r)} 104 A${r} ${r} 0 0 1 ${212 + Number(r)} 104`} stroke={`${c}`} opacity=".82" />)}</g>
        <g fill="#f8fafc"><ellipse cx="124" cy="24" rx="34" ry="13" /><ellipse cx="148" cy="19" rx="26" ry="14" /><ellipse cx="102" cy="22" rx="20" ry="10" /></g><g fill="#dbe4ee"><ellipse cx="128" cy="30" rx="40" ry="7" /></g>
        <g fill="#f8fafc" opacity=".9"><ellipse cx="300" cy="28" rx="26" ry="9" /><ellipse cx="318" cy="23" rx="17" ry="9" /></g>
        {[[96, 48], [112, 58], [128, 46], [144, 60], [160, 48], [104, 74], [136, 76], [152, 88], [88, 90], [120, 92], [288, 50], [306, 58], [322, 48]].map(([x, y]) => <path key={`${x}-${y}`} d={`M${x} ${y} l-2.6 8`} stroke="#0284c7" strokeWidth="2.2" strokeLinecap="round" />)}
        <path d="M0 120 V96 Q90 74 190 98 T400 88 V120 Z" fill="#6cc27c" /><path d="M0 120 V108 Q120 92 240 108 T400 104 V120 Z" fill="#a3dc6e" />
        <ellipse cx="196" cy="112" rx="34" ry="4.2" fill="#7dd3fc" /><ellipse cx="196" cy="112" rx="17" ry="2" fill="none" stroke="#e0f7ff" strokeWidth="1.2" /><ellipse cx="300" cy="113" rx="20" ry="2.8" fill="#7dd3fc" />
        {[[60, 100], [340, 98]].map(([x, y]) => <g key={x}><rect x={x - 2} y={y - 10} width="4" height="16" fill="#7c4a21" /><circle cx={x} cy={y - 18} r="12" fill="#2f855a" /><circle cx={x + 8} cy={y - 13} r="8" fill="#3f9d6a" /></g>)}
      </>
    )}
    {scene === 'waterfall' && (
      <>
        <path d="M0 120 V44 Q40 26 78 34 Q120 20 162 34 L168 120 Z" fill="#4a7c74" /><path d="M400 120 V40 Q356 24 318 34 Q276 18 236 34 L232 120 Z" fill="#416f69" />
        <path d="M0 120 V44 Q40 26 78 34 Q120 20 162 34 L160 44 Q118 32 78 46 Q38 38 0 56 Z M400 120 V40 Q356 24 318 34 Q276 18 236 34 L238 44 Q278 30 318 46 Q360 36 400 52 Z" fill="#5fae6d" />
        <path d="M158 34 Q200 26 240 34 L238 106 H162 Z" fill="#bff0fb" /><path d="M168 34 V104 M180 32 V106 M196 31 V106 M212 32 V106 M226 33 V104" stroke="#fff" strokeWidth="4" strokeDasharray="20 9" /><path d="M174 34 V104 M188 32 V106 M204 31 V106 M219 32 V106" stroke="#5cc8e4" strokeWidth="2.4" strokeDasharray="15 11" />
        <path d="M60 70 L96 58 L118 78 M96 92 L130 80 M284 62 L312 74 L342 60 M268 92 L300 86" stroke="#335a55" strokeWidth="2.4" fill="none" opacity=".6" />
        <path d="M0 120 V108 Q200 90 400 108 V120 Z" fill="#22a3b8" /><g fill="#fff" opacity=".85"><ellipse cx="200" cy="105" rx="52" ry="6" /><ellipse cx="172" cy="101" rx="18" ry="5" /><ellipse cx="228" cy="101" rx="18" ry="5" /></g><path d="M100 113 Q120 109 140 113 M262 113 Q282 109 302 113" stroke="#a5f3fc" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        {[[126, 34], [272, 32], [92, 38], [312, 40]].map(([x, y]) => <path key={x} d={`M${x} ${y} q-9 -14 -15 -4 M${x} ${y} q-3 -19 -5 -19 M${x} ${y} q5 -19 7 -17 M${x} ${y} q10 -14 15 -5`} stroke="#1f7a47" strokeWidth="3.2" fill="none" strokeLinecap="round" />)}
      </>
    )}
    {scene === 'river' && (
      <>
        <circle cx="286" cy="40" r="15" fill="#fde68a" /><circle cx="286" cy="40" r="23" fill="#fde68a" opacity=".35" />
        <path d="M0 120 V74 Q70 50 150 72 T300 64 T400 72 V120 Z" fill="#7cc78a" /><path d="M0 120 V88 Q110 74 200 84 T400 84 V120 Z" fill="#a8dc7a" />
        <path d="M186 80 Q214 88 176 100 Q140 110 122 120 H288 Q250 108 226 98 Q212 90 216 80 Z" fill="#38bdf8" /><path d="M184 98 Q200 93 216 97 M160 110 Q190 103 214 109 M200 117 Q222 112 246 116" stroke="#e0f7ff" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <path d="M112 96 Q200 52 288 96 L288 104 H262 Q250 78 200 78 Q150 78 138 104 H112 Z" fill="#c9a36a" /><path d="M112 96 Q200 52 288 96 L288 90 Q200 46 112 90 Z" fill="#e7cfa0" /><path d="M132 95 V86 M152 86 V77 M176 79 V70 M200 77 V68 M224 79 V70 M248 86 V77 M268 95 V86" stroke="#a97e3a" strokeWidth="1.5" />
        {[[76, 96, 1], [326, 94, 1.1], [48, 104, 0.8], [360, 106, 0.9]].map(([x, y, k]) => <g key={x} transform={`translate(${x} ${y}) scale(${k})`}><rect x="-2.5" y="-12" width="5" height="16" fill="#7c4a21" /><path d="M0 -44 Q-22 -38 -20 -18 Q-18 -8 -8 -10 Q0 -6 8 -10 Q18 -8 20 -18 Q22 -38 0 -44 Z" fill="#3f8f4f" /></g>)}
        <g stroke="#5a8f3a" strokeWidth="2" strokeLinecap="round"><path d="M128 114 V100 M134 115 V104 M272 114 V101 M278 115 V105" /></g><g fill="#7c4a21"><rect x="126" y="97" width="4" height="8" rx="2" /><rect x="270" y="98" width="4" height="8" rx="2" /></g>
      </>
    )}
    {scene === 'bridge' && (
      <>
        <circle cx="92" cy="34" r="17" fill="#fff3c4" /><circle cx="92" cy="34" r="27" fill="#fff3c4" opacity=".35" />
        <path d="M0 120 V80 Q60 48 130 74 T270 70 T400 62 V120 Z" fill="#8fb8e8" /><path d="M0 120 V94 Q80 72 170 88 T400 84 V120 Z" fill="#7cc78a" />
        <path d="M0 120 V104 Q200 92 400 104 V120 Z" fill="#38bdf8" /><path d="M20 112 q12 -5 24 0 t24 0 M170 114 q12 -5 24 0 t24 0 M320 111 q12 -5 24 0 t24 0" stroke="#e0f7ff" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <path d="M40 82 Q200 50 360 82 V110 H330 Q328 88 306 88 Q284 88 282 110 H262 Q260 80 231 80 Q202 80 200 110 H198 Q196 80 169 80 Q140 80 138 110 H118 Q116 88 94 88 Q72 88 70 110 H40 Z" fill="#d6b988" />
        <path d="M34 82 Q200 46 366 82 L366 76 Q200 40 34 76 Z" fill="#f3e0b8" /><path d="M94 88 v-7 M169 80 v-8 M231 80 v-8 M306 88 v-7" stroke="#a97e3a" strokeWidth="2.4" />
        {[[74, 71], [137, 62], [200, 58.5], [263, 62], [326, 71]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><path d="M0 0 V-15" stroke="#7c4a21" strokeWidth="2.2" /><path d="M-4.5 -15 H4.5 L3.4 -26 H-3.4 Z" fill="#fbbf24" stroke="#b45309" strokeWidth="1.2" /><path d="M-5 -26 H5 L0 -31 Z" fill="#0f766e" /></g>)}
        <Cypress x={18} y={100} h={42} /><Cypress x={384} y={98} h={46} />
      </>
    )}
    {scene === 'well' && (
      <>
        <circle cx="106" cy="34" r="16" fill="#fff7cc" />
        <path d="M0 120 V88 Q90 62 190 84 T400 76 V120 Z" fill="#efc36a" />
        <g><path d="M300 90 V68 H334 V90 Z M330 92 V58 H362 V92 Z M52 92 V70 H84 V92 Z" fill="#fff1cf" /><path d="M300 68 Q317 52 334 68 Z M52 70 Q68 54 84 70 Z" fill="#d99a2b" /><path d="M312 90 V80 Q317 75 322 80 V90 Z M342 92 V80 Q346 75 350 80 V92 Z M64 92 V82 Q68 77 72 82 V92 Z" fill="#92502a" /></g>
        <path d="M0 120 V104 Q200 86 400 104 V120 Z" fill="#e2a94a" />
        <path d="M168 56 H174 V96 H168 Z M226 56 H232 V96 H226 Z" fill="#7c4a21" /><path d="M156 60 L200 32 L244 60 Z" fill="#a85a2b" /><path d="M156 60 L200 32 L244 60 L238 60 L200 37 L162 60 Z" fill="#c2703a" /><path d="M170 66 H230" stroke="#7c4a21" strokeWidth="4" /><path d="M200 66 V80" stroke="#475569" strokeWidth="1.5" /><path d="M192 80 H208 L205.5 92 H194.5 Z" fill="#64748b" />
        <path d="M160 92 H240 V112 Q200 122 160 112 Z" fill="#cbd5e1" /><ellipse cx="200" cy="92" rx="40" ry="6.5" fill="#94a3b8" /><ellipse cx="200" cy="92.5" rx="33" ry="4.5" fill="#0ea5e9" /><path d="M160 103 Q200 113 240 103 M180 97.5 V107 M200 99 V109 M220 97.5 V107 M170 106 V114.5 M190 108.5 V117 M210 108.5 V117 M230 106 V114.5" stroke="#94a3b8" strokeWidth="1.5" fill="none" />
        {[[128, 108, 1], [274, 108, 0.9]].map(([x, y, k]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${k})`}><path d="M-2 0 Q-5 -24 2 -46 L5 -46 Q0 -22 3 0 Z" fill="#7c4a21" /><path d="M3 -46 Q-12 -60 -26 -46 Q-10 -52 3 -46 Q-10 -46 -18 -30 Q-6 -42 3 -46 Q18 -60 32 -46 Q16 -52 3 -46 Q16 -46 24 -30 Q12 -42 3 -46 Z" fill="#2f855a" stroke="#2f855a" strokeWidth="2.6" strokeLinejoin="round" /></g>
        ))}
      </>
    )}
    {scene === 'lake' && (
      <>
        <path d="M241 14 A12 12 0 1 0 249 34 A9.6 9.6 0 1 1 241 14 Z" fill="#fde68a" />
        {[[40, 18], [92, 30], [138, 14], [166, 28], [190, 10], [320, 24], [352, 44], [70, 50], [290, 36]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.4" fill="#fff" />)}
        <path d="M0 86 V72 Q60 58 120 70 T260 68 T400 70 V86 Z" fill="#3b2a6b" />
        <g transform="translate(116 35.6) scale(.42)"><Mosque fill="#1d1440" /><path d="M192 120 V102 Q192 95 200 90 Q208 95 208 102 V120 Z" fill="#fde68a" /></g>
        <path d="M0 85 H400 V120 H0 Z" fill="#2563a8" /><path d="M0 85 H400 V88 H0 Z" fill="#7c8fe0" opacity=".6" />
        <g fill="#1d1440" opacity=".42"><path d="M164 87 H236 V89.5 H164 Z M170 92 H230 V94 H170 Z M178 97 H222 V99 H178 Z M188 102 H212 V104 H188 Z" /></g><g fill="#fde68a"><path d="M196 87 H204 V89 H196 Z M194 92 H206 V93.6 H194 Z M196 97 H204 V98.6 H196 Z" /><path d="M236 90 H254 V91.8 H236 Z M232 95.5 H258 V97.3 H232 Z M238 101 H252 V102.8 H238 Z" opacity=".75" /></g>
        <path d="M30 94 H78 M330 100 H384 M286 108 H330 M160 113 H196" stroke="#8fc2f2" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M0 106 H150 V111 H0 Z" fill="#7c4a21" /><path d="M0 106 H150 V107.6 H0 Z" fill="#a9743c" /><path d="M22 111 V120 M62 111 V120 M102 111 V120 M146 100 V120" stroke="#5b3717" strokeWidth="4" />
        {[[42, 106], [92, 106], [142, 104]].map(([x, y]) => <g key={x}><circle cx={x} cy={y - 16} r="12" fill="#fde68a" opacity=".25" /><path d={`M${x} ${y} V${y - 8}`} stroke="#5b3717" strokeWidth="2.4" /><path d={`M${x - 5} ${y - 9} H${x + 5} L${x + 6} ${y - 20} H${x - 6} Z`} fill="#fff4cf" stroke="#d99a2b" strokeWidth="1.5" /><path d={`M${x - 7} ${y - 20} Q${x} ${y - 28} ${x + 7} ${y - 20} Z`} fill="#d99a2b" /><circle cx={x} cy={y - 14} r="2.4" fill="#f59e0b" /></g>)}
      </>
    )}
    {scene === 'sunrise' && (
      <>
        <circle cx="180" cy="78" r="78" fill="#fff3c4" opacity=".55" /><g stroke="#fff3c4" strokeWidth="4" strokeLinecap="round">{Array.from({ length: 13 }, (_, i) => <path key={i} d={`M180 ${i % 2 ? 24 : 18} V${i % 2 ? 10 : -2}`} transform={`rotate(${(i - 6) * 15} 180 82)`} />)}</g><circle cx="180" cy="78" r="44" fill="#fde68a" />
        <path d="M0 120 V88 Q90 62 180 86 T400 76 V120 Z" fill="#a8d08d" /><path d="M0 120 V106 Q120 84 240 104 T400 98 V120 Z" fill="#7fbf7a" />
        <path d="M148 62 H212 V104 H148 Z" fill="#0f6a54" /><path d="M148 62 H180 V104 H148 Z" fill="#17806a" /><path d="M142 50 H218 V65 H142 Z" fill="#1b8a6b" /><path d="M142 61 H218 V65 H142 Z" fill="#0a4a3c" opacity=".5" /><path d="M173 50 H187 V104 H173 Z" fill="#e7b84f" /><path d="M180 50 Q163 49 159 38 Q159 29 169 31 Q178 35 180 50 Q182 35 191 31 Q201 29 201 38 Q197 49 180 50 Z" fill="#fde68a" stroke="#d99a2b" strokeWidth="2" /><circle cx="180" cy="49" r="4.5" fill="#e7b84f" />
        {[[92, 101], [118, 106], [246, 104], [284, 100], [60, 106], [322, 102]].map(([x, y], i) => <g key={x}><path d={`M${x} ${y} v8`} stroke="#15803d" strokeWidth="2" /><circle cx={x} cy={y - 2} r="4.5" fill={i % 2 ? '#fb7185' : '#fff'} /><circle cx={x} cy={y - 2} r="1.7" fill="#fbbf24" /></g>)}
      </>
    )}
    {scene === 'library' && (
      <>
        <path d="M0 0 H400 V104 H0 Z" fill="#fdf0d2" /><path d="M0 104 H400 V120 H0 Z" fill="#c98a4b" /><path d="M0 104 H400 V107 H0 Z" fill="#8a5527" />
        <path d="M164 92 V40 Q164 18 190 8 Q216 18 216 40 V92 Z" fill="#8a5527" /><path d="M170 87 V42 Q170 24 190 15 Q210 24 210 42 V87 Z" fill="#a5e3f5" /><path d="M170 87 V70 Q190 60 210 70 V87 Z" fill="#7cc78a" /><circle cx="199" cy="40" r="6" fill="#fde047" /><path d="M190 15 V87 M170 52 H210" stroke="#8a5527" strokeWidth="2.4" />
        {[[58, 0], [226, 1]].map(([x, k]) => (
          <g key={x}>
            <path d={`M${x} 10 H${x + 98} V104 H${x} Z`} fill="#92592b" /><path d={`M${x + 5} 15 H${x + 93} V56 H${x + 5} Z M${x + 5} 61 H${x + 93} V101 H${x + 5} Z`} fill="#5b3214" />
            {[0, 1].map((r) => Array.from({ length: 9 }, (_, i) => { const h = 25 + ((i * 7 + r * 5 + k * 3) % 4) * 3; return <g key={`${r}${i}`}><rect x={x + 8 + i * 9.4} y={(r ? 101 : 56) - h} width="8" height={h} rx="1" fill={['#0f6a54', '#b45309', '#0e7490', '#9f1239', '#d99a2b', '#3a1c5f'][(i + r * 2 + k) % 6]} /><path d={`M${x + 9.5 + i * 9.4} ${(r ? 101 : 56) - h + 6} h5`} stroke="#fde68a" strokeWidth="1.6" /></g>; }))}
          </g>
        ))}
        <path d="M168 104 L212 104 L204 94 H176 Z" fill="#7c4a21" /><path d="M190 90 Q178 82 164 85 V97 Q178 94 190 101 Q202 94 216 97 V85 Q202 82 190 90 Z" fill="#fffdf6" stroke="#e7b84f" strokeWidth="1.8" /><path d="M190 90 V101" stroke="#d6c59a" strokeWidth="1.5" />
      </>
    )}
    {scene === 'makkah' && (
      <>
        <circle cx="190" cy="54" r="66" fill="#fff7d6" opacity=".7" />
        {[84, 296].map((x) => <g key={x}><path d={`M${x - 6} 100 V24 H${x + 6} V100 Z`} fill="#fffaf0" /><path d={`M${x - 10} 40 H${x + 10} V46 H${x - 10} Z M${x - 9} 64 H${x + 9} V69 H${x - 9} Z`} fill="#e7b84f" /><path d={`M${x - 6} 24 Q${x - 7} 14 ${x} 5 Q${x + 7} 14 ${x + 6} 24 Z`} fill="#0f6a54" /><path d={`M${x} 5 V-1`} stroke="#d99a2b" strokeWidth="1.8" /></g>)}
        <path d="M0 98 V72 H400 V98 Z" fill="#f3e6cb" /><path d="M0 69 H400 V74 H0 Z" fill="#d6b97a" />{Array.from({ length: 21 }, (_, i) => 8 + i * 20).map((x) => <path key={x} d={`M${x - 7} 98 V84 Q${x - 7} 79 ${x} 76 Q${x + 7} 79 ${x + 7} 84 V98 Z`} fill="#b9a27a" />)}
        <path d="M0 97 H400 V120 H0 Z" fill="#fffdf6" /><g fill="none" stroke="#d9c79c" strokeWidth="1.4"><ellipse cx="190" cy="108" rx="66" ry="7" /><ellipse cx="190" cy="109" rx="92" ry="10" /><ellipse cx="190" cy="110" rx="120" ry="13" /></g>
        <path d="M152 36 L198 29 V108 L152 101 Z" fill="#111827" /><path d="M198 29 L230 37 V100 L198 108 Z" fill="#273244" /><path d="M152 48 L198 42 V51 L152 57 Z M198 42 L230 49 V57 L198 51 Z" fill="#e7b84f" /><path d="M157 53 L194 48 M202 48 L226 53" stroke="#7c4a21" strokeWidth="1.8" strokeDasharray="5 3" /><path d="M207 73 L219 71 V102.5 L207 105.5 Z" fill="#e7b84f" /><path d="M210 77 L216 76 V100 L210 101.5 Z" fill="#b7791f" />
      </>
    )}
    {scene === 'madinah' && (
      <>
        <circle cx="190" cy="50" r="62" fill="#fff7d6" opacity=".75" />
        <path d="M0 120 V92 Q90 70 190 88 T400 82 V120 Z" fill="#8fd3a8" />
        {[[116, 18], [264, 18]].map(([x, y]) => <g key={x}><path d={`M${x - 6} 104 V${y + 14} H${x + 6} V104 Z`} fill="#fff7e0" /><path d={`M${x - 10} ${y + 30} H${x + 10} V${y + 36} H${x - 10} Z M${x - 9} ${y + 54} H${x + 9} V${y + 59} H${x - 9} Z`} fill="#d99a2b" /><path d={`M${x - 6} ${y + 14} Q${x - 7} ${y + 4} ${x} ${y - 6} Q${x + 7} ${y + 4} ${x + 6} ${y + 14} Z`} fill="#94a3b8" /><path d={`M${x} ${y - 6} V${y - 12}`} stroke="#d99a2b" strokeWidth="1.8" /></g>)}
        <path d="M130 104 V66 H250 V104 Z" fill="#fff7e0" /><path d="M130 62 H250 V68 H130 Z" fill="#d99a2b" /><path d="M162 62 V52 H218 V62 Z" fill="#dff2e4" /><path d="M160 52 C158 26 182 24 190 10 C198 24 222 26 220 52 Z" fill="#15803d" /><path d="M172 50 C170 32 184 26 188 18 C182 32 180 40 182 50 Z" fill="#4ade80" opacity=".5" /><path d="M190 10 V1" stroke="#d99a2b" strokeWidth="2" /><path d="M178 62 V56 Q180.5 53 183 56 V62 Z M197 62 V56 Q199.5 53 202 56 V62 Z" fill="#0f6a54" />
        {[144, 166, 214, 236].map((x) => <path key={x} d={`M${x - 7} 104 V84 Q${x - 7} 78 ${x} 74 Q${x + 7} 78 ${x + 7} 84 V104 Z`} fill="#8fbfa6" />)}<path d="M180 104 V82 Q180 74 190 69 Q200 74 200 82 V104 Z" fill="#92502a" />
        {[[82, 108, 1.1], [300, 108, 1.1], [54, 112, 0.8], [334, 112, 0.85]].map(([x, y, k]) => <g key={x} transform={`translate(${x} ${y}) scale(${k})`}><path d="M-2 0 Q-5 -24 2 -46 L5 -46 Q0 -22 3 0 Z" fill="#7c4a21" /><path d="M3 -46 Q-12 -60 -26 -46 Q-10 -52 3 -46 Q-10 -46 -18 -30 Q-6 -42 3 -46 Q18 -60 32 -46 Q16 -52 3 -46 Q16 -46 24 -30 Q12 -42 3 -46 Z" fill="#2f855a" stroke="#2f855a" strokeWidth="2.6" strokeLinejoin="round" /></g>)}
        <path d="M0 120 V106 Q200 98 400 106 V120 Z" fill="#d7f0c0" />
      </>
    )}
    {scene === 'lamps' && (
      <>
        <path d="M268 10 A15 15 0 1 0 279 34 A12 12 0 1 1 268 10 Z" fill="#fde68a" />{[[40, 18], [92, 30], [138, 14], [166, 28], [210, 12], [320, 24], [352, 44], [70, 50], [236, 40]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.5" fill="#fff" />)}
        <path d="M0 120 V84 Q80 62 170 80 T320 72 T400 78 V120 Z" fill="#4a2468" /><path d="M0 120 V98 Q110 82 220 96 T400 92 V120 Z" fill="#2a1a58" />
        <path d="M186 80 Q202 88 176 96 Q142 106 132 120 H232 Q226 108 212 98 Q200 88 196 80 Z" fill="#f3dfae" />
        {[[146, 104, 1], [236, 104, 1], [98, 114, 1.25], [290, 114, 1.25], [168, 90, 0.6], [214, 90, 0.6]].map(([x, y, k]) => <g key={x} transform={`translate(${x} ${y}) scale(${k})`}><circle cy="-40" r="22" fill="#fde68a" opacity=".24" /><circle cy="-40" r="12" fill="#fde68a" opacity=".35" /><path d="M-1.8 0 V-28 H1.8 V0 Z M-6 0 H6 V-3 H-6 Z" fill="#d99a2b" /><path d="M-7 -30 H7 L9 -47 H-9 Z" fill="#fff4cf" stroke="#d99a2b" strokeWidth="1.8" strokeLinejoin="round" /><path d="M-10 -47 Q0 -59 10 -47 Z" fill="#d99a2b" /><path d="M0 -45 Q4 -39 0 -34 Q-4 -39 0 -45 Z" fill="#f59e0b" /></g>)}
      </>
    )}
    {scene === 'tree' && (
      <>
        <circle cx="190" cy="42" r="66" fill="#fffbe0" opacity=".85" /><g fill="#fff" opacity=".9"><ellipse cx="84" cy="24" rx="26" ry="8" /><ellipse cx="98" cy="18" rx="15" ry="9" /><ellipse cx="308" cy="30" rx="22" ry="7" /></g>
        <path d="M0 120 V94 Q100 68 200 88 T400 80 V120 Z" fill="#a3dc8e" /><path d="M0 120 V106 Q190 74 400 104 V120 Z" fill="#6cbf72" />
        <path d="M181 96 Q187 74 180 54 H200 Q193 74 199 96 Q202 101 212 104 H168 Q178 101 181 96 Z" fill="#7c4a21" /><path d="M184 66 Q168 60 160 48 M196 66 Q212 60 220 48" stroke="#7c4a21" strokeWidth="5" fill="none" strokeLinecap="round" />
        <g fill="#1f7a47"><circle cx="154" cy="42" r="19" /><circle cx="226" cy="42" r="19" /><circle cx="190" cy="27" r="26" /></g><g fill="#3aa868"><circle cx="167" cy="47" r="14" /><circle cx="213" cy="47" r="14" /><circle cx="190" cy="38" r="18" /><circle cx="180" cy="17" r="10" /></g>{[[150, 37], [166, 50], [178, 26], [194, 14], [192, 44], [210, 52], [226, 38], [206, 28]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3.6" fill="#fbbf24" stroke="#d97706" />)}
        <g fill="none" stroke="#e7b84f" strokeLinecap="round"><path d="M183 101 Q172 108 156 109 Q142 110 134 117 M197 101 Q208 108 224 109 Q238 110 246 117 M190 101 V119" strokeWidth="4" /><path d="M177 106 Q168 112 166 119 M203 106 Q212 112 214 119" strokeWidth="2.6" /></g>
      </>
    )}
  </svg>
);

export const Decor = ({ scene, variant }: { scene: Scene; variant: number }) => {
  const odd = variant % 2 === 1;
  return (
    <svg aria-hidden viewBox="0 0 60 60" className="h-14 w-14 md:h-20 md:w-20">
      {scene === 'garden' && (odd ? (
        <g>
          <path d="M16 56 V38 M32 56 V30 M46 56 V42" stroke="#15803d" strokeWidth="3" />
          <circle cx="16" cy="34" r="7" fill="#f472b6" /><circle cx="32" cy="25" r="8" fill="#fb7185" /><circle cx="46" cy="38" r="7" fill="#fff" />
          <circle cx="16" cy="34" r="2.5" fill="#fde047" /><circle cx="32" cy="25" r="3" fill="#fde047" /><circle cx="46" cy="38" r="2.5" fill="#fde047" />
        </g>
      ) : (
        <g><rect x="27" y="36" width="6" height="20" fill="#92400e" /><circle cx="30" cy="24" r="17" fill="#16a34a" /><circle cx="19" cy="31" r="10" fill="#22c55e" /><circle cx="41" cy="31" r="10" fill="#22c55e" /></g>
      ))}
      {scene === 'dawn' && (odd ? (
        <g fill="#d6a45c"><path d="M4 56 Q20 34 36 56 Z" /><path d="M24 56 Q42 40 58 56 Z" fill="#c68d44" /></g>
      ) : (
        <g><path d="M28 57 Q26 38 31 22 L35 22 Q32 40 34 57 Z" fill="#92592b" /><path d="M33 22 Q18 8 6 22 Q20 16 33 22 Q22 20 14 36 Q24 24 33 22 Q48 8 58 22 Q44 16 33 22 Q46 22 50 36 Q42 24 33 22 Z" fill="#3f8f4f" stroke="#3f8f4f" strokeWidth="3" strokeLinejoin="round" /></g>
      ))}
      {scene === 'gate' && (odd ? (
        <g>
          <path d="M6 56 Q3 34 18 32 Q22 18 34 25 Q50 22 50 38 Q60 46 54 56 Z" fill="#2f855a" />
          {[[17, 42, '#fb7185'], [30, 33, '#fda4af'], [43, 40, '#fb7185'], [27, 48, '#fff1f2'], [42, 51, '#fda4af'], [13, 52, '#fda4af']].map(([x, y, fill]) => <g key={`${x}`}><circle cx={x} cy={y} r="5" fill={`${fill}`} /><circle cx={x} cy={y} r="1.8" fill="#be123c" /></g>)}
        </g>
      ) : (
        <g><path d="M28 57 V26 H32 V57 Z" fill="#92502a" /><path d="M21 57 H39 V53 H21 Z" fill="#7c4a21" /><path d="M20 10 H40 L37 27 H23 Z" fill="#fff4cf" stroke="#d99a2b" strokeWidth="2.4" strokeLinejoin="round" /><path d="M18 10 Q30 -3 42 10 Z" fill="#d99a2b" /><path d="M30 12 Q35 19 30 24 Q25 19 30 12 Z" fill="#f59e0b" /></g>
      ))}
      {scene === 'pavilion' && (odd ? (
        <g><path d="M12 57 V28 Q12 8 30 8 Q48 8 48 28 V57" fill="none" stroke="#b7791f" strokeWidth="4" /><path d="M12 44 H48 M12 32 H48" stroke="#d9a441" strokeWidth="1.6" opacity=".7" /><path d="M12 56 Q6 40 13 28 Q16 9 30 8 Q45 9 47 28 Q54 40 48 56" fill="none" stroke="#2f855a" strokeWidth="5" strokeLinecap="round" strokeDasharray="7 5" />{[[12, 46], [11, 30], [19, 14], [31, 7], [43, 15], [49, 31], [47, 47]].map(([x, y], i) => <circle key={y} cx={x} cy={y} r="4" fill={i % 2 ? '#fda4af' : '#e11d62'} />)}</g>
      ) : (
        <g><path d="M30 57 V24" stroke="#7c4a21" strokeWidth="4" strokeLinecap="round" /><path d="M20 57 H40" stroke="#7c4a21" strokeWidth="4" strokeLinecap="round" /><circle cx="30" cy="19" r="17" fill="#fde68a" opacity=".5" /><path d="M20 12 Q30 0 40 12 Z" fill="#b7791f" /><path d="M19 13 H41 L43 20 L38 31 H22 L17 20 Z" fill="#fff4cf" stroke="#b7791f" strokeWidth="2.4" strokeLinejoin="round" /><path d="M30 13 V31 M17 20 H43" stroke="#d99a2b" strokeWidth="1.4" /><path d="M30 17 Q34 22 30 27 Q26 22 30 17 Z" fill="#f59e0b" /></g>
      ))}
      {scene === 'mountains' && (odd ? (
        <g><path d="M6 56 L16 36 L30 30 L44 40 L54 56 Z" fill="#78909c" /><path d="M16 36 L30 30 L28 44 L18 50 Z" fill="#b0bec5" /></g>
      ) : (
        <g><rect x="27" y="46" width="6" height="11" fill="#7c4a21" /><path d="M30 4 L46 26 H14 Z M30 16 L49 38 H11 Z M30 28 L52 49 H8 Z" fill="#0f766e" /></g>
      ))}
      {scene === 'sea' && (odd ? (
        <g fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round"><path d="M6 24 Q14 16 22 24 T38 24 T54 24" /><path d="M6 40 Q14 32 22 40 T38 40 T54 40" /></g>
      ) : (
        <g><path d="M30 6 V40 L52 36 Z" fill="#fff" /><path d="M26 12 V40 L10 36 Z" fill="#fde68a" /><path d="M6 43 H54 L45 55 H15 Z" fill="#92502a" /></g>
      ))}
      {scene === 'oasis' && (odd ? (
        <g><path d="M22 14 H38 V19 L35 22 Q50 31 45 47 Q42 57 30 57 Q18 57 15 47 Q10 31 25 22 L22 19 Z" fill="#c2703a" /><path d="M17 36 Q30 42 43 36 M16 43 Q30 49 44 43" stroke="#f3cf9b" strokeWidth="2.4" fill="none" /><path d="M38 17 Q50 18 45 31" stroke="#a85a2b" strokeWidth="3.4" fill="none" /></g>
      ) : (
        <g><path d="M27 57 Q24 38 30 21 L35 21 Q30 40 33 57 Z" fill="#8a5527" /><path d="M32 21 Q17 6 4 20 Q18 14 32 21 Q20 19 12 35 Q23 23 32 21 Q48 6 60 20 Q46 14 32 21 Q46 21 51 35 Q42 23 32 21 Z" fill="#2f855a" stroke="#2f855a" strokeWidth="3" strokeLinejoin="round" /><circle cx="27" cy="26" r="3" fill="#b45309" /><circle cx="33" cy="28" r="3" fill="#d97706" /><circle cx="38" cy="25" r="3" fill="#b45309" /></g>
      ))}
      {scene === 'orchard' && (odd ? (
        <g><path d="M12 32 H48 L43 55 H17 Z" fill="#b7793b" /><path d="M14 40 H46 M16 48 H44" stroke="#8a5527" strokeWidth="2" /><circle cx="20" cy="27" r="7" fill="#f97316" /><circle cx="32" cy="23" r="7" fill="#fb923c" /><circle cx="42" cy="28" r="6" fill="#f97316" /></g>
      ) : (
        <g><rect x="27" y="36" width="6" height="21" fill="#7c4a21" /><circle cx="30" cy="23" r="19" fill="#3f7d2c" />{[[20, 18], [33, 12], [40, 25], [26, 30]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3.5" fill="#f97316" />)}</g>
      ))}
      {scene === 'fountain' && (odd ? (
        <g><path d="M22 24 Q14 34 18 46 Q21 55 32 55 Q43 55 45 45 Q47 34 38 24 Z" fill="#d99a2b" /><path d="M24 24 H36 V18 L38 14 H22 L24 18 Z" fill="#b7791f" /><path d="M26 14 Q30 6 34 14 Z" fill="#e7b84f" /><circle cx="30" cy="7" r="2.6" fill="#e7b84f" /><path d="M20 40 Q8 40 9 24 L4 18" stroke="#d99a2b" strokeWidth="4.5" fill="none" strokeLinecap="round" /><path d="M39 21 Q56 22 50 38 Q48 44 43 46" stroke="#b7791f" strokeWidth="3.6" fill="none" strokeLinecap="round" /><path d="M20 36 Q31 41 43 36" stroke="#fff4cf" strokeWidth="2.2" fill="none" /></g>
      ) : (
        <g><path d="M18 38 H42 L39 56 H21 Z" fill="#0e7490" /><path d="M16 35 H44 V41 H16 Z" fill="#155e75" /><path d="M22 47 l4 -4 l4 4 l4 -4 l4 4" stroke="#fde68a" strokeWidth="1.8" fill="none" /><rect x="28.5" y="26" width="3" height="10" fill="#7c4a21" /><circle cx="30" cy="17" r="14" fill="#2f855a" />{[[23, 13], [33, 9], [37, 20], [27, 23]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" fill="#fb923c" />)}</g>
      ))}
      {scene === 'rain' && (odd ? (
        <g><path d="M30 8 Q52 10 54 32 Q48 27 42 32 Q36 27 30 32 Q24 27 18 32 Q12 27 6 32 Q8 10 30 8 Z" fill="#0f766e" /><path d="M30 8 Q41 14 42 32 Q36 27 30 32 Q24 27 18 32 Q19 14 30 8 Z" fill="#fbbf24" /><path d="M30 30 V50 Q30 56 36 56 Q41 56 41 51" stroke="#7c4a21" strokeWidth="3" fill="none" strokeLinecap="round" /></g>
      ) : (
        <g><rect x="27" y="36" width="6" height="20" fill="#7c4a21" /><circle cx="30" cy="23" r="17" fill="#2f855a" /><circle cx="19" cy="30" r="10" fill="#3f9d6a" /><circle cx="41" cy="30" r="10" fill="#3f9d6a" />{[[12, 8], [48, 10], [52, 44], [8, 46]].map(([x, y]) => <path key={x} d={`M${x} ${y - 5} Q${x + 5} ${y + 2} ${x} ${y + 5} Q${x - 5} ${y + 2} ${x} ${y - 5} Z`} fill="#0284c7" />)}</g>
      ))}
      {scene === 'waterfall' && (odd ? (
        <g><path d="M4 56 Q2 40 18 38 Q30 28 42 38 Q58 40 56 56 Z" fill="#64748b" /><path d="M18 38 Q30 28 42 38 Q34 44 24 46 Z" fill="#94a3b8" /><path d="M10 30 Q14 20 20 26 M34 24 Q40 12 46 22 M26 26 Q28 14 32 18" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" /></g>
      ) : (
        <g fill="none" stroke="#166534" strokeWidth="4" strokeLinecap="round"><path d="M30 56 Q28 34 10 26 M30 56 Q29 26 22 10 M30 56 Q32 26 40 9 M30 56 Q34 36 52 27 M30 56 Q30 44 14 42 M30 56 Q32 45 48 43" /></g>
      ))}
      {scene === 'river' && (odd ? (
        <g><path d="M14 57 V26 M24 57 V14 M36 57 V20 M46 57 V32" stroke="#4d7c0f" strokeWidth="2.8" strokeLinecap="round" /><g fill="#7c4a21"><rect x="11" y="16" width="6.5" height="16" rx="3.2" /><rect x="21" y="5" width="6.5" height="18" rx="3.2" /><rect x="33" y="11" width="6.5" height="17" rx="3.2" /></g><path d="M14 57 Q4 44 6 32 M36 57 Q50 46 54 34" stroke="#65a30d" strokeWidth="3" fill="none" strokeLinecap="round" /></g>
      ) : (
        <g><rect x="27" y="38" width="6" height="19" fill="#7c4a21" /><path d="M30 4 Q8 10 9 30 Q10 42 21 40 Q30 45 39 40 Q50 42 51 30 Q52 10 30 4 Z" fill="#3f8f4f" /><path d="M20 24 Q24 18 30 20 M32 32 Q38 28 42 31" stroke="#7cc78a" strokeWidth="2.6" fill="none" strokeLinecap="round" /></g>
      ))}
      {scene === 'bridge' && (odd ? (
        <g><path d="M30 57 V24" stroke="#7c4a21" strokeWidth="4" strokeLinecap="round" /><path d="M20 24 H40 L37 6 H23 Z" fill="#fbbf24" stroke="#b45309" strokeWidth="2" /><path d="M18 6 H42 L30 -4 Z" fill="#0f766e" transform="translate(0 4)" /><path d="M22 57 H38" stroke="#7c4a21" strokeWidth="5" strokeLinecap="round" /></g>
      ) : (
        <g><path d="M4 50 Q15 42 26 50 T48 50 T58 48 V58 H4 Z" fill="#38bdf8" /><path d="M8 40 Q30 14 52 40 V48 H42 Q41 34 30 34 Q19 34 18 48 H8 Z" fill="#d6b988" /><path d="M6 40 Q30 10 54 40 L54 35 Q30 5 6 35 Z" fill="#f3e0b8" /></g>
      ))}
      {scene === 'well' && (odd ? (
        <g><path d="M13 26 H47 L42 55 H18 Z" fill="#a9743c" /><path d="M11 22 H49 V28 H11 Z" fill="#7c4a21" /><path d="M16 40 H45" stroke="#7c4a21" strokeWidth="3.4" /><path d="M14 24 Q30 -8 46 24" stroke="#475569" strokeWidth="2.8" fill="none" /><path d="M17 25 Q30 31 43 25 L43 22 H17 Z" fill="#38bdf8" /></g>
      ) : (
        <g><path d="M27 57 Q24 38 30 21 L35 21 Q30 40 33 57 Z" fill="#8a5527" /><path d="M32 21 Q17 6 4 20 Q18 14 32 21 Q20 19 12 35 Q23 23 32 21 Q48 6 60 20 Q46 14 32 21 Q46 21 51 35 Q42 23 32 21 Z" fill="#2f855a" stroke="#2f855a" strokeWidth="3" strokeLinejoin="round" /></g>
      ))}
      {scene === 'lake' && (odd ? (
        <g><ellipse cx="30" cy="48" rx="26" ry="7" fill="#1f9d6b" /><path d="M30 48 L54 44 L46 53 Z" fill="#155e75" /><path d="M30 44 Q14 40 14 26 Q24 28 30 40 Q36 28 46 26 Q46 40 30 44 Z" fill="#fbcfe8" /><path d="M30 44 Q20 32 30 16 Q40 32 30 44 Z" fill="#fff" /></g>
      ) : (
        <g><circle cx="30" cy="24" r="22" fill="#fde68a" opacity=".22" /><path d="M28 57 V38 H32 V57 Z" fill="#a9743c" /><path d="M20 57 H40 V53 H20 Z" fill="#7c4a21" /><path d="M20 14 H40 L37 38 H23 Z" fill="#fff4cf" stroke="#d99a2b" strokeWidth="2.4" strokeLinejoin="round" /><path d="M17 14 Q30 -1 43 14 Z" fill="#d99a2b" /><path d="M30 19 Q35 27 30 33 Q25 27 30 19 Z" fill="#f59e0b" /></g>
      ))}
      {scene === 'sunrise' && (odd ? (
        <g><path d="M30 57 V32" stroke="#15803d" strokeWidth="3.4" /><path d="M30 48 Q18 46 14 36 Q28 36 30 48 Z M30 52 Q42 50 46 40 Q32 40 30 52 Z" fill="#22c55e" />{[0, 45, 90, 135, 180, 225, 270, 315].map((r) => <ellipse key={r} cx="30" cy="8" rx="5" ry="8" fill="#fbbf24" transform={`rotate(${r} 30 20)`} />)}<circle cx="30" cy="20" r="7.5" fill="#92502a" /></g>
      ) : (
        <g><path d="M10 28 H50 V56 H10 Z" fill="#0f6a54" /><path d="M6 20 H54 V31 H6 Z" fill="#1b8a6b" /><path d="M25 20 H35 V56 H25 Z" fill="#e7b84f" /><path d="M30 20 Q15 19 13 10 Q15 2 23 6 Q29 10 30 20 Q31 10 37 6 Q45 2 47 10 Q45 19 30 20 Z" fill="#fde68a" stroke="#d99a2b" strokeWidth="2" /></g>
      ))}
      {scene === 'library' && (odd ? (
        <g><path d="M27 57 V30 H33 V57 Z M18 57 H42 V53 H18 Z" fill="#8a5527" /><circle cx="30" cy="20" r="18" fill="#fde68a" opacity=".5" /><path d="M20 28 H40 L44 12 H16 Z" fill="#fff4cf" stroke="#d99a2b" strokeWidth="2.4" strokeLinejoin="round" /><path d="M14 12 Q30 -3 46 12 Z" fill="#0f6a54" /></g>
      ) : (
        <g><rect x="8" y="44" width="44" height="12" rx="2.5" fill="#0f6a54" /><rect x="14" y="47" width="38" height="6" fill="#fffdf6" /><rect x="12" y="32" width="40" height="12" rx="2.5" fill="#b45309" /><rect x="12" y="35" width="34" height="6" fill="#fffdf6" /><rect x="9" y="20" width="38" height="12" rx="2.5" fill="#3a1c5f" /><rect x="15" y="23" width="32" height="6" fill="#fffdf6" /><path d="M28 18 Q18 10 8 12 V4 Q18 2 28 9 Q38 2 48 4 V12 Q38 10 28 18 Z" fill="#fffdf6" stroke="#d99a2b" strokeWidth="2" /></g>
      ))}
      {scene === 'makkah' && (odd ? (
        <g><path d="M22 57 V24 H38 V57 Z" fill="#fffaf0" stroke="#d6b97a" strokeWidth="1.6" /><path d="M17 30 H43 V36 H17 Z" fill="#e7b84f" /><path d="M21 24 Q20 13 30 5 Q40 13 39 24 Z" fill="#0f6a54" /><path d="M26 50 V44 Q30 39 34 44 V50 Z" fill="#0f6a54" /></g>
      ) : (
        <g><path d="M21 20 Q12 30 16 44 Q19 55 30 55 Q41 55 44 44 Q48 30 39 20 Z" fill="#e7b84f" /><path d="M23 20 H37 V12 H23 Z" fill="#b7791f" /><path d="M20 12 Q30 1 40 12 Z" fill="#0f6a54" /><path d="M17 36 Q30 42 43 36" stroke="#fff4cf" strokeWidth="2.6" fill="none" /><path d="M16 40 Q5 38 6 24" stroke="#e7b84f" strokeWidth="4" fill="none" strokeLinecap="round" /><path d="M42 24 Q56 26 48 42" stroke="#b7791f" strokeWidth="3.6" fill="none" strokeLinecap="round" /></g>
      ))}
      {scene === 'madinah' && (odd ? (
        <g><path d="M10 57 V38 H50 V57 Z" fill="#fff7e0" /><path d="M8 34 H52 V40 H8 Z" fill="#d99a2b" /><path d="M14 34 C12 16 27 15 30 5 C33 15 48 16 46 34 Z" fill="#15803d" /><path d="M24 57 V48 Q24 44 30 41 Q36 44 36 48 V57 Z" fill="#92502a" /></g>
      ) : (
        <g><path d="M27 57 Q24 38 30 21 L35 21 Q30 40 33 57 Z" fill="#8a5527" /><path d="M32 21 Q17 6 4 20 Q18 14 32 21 Q20 19 12 35 Q23 23 32 21 Q48 6 60 20 Q46 14 32 21 Q46 21 51 35 Q42 23 32 21 Z" fill="#15803d" stroke="#15803d" strokeWidth="3" strokeLinejoin="round" /><circle cx="27" cy="26" r="3" fill="#b45309" /><circle cx="33" cy="28" r="3" fill="#d97706" /><circle cx="38" cy="25" r="3" fill="#b45309" /></g>
      ))}
      {scene === 'lamps' && (odd ? (
        <g><path d="M30 4 C22 10 13 12 6 12 V30 C6 44 16 53 30 58 C44 53 54 44 54 30 V12 C47 12 38 10 30 4 Z" fill="#e7b84f" /><path d="M30 10 C23 15 17 16.5 11 17 V30 C11 41 19 48 30 52.5 C41 48 49 41 49 30 V17 C43 16.5 37 15 30 10 Z" fill="#0f6a54" /><path d="M20 31 L27 39 L41 23" stroke="#fde68a" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
      ) : (
        <g><circle cx="30" cy="22" r="22" fill="#fde68a" opacity=".25" /><path d="M28 57 V34 H32 V57 Z M20 57 H40 V53 H20 Z" fill="#d99a2b" /><path d="M21 34 H39 L42 13 H18 Z" fill="#fff4cf" stroke="#d99a2b" strokeWidth="2.4" strokeLinejoin="round" /><path d="M15 13 Q30 -2 45 13 Z" fill="#d99a2b" /><path d="M30 16 Q35 24 30 30 Q25 24 30 16 Z" fill="#f59e0b" /></g>
      ))}
      {scene === 'tree' && (odd ? (
        <g><path d="M22 22 H48 L45 52 H25 Z" fill="#0f6a54" /><path d="M22 22 H48 V27 H22 Z" fill="#e7b84f" /><path d="M25 40 L8 24 L4 30 L24 48 Z" fill="#0f6a54" /><path d="M2 20 L12 24 L6 34 L-2 28 Z" fill="#e7b84f" /><path d="M47 26 Q60 30 54 44 Q51 48 45 46" stroke="#0f6a54" strokeWidth="4" fill="none" /></g>
      ) : (
        <g><path d="M10 57 Q30 44 50 57 Z" fill="#92592b" /><path d="M30 52 V24" stroke="#15803d" strokeWidth="4" strokeLinecap="round" /><path d="M30 38 Q12 38 9 22 Q27 20 30 38 Z M30 32 Q48 32 51 16 Q33 14 30 32 Z" fill="#22c55e" /><path d="M30 26 Q22 14 30 4 Q38 14 30 26 Z" fill="#4ade80" /></g>
      ))}
    </svg>
  );
};

/** The lantern that travels the road and shows which lesson is next. */
export const Lantern = () => (
  <svg aria-hidden viewBox="0 0 48 76" className="h-20 w-14 drop-shadow-lg">
    <circle cx="24" cy="42" r="23" fill="#fde68a" opacity=".45" />
    <circle cx="24" cy="7" r="5" fill="none" stroke="#b45309" strokeWidth="3" />
    <path d="M12 24 Q24 6 36 24 Z" fill="#d97706" />
    <path d="M10 26 H38 L34 60 H14 Z" fill="#fffbeb" stroke="#d97706" strokeWidth="3" strokeLinejoin="round" />
    <path d="M24 27 V59 M12 43 H36" stroke="#d97706" strokeWidth="2" />
    <path d="M24 34 Q32 45 24 53 Q16 45 24 34 Z" fill="#f59e0b" />
    <path d="M11 61 H37 L40 69 H8 Z" fill="#b45309" />
  </svg>
);
