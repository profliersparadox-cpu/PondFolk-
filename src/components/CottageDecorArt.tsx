import React from 'react';
import { CottageCustomState, COTTAGE_RUGS } from '../data/villageSystems';

interface CottageRugArtProps {
  rugId: CottageCustomState['rug'];
}

export const CottageRugArt: React.FC<CottageRugArtProps> = ({ rugId }) => {
  const rug = COTTAGE_RUGS.find((r) => r.id === rugId);
  if (!rug) return null;

  return (
    <div
      className="pointer-events-none absolute left-[49%] top-[85%] -translate-x-1/2 -translate-y-1/2 w-[31%] h-[12%] opacity-78 transition-opacity duration-500"
      aria-hidden="true"
    >
      <svg viewBox="0 0 320 92" className="w-full h-full overflow-visible">
        <defs>
          <radialGradient id="pf-rug-wash" cx="50%" cy="48%" r="54%">
            <stop offset="0%" stopColor={rug.swatch} stopOpacity="0.92" />
            <stop offset="72%" stopColor={rug.swatch} stopOpacity="0.72" />
            <stop offset="100%" stopColor={rug.border} stopOpacity="0.88" />
          </radialGradient>
        </defs>
        {/* Outer subtle contact shade */}
        <ellipse cx="160" cy="49" rx="154" ry="39" fill="#2C2016" opacity="0.16" />
        {/* Woven fringe tassels */}
        {[-1, 1].map((side) => (
          <g key={side} stroke="#5B4430" strokeWidth="1.4" strokeLinecap="round" opacity="0.58">
            {[-20, -10, 0, 10, 20].map((dy) => (
              <line
                key={dy}
                x1={side === -1 ? 10 : 310}
                y1={46 + dy}
                x2={side === -1 ? 1 : 319}
                y2={46 + dy + (dy * 0.08)}
              />
            ))}
          </g>
        ))}
        {/* Braided oval body */}
        <ellipse
          cx="160"
          cy="46"
          rx="150"
          ry="37"
          fill="url(#pf-rug-wash)"
          stroke="#4A3625"
          strokeWidth="2.1"
        />
        <ellipse
          cx="160"
          cy="46"
          rx="132"
          ry="30"
          fill="none"
          stroke={rug.border}
          strokeWidth="1.6"
          strokeDasharray="6 4"
          opacity="0.75"
        />
        <ellipse
          cx="160"
          cy="46"
          rx="102"
          ry="21"
          fill="none"
          stroke="#FFF7E6"
          strokeWidth="1.2"
          strokeDasharray="5 5"
          opacity="0.5"
        />
        <ellipse
          cx="160"
          cy="46"
          rx="62"
          ry="12"
          fill="none"
          stroke="#4A3625"
          strokeWidth="1.1"
          opacity="0.32"
        />
      </svg>
    </div>
  );
};

interface CottageDecorArtProps {
  decorId: CottageCustomState['decor'];
  timePhase: string;
}

