import React from 'react';
import './cover.css';

/* A flat cover for product concepts in the case-study index, shown over the 3D window. */
const COVERS = {
  resolve: { line: 'Card disputes · Financial services', pill: 'R-1042 · Under review', bg: '#0b1f3a', ink: '#ffffff', chip: '#eaf1ff', chipInk: '#1e40af' },
  carepath: { line: 'Appointments · Healthcare', pill: 'Tue 12 Jan, 10:30 · Booked', bg: '#0c3f3a', ink: '#ffffff', chip: '#e1f0ec', chipInk: '#0a524c' },
  relay: { line: 'Delivery exceptions · Logistics', pill: 'RL-4081 · High · Due 12:00', bg: '#0f172a', ink: '#ffffff', chip: '#eef2ff', chipInk: '#3730a3' },
};

export default function ProductCover({ product, name }) {
  const c = COVERS[product];
  if (!c) return null;
  return (
    <div className="pc" style={{ '--pc-bg': c.bg, '--pc-ink': c.ink, '--pc-chip': c.chip, '--pc-chip-ink': c.chipInk }}>
      <span className="pc-line">{c.line}</span>
      <span className="pc-name">{name}</span>
      <span className="pc-foot"><span className="pc-pill">{c.pill}</span><span className="pc-note">Working prototype</span></span>
    </div>
  );
}
