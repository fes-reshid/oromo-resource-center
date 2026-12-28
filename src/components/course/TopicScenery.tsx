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
  night: { sky: 'from-slate-950 to-indigo-900', ground: 'from-indigo-900 via-indigo-800 to-blue-900', road: '#e9d9a8', roadEdge: '#a77f2f', ink: 'text-white', button: 'bg-indigo-600' },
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
    {scene === 'night' && (
      <>
        <path d="M338 10 A24 24 0 1 0 356 50 A19 19 0 1 1 338 10 Z" fill="#fde68a" />
        {[[30, 20], [75, 44], [120, 16], [180, 34], [230, 12], [290, 46], [310, 18], [55, 70], [255, 62]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" fill="#fff" />
        ))}
        <g transform="translate(40 26) scale(.78)"><Mosque fill="#4f46a5" /></g>
        <path d="M0 120 V112 Q200 100 400 112 V120 Z" fill="#312e81" />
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
      {scene === 'night' && (odd ? (
        <g><path d="M30 8 L34 26 L52 30 L34 34 L30 52 L26 34 L8 30 L26 26 Z" fill="#fde68a" opacity=".85" /></g>
      ) : (
        <g><path d="M30 14 L56 54 H4 Z" fill="#7c3aed" /><path d="M30 14 L40 54 H20 Z" fill="#c4b5fd" /><path d="M30 28 L35 54 H25 Z" fill="#fde68a" /></g>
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