export const CottageDecorArt: React.FC<CottageDecorArtProps> = ({ decorId, timePhase }) => {
  if (decorId === 'window_geraniums') {
    return (
      <div
        className="pointer-events-none absolute top-[48.5%] left-[51%] -translate-x-1/2 w-[16%] max-w-[190px]"
        aria-hidden="true"
      >
        <svg viewBox="0 0 180 68" className="w-full h-auto drop-shadow-[0_2px_4px_rgba(44,30,18,0.22)]">
          {/* Terracotta window planter box */}
          <path
            d="M16 42 L164 42 L156 62 L24 62 Z"
            fill="#BE6E4F"
            stroke="#4A3122"
            strokeWidth="1.8"
          />
          <rect x="12" y="38" width="156" height="6" rx="2" fill="#CE7D5D" stroke="#4A3122" strokeWidth="1.6" />
          {/* Botanical scalloped geranium foliage */}
          {[36, 56, 78, 102, 124, 144].map((x, i) => (
            <g key={x}>
              <path
                d={`M${x} 38 Q${x - 12} ${22 + (i % 2) * 4} ${x - 2} ${18 + (i % 2) * 4} Q${x + 11} ${21 + (i % 2) * 4} ${x + 2} 38 Z`}
                fill={i % 2 === 0 ? '#557F41' : '#65914D'}
                stroke="#2E4224"
                strokeWidth="1.2"
              />
              <path
                d={`M${x - 8} 40 Q${x - 18} 31 ${x - 10} 26 Q${x - 1} 30 ${x - 4} 40 Z`}
                fill="#486E36"
                stroke="#2E4224"
                strokeWidth="1"
              />
            </g>
          ))}
          {/* Multi-petal hand-inked scarlet & rose geranium clusters */}
          {[42, 74, 106, 138].map((cx, idx) => {
            const cy = idx % 2 === 0 ? 19 : 15;
            const cMain = idx % 2 === 0 ? '#CE5345' : '#DB6856';
            return (
              <g key={cx}>
                <circle cx={cx - 5} cy={cy + 3} r="5.5" fill={cMain} stroke="#592820" strokeWidth="1" />
                <circle cx={cx + 5} cy={cy + 3} r="5.2" fill="#BA4739" stroke="#592820" strokeWidth="1" />
                <circle cx={cx} cy={cy - 3} r="5.8" fill={cMain} stroke="#592820" strokeWidth="1" />
                <circle cx={cx} cy={cy + 1} r="2.2" fill="#F5D3A8" />
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  if (decorId === 'lantern_garland') {
    const warmGlow = timePhase === 'Starlight' || timePhase === 'Dusk' ? 0.9 : 0.55;
    const pts = [
      { x: 40, y: 34 },
      { x: 140, y: 58 },
      { x: 250, y: 68 },
      { x: 360, y: 58 },
      { x: 460, y: 34 },
    ];
    return (
      <div
        className="pointer-events-none absolute top-[6%] inset-x-[14%]"
        aria-hidden="true"
      >
        <svg viewBox="0 0 500 100" className="w-full h-auto overflow-visible">
          <defs>
            <radialGradient id="pf-lantern-halo">
              <stop offset="0%" stopColor="#FFE89C" stopOpacity={warmGlow} />
              <stop offset="55%" stopColor="#F5BD58" stopOpacity={warmGlow * 0.28} />
              <stop offset="100%" stopColor="#F5BD58" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* Draped twine cord */}
          <path
            d="M0 16 Q250 112 500 16"
            fill="none"
            stroke="#59412C"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          {pts.map((p) => (
            <g key={p.x} transform={`translate(${p.x}, ${p.y})`}>
              <circle cx="0" cy="18" r="24" fill="url(#pf-lantern-halo)" />
              <line x1="0" y1="0" x2="0" y2="8" stroke="#4D3724" strokeWidth="1.3" />
              {/* Brass cap */}
              <path d="M-7 10 L7 10 L4 6 L-4 6 Z" fill="#A87E3A" stroke="#3D2B1B" strokeWidth="1.1" />
              {/* Glass lantern globe */}
              <rect x="-6.5" y="10" width="13" height="14" rx="4" fill="#FFF3C4" stroke="#4A3521" strokeWidth="1.2" opacity="0.92" />
              <line x1="-2" y1="10" x2="-2" y2="24" stroke="#6E5233" strokeWidth="0.7" opacity="0.55" />
              <line x1="2" y1="10" x2="2" y2="24" stroke="#6E5233" strokeWidth="0.7" opacity="0.55" />
              {/* Candle wick & flame */}
              <ellipse cx="0" cy="17.5" rx="2.2" ry="3.8" fill="#FFC94B" />
              <ellipse cx="0" cy="18.2" rx="1.1" ry="2.1" fill="#FFFDF0" />
              {/* Brass base */}
              <rect x="-5.5" y="24" width="11" height="2.8" rx="1" fill="#8C672F" stroke="#3D2B1B" strokeWidth="0.9" />
            </g>
          ))}
        </svg>
      </div>
    );
  }

  if (decorId === 'hanging_ivy') {
    const vines = [42, 126, 232, 338, 438];
    const lengths = [84, 118, 96, 124, 90];
    return (
      <div
        className="pointer-events-none absolute top-0 inset-x-[12%]"
        aria-hidden="true"
      >
        <svg viewBox="0 0 480 140" className="w-full h-auto overflow-visible">
          {vines.map((vx, vi) => {
            const len = lengths[vi];
            const leafSteps = [20, 38, 56, 74, 92, 108].filter((y) => y < len);
            return (
              <g key={vx}>
                <path
                  d={`M${vx} 0 Q${vx + (vi % 2 === 0 ? 10 : -10)} ${len * 0.45} ${vx + (vi % 2 === 0 ? -4 : 6)} ${len}`}
                  fill="none"
                  stroke="#3E572E"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                {leafSteps.map((ly, li) => {
                  const side = li % 2 === 0 ? -1 : 1;
                  const sx = vx + Math.sin(ly * 0.06) * 4;
                  const col = li % 3 === 0 ? '#4D783B' : li % 3 === 1 ? '#5F8E49' : '#3F6530';
                  return (
                    <path
                      key={ly}
                      d={`M${sx} ${ly} C${sx + side * 14} ${ly - 6} ${sx + side * 18} ${ly + 7} ${sx + side * 10} ${ly + 11} C${sx + side * 4} ${ly + 13} ${sx} ${ly + 6} ${sx} ${ly} Z`}
                      fill={col}
                      stroke="#2B3E20"
                      strokeWidth="0.95"
                    />
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  if (decorId === 'brass_chimes') {
    const tubes = [
      { x: 24, len: 62 },
      { x: 38, len: 78 },
      { x: 52, len: 90 },
      { x: 66, len: 74 },
      { x: 80, len: 56 },
    ];
    return (
      <div
        className="pointer-events-none absolute top-[2%] left-[51%] -translate-x-1/2 w-24"
        aria-hidden="true"
      >
        <svg viewBox="0 0 104 146" className="w-full h-auto drop-shadow-[0_2px_4px_rgba(44,30,18,0.22)]">
          {/* Hanging cord & oak disc */}
          <line x1="52" y1="0" x2="52" y2="20" stroke="#5B4430" strokeWidth="1.6" />
          <ellipse cx="52" cy="24" rx="38" ry="6" fill="#9A7248" stroke="#3F2B1A" strokeWidth="1.4" />
          {/* Aged brass chime pipes */}
          {tubes.map((t) => (
            <g key={t.x}>
              <line x1={t.x} y1="26" x2={t.x} y2="36" stroke="#6E5233" strokeWidth="1" />
              <rect
                x={t.x - 3.2}
                y="36"
                width="6.4"
                height={t.len}
                rx="2"
                fill="#DFBA61"
                stroke="#5A4218"
                strokeWidth="1.1"
              />
              <line
                x1={t.x - 1.1}
                y1="38"
                x2={t.x - 1.1}
                y2={34 + t.len}
                stroke="#FFF3C6"
                strokeWidth="1"
                opacity="0.65"
              />
            </g>
          ))}
          {/* Center clapper & teardrop sail */}
          <line x1="52" y1="28" x2="52" y2="128" stroke="#5B4430" strokeWidth="1" />
          <circle cx="52" cy="96" r="5" fill="#7D5836" stroke="#3F2B1A" strokeWidth="1.1" />
          <path d="M52 124 C45 132 45 140 52 142 C59 140 59 132 52 124 Z" fill="#C79F4B" stroke="#4D3715" strokeWidth="1.1" />
        </svg>
      </div>
    );
  }

  return null;
};
