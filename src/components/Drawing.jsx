import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BEARS, COLUMNS, DRAWING_ORDER, bearsText, sheetNo } from '../data/practice';
import { WORK } from '../data/work';
import { usePrefs } from '../lib/prefs-context';

/*
  Drawing 01, the signature visual: the practice drawn as a structure. Columns are disciplines; every case
  study is a beam resting only on the columns it used. It is plain SVG, so it renders before any script,
  prints, and needs no WebGL. Each beam is a real link; the column buttons below light up what each
  discipline carries. Motion is structural: beams draw in from their first bearing, once.
*/
/* Two sets of measurements for one drawing: wide (names beside the beams) and compact for phones
   (each name sits above its beam so all five columns fit the screen). CSS shows one; both are real links. */
const WIDE = { W: 880, colX: (i) => 330 + i * 118, top: 132, step: 40, compact: false };
const COMPACT = { W: 360, colX: (i) => 44 + i * 68, top: 58, step: 44, compact: true };

export function Glyph({ id, size = 'sm' }) {
  /* A project's mark, generated from the same grid: five bays, filled where it bears. */
  const bears = BEARS[id] ?? [];
  return (
    <svg className={`glyph glyph-${size}`} viewBox="0 0 58 12" aria-hidden="true" focusable="false">
      <line x1="0" y1="6" x2="58" y2="6" className="glyph-axis" />
      {COLUMNS.map((c, i) => (
        <rect key={c.id} x={i * 12} y="1" width="10" height="10" className={bears.includes(c.id) ? 'glyph-on' : 'glyph-off'} />
      ))}
    </svg>
  );
}

export default function Drawing() {
  const navigate = useNavigate();
  const { reduced } = usePrefs();
  const [col, setCol] = useState(null);
  const [hot, setHot] = useState(null);
  const byId = Object.fromEntries(WORK.map((w) => [w.id, w]));
  const beams = DRAWING_ORDER.filter((id) => byId[id]);
  const lit = (id) => (hot ? hot === id : col ? BEARS[id]?.includes(col) : true);

  const svg = (g) => {
    const H = g.top + g.step * beams.length + (g.compact ? 30 : 70);
    const base = g.compact ? H - 22 : H - 54;
    return (
      <svg viewBox={`0 0 ${g.W} ${H}`} className={`drawing-svg ${g.compact ? 'is-compact' : 'is-wide'}`} role="group"
        aria-label="Drawing 01: the practice as a structure. Each case study is a link.">
        {!g.compact && (
          <g className="d-dim" aria-hidden="true">
            <line x1={g.colX(0)} y1="44" x2={g.colX(4)} y2="44" />
            {COLUMNS.map((c, i) => <line key={c.id} x1={g.colX(i) - 5} y1="49" x2={g.colX(i) + 5} y2="39" />)}
            <text x={(g.colX(0) + g.colX(4)) / 2} y="32" textAnchor="middle" className="d-mono">5 DISCIPLINES · {beams.length} CASE STUDIES · ONE PRACTICE</text>
          </g>
        )}
        {COLUMNS.map((c, i) => {
          const cy = g.compact ? 22 : 84;
          const r = g.compact ? 11 : 13;
          return (
            <g key={c.id} className={`d-col${col === c.id ? ' is-on' : ''}`} aria-hidden="true"
              onMouseEnter={() => setCol(c.id)} onMouseLeave={() => setCol(null)}>
              {!g.compact && <rect x={g.colX(i) - 40} y="64" width="80" height={H - 64} className="d-hit" />}
              <circle cx={g.colX(i)} cy={cy} r={r} className="d-bubble" />
              <text x={g.colX(i)} y={cy + 4.5} textAnchor="middle" className="d-mono d-letter">{c.id}</text>
              <line x1={g.colX(i)} y1={cy + r + 1} x2={g.colX(i)} y2={base} className="d-gridline" />
              <rect x={g.colX(i) - (g.compact ? 10 : 14)} y={base} width={g.compact ? 20 : 28} height={g.compact ? 5 : 6} className="d-base" />
              {!g.compact && (
                <text x={g.colX(i)} y={H - 28} textAnchor="middle" className="d-mono d-collabel">{c.label.toUpperCase().replace('CREATIVE TECHNOLOGY', 'CREATIVE TECH')}</text>
              )}
            </g>
          );
        })}
        {beams.map((id, j) => {
          const w = byId[id];
          const idx = BEARS[id].map((b) => COLUMNS.findIndex((c) => c.id === b));
          const label = w.meta.short;
          const rowTop = g.top + j * g.step;
          const y = g.compact ? rowTop + 27 : rowTop;
          const x0 = g.colX(Math.min(...idx)) - (g.compact ? 12 : 16);
          const x1 = g.colX(Math.max(...idx)) + (g.compact ? 12 : 16);
          return (
            <a key={id} href={`/project/${id}`} className={`d-beam${lit(id) ? '' : ' is-dim'}${hot === id ? ' is-hot' : ''}`}
              aria-label={`${sheetNo(id)} ${label}: ${bearsText(id)}`}
              onMouseEnter={() => setHot(id)} onMouseLeave={() => setHot(null)} onFocus={() => setHot(id)} onBlur={() => setHot(null)}
              onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); navigate(`/project/${id}`); } }}
              style={{ '--j': j }}>
              {g.compact ? (
                <>
                  <rect x="0" y={rowTop} width={g.W} height={g.step - 2} className="d-hit" />
                  <text y={rowTop + 14}>
                    <tspan x="2" dy="-1" className="d-mono d-num">{sheetNo(id)}</tspan>{' '}
                    <tspan x="26" dy="1" className="d-name">{label}</tspan>
                  </text>
                </>
              ) : (
                <>
                  <rect x="20" y={y - 18} width={x1 - 4} height="36" className="d-hit" />
                  <text y={y + 5}>
                    <tspan x="40" dy="-1" className="d-mono d-num">{sheetNo(id)}</tspan>{' '}
                    <tspan x="72" dy="1" className="d-name">{label}</tspan>
                  </text>
                  <line x1={72 + label.length * 7.4 + 14} y1={y} x2={x0 - 8} y2={y} className="d-leader" />
                </>
              )}
              <rect x={x0} y={y - 3} width={x1 - x0} height="6" className="d-bar" style={{ transformOrigin: `${x0}px ${y}px` }} />
              {idx.map((i) => (
                <rect key={i} x={g.colX(i) - (g.compact ? 5 : 6)} y={y - (g.compact ? 8 : 9)} width={g.compact ? 10 : 12} height={g.compact ? 16 : 18} className="d-bearing" />
              ))}
            </a>
          );
        })}
      </svg>
    );
  };

  return (
    <figure className={`drawing${reduced ? ' is-still' : ''}`} aria-labelledby="drawing-cap">
      <div className="drawing-frame">
        {svg(WIDE)}
        {svg(COMPACT)}
      </div>
      <div className="drawing-key needs-js" role="group" aria-label="Light up a discipline">
        {COLUMNS.map((c) => (
          <button key={c.id} type="button" className="key-btn" aria-pressed={col === c.id} onClick={() => setCol(col === c.id ? null : c.id)}>
            <span className="key-letter" aria-hidden="true">{c.id}</span>{c.label}
          </button>
        ))}
      </div>
      <figcaption id="drawing-cap" className="drawing-cap">
        <span className="mono">Drawing 01</span> Each case study rests on the disciplines it used. Choose a discipline, or open any beam.
      </figcaption>
    </figure>
  );
}
