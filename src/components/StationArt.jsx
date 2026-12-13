import React from 'react';

/*
  The static baseline for every 3D station: a line drawing of the same subject. It renders in the
  prerendered HTML, without JavaScript or WebGL, and stays in place if 3D is slow, fails or is lost.
  Counts are the real ones where the drawing shows a count (29 teams and 22 judges at Hackabury,
  22 degrees in the MA study, six pillars, four principles); nothing here is an invented statistic.
*/
const range = (n) => Array.from({ length: n }, (_, i) => i);

function Bracket() {
  /* Sixteen entrants through a winners' bracket to a final; the lower block is the losers' bracket. */
  const rounds = [8, 4, 2, 1];
  return (
    <g>
      {rounds.map((n, r) => range(n).map((i) => {
        const gap = 360 / n; const y = 40 + gap * i + gap / 2; const x = 40 + r * 120;
        return (
          <g key={`${r}-${i}`}>
            <rect x={x} y={y - 9} width="80" height="18" className="sa-box" />
            {r < 3 && <polyline points={`${x + 80},${y} ${x + 100},${y} ${x + 100},${40 + (360 / (n / 2)) * Math.floor(i / 2) + 180 / (n / 2)} ${x + 120},${40 + (360 / (n / 2)) * Math.floor(i / 2) + 180 / (n / 2)}`} className="sa-line" />}
          </g>
        );
      }))}
      <rect x="520" y="211" width="60" height="38" className="sa-accent" />
      <line x1="400" y1="230" x2="520" y2="230" className="sa-line" />
      {range(6).map((i) => <rect key={i} x={40 + (i % 3) * 120} y={430 + Math.floor(i / 3) * 34} width="80" height="16" className="sa-box sa-faint" />)}
    </g>
  );
}

function Jam() {
  /* Hackabury 2026: 29 team tables and the 22 industry judges, from CCCU's published totals. */
  return (
    <g>
      {range(22).map((i) => <line key={`j${i}`} x1={60 + i * 24} y1="40" x2={60 + i * 24} y2="96" className="sa-accent-line" />)}
      {range(29).map((i) => <rect key={`t${i}`} x={60 + (i % 6) * 88} y={150 + Math.floor(i / 6) * 70} width="64" height="38" className="sa-box" />)}
      <text x="60" y="530" className="sa-label">29 teams · 22 judges · 24 hours</text>
    </g>
  );
}

function Bars({ n, label }) {
  return (
    <g>
      {range(n).map((i) => <rect key={i} x={50 + i * (520 / n)} y="120" width={(520 / n) * 0.6} height="300" className="sa-box" />)}
      <line x1="40" y1="420" x2="580" y2="420" className="sa-line" />
      <text x="50" y="460" className="sa-label">{label}</text>
    </g>
  );
}

function Pillars({ n, label }) {
  return (
    <g>
      <rect x="60" y="90" width="500" height="22" className="sa-accent" />
      {range(n).map((i) => <rect key={i} x={70 + i * (480 / n)} y="112" width={480 / n - 26} height="290" className="sa-box" />)}
      <rect x="60" y="402" width="500" height="14" className="sa-box" />
      <text x="60" y="460" className="sa-label">{label}</text>
    </g>
  );
}

function Contours() {
  return (
    <g>
      {range(9).map((i) => (
        <path key={i} className={i === 4 ? 'sa-accent-line' : 'sa-line'}
          d={`M30 ${120 + i * 38} C 160 ${80 + i * 38}, 260 ${170 + i * 34}, 380 ${120 + i * 38} S 560 ${90 + i * 40}, 600 ${130 + i * 36}`} />
      ))}
    </g>
  );
}

function Grid({ label }) {
  return (
    <g>
      {range(5).map((r) => range(7).map((c) => <rect key={`${r}${c}`} x={60 + c * 72} y={100 + r * 62} width="58" height="46" className={r === 1 && c === 2 ? 'sa-accent' : 'sa-box'} />))}
      {label && <text x="60" y="460" className="sa-label">{label}</text>}
    </g>
  );
}

const ART = {
  bracket: Bracket,
  jam: Jam,
  pathways: () => <Bars n={22} label="22 UK esports degrees, read in full" />,
  pillars: () => <Pillars n={6} label="Six pillars" />,
  principles: () => <Pillars n={4} label="Four principles" />,
  flant: Contours,
  conditions: () => <Grid label="One week, planned" />,
  creators: () => <Grid />,
  final: () => <Grid />,
};

export default function StationArt({ station = 'bracket', className = '' }) {
  const Art = ART[station] ?? ART.final;
  return (
    <svg viewBox="0 0 640 520" className={`station-art ${className}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <Art />
    </svg>
  );
}
