/*
  The stage that opens each case study: one lit set per project, where scattered pieces settle into the
  structure the project gave them as the reader scrolls. Every count is a published fact from the case study.
  Where a layout has to assume something (team sizes, bracket size), `note` says so on the page.

  layout types (see src/three/stageLayouts.js): stacks, row, pillars, bracket, grid, lanes
  token: 'chip' (a glossy counter) or 'box' (a parcel, a card, an appointment)
*/

import { BEARS, COLUMNS, DRAWING_ORDER } from './practice.js';

// 107 students in 29 teams: 20 teams of four and 9 of three add up to 107. The real split was not published.
const hackaburyTeams = [...Array(20).fill(4), ...Array(9).fill(3)];

export const stages = {
  9: {
    palette: { curtain: '#2a0f4a', sheen: '#c46cff', spot: '#ffb3f0', floor: '#120720', chips: ['#ff5d8f', '#ffb347', '#7c5cff', '#36d1c4'] },
    token: 'chip',
    layout: { type: 'stacks', heights: hackaburyTeams, rows: 3 },
    acts: [
      { label: '01 · Arrive', line: '107 students. 24 hours.', sub: 'One game jam, and no structure yet.' },
      { label: '02 · Form teams', line: '29 teams.', sub: 'The students worked in teams.' },
      { label: '03 · Build', line: '32 projects.', sub: 'Built within the 24 hours.' },
    ],
    note: 'Each counter is one student. Team sizes are spread evenly here; the real split was not published.',
  },
  2: {
    palette: { curtain: '#3b0d12', sheen: '#ff6b5e', spot: '#ffd2b8', floor: '#160506', chips: ['#f2ede4', '#e63946', '#1d1d1f'] },
    token: 'chip',
    layout: { type: 'bracket', players: 16 },
    acts: [
      { label: '01 · Sign-ups', line: '12 to 16 players.', sub: 'One collegiate Tekken 8 tournament.' },
      { label: '02 · Seeding', line: 'Double elimination.', sub: 'A loss drops you to the lower bracket, not out.' },
      { label: '03 · Finals', line: 'One champion.', sub: 'A full system for running the day.' },
    ],
    note: 'Bracket drawn for 16 players, the top of the format’s range.',
  },
  4: {
    palette: { curtain: '#0f2a22', sheen: '#8fd3b0', spot: '#f3ead7', floor: '#07130f', chips: ['#e8e2d5', '#a7bead', '#b65c3c'] },
    token: 'chip',
    layout: { type: 'row', count: 22, curve: 0.18, stand: true },
    acts: [
      { label: '01 · Collect', line: '22 UK esports degrees.', sub: 'Gathered for one study.' },
      { label: '02 · Read', line: 'Each read in full.', sub: 'Not sampled: every one.' },
      { label: '03 · Write', line: '12,000 words.', sub: 'An MA dissertation on where these degrees lead.' },
    ],
  },
  1: {
    palette: { curtain: '#0e2537', sheen: '#7cc4ff', spot: '#dbefff', floor: '#06111a', chips: ['#e8f1f8', '#5aa9e6', '#f2c14e'] },
    token: 'chip',
    layout: { type: 'pillars', count: 6, height: 11, slab: true },
    acts: [
      { label: '01 · Question', line: 'What keeps an esports organisation going?', sub: 'A conceptual model, built from research.' },
      { label: '02 · Model', line: 'Six pillars.', sub: 'Each one a part an organisation has to hold up.' },
      { label: '03 · Context', line: 'With reference to India.', sub: 'Applied to the Indian esports scene.' },
    ],
  },
  7: {
    palette: { curtain: '#3a2608', sheen: '#ffb84d', spot: '#ffe8b8', floor: '#140c02', chips: ['#ffd27a', '#e07a2e', '#f6efe2'] },
    token: 'chip',
    layout: { type: 'pillars', count: 4, height: 8, slab: false },
    acts: [
      { label: '01 · Compare', line: 'Emerging esports ecosystems.', sub: 'Studied side by side.' },
      { label: '02 · Distil', line: 'Four principles.', sub: 'For starting a new organisation.' },
    ],
  },
  3: {
    palette: { curtain: '#0b3036', sheen: '#62e0d0', spot: '#d9fbf6', floor: '#041315', chips: ['#a6f0e6', '#2bb3a3', '#f4f1ea'] },
    token: 'chip',
    layout: { type: 'pillars', count: 3, height: 9, slab: true },
    acts: [
      { label: '01 · Pressure', line: 'Players perform under pressure.', sub: 'The standard starts from that.' },
      { label: '02 · Standard', line: 'Three core conditions.', sub: 'An operating standard a team can run.' },
    ],
  },
  6: {
    palette: { curtain: '#06262e', sheen: '#3ff2ff', spot: '#c8fbff', floor: '#020c10', chips: ['#6ff7ff', '#1f8a9a', '#ff9f43'] },
    token: 'box',
    layout: { type: 'row', count: 18, curve: 0.55, stand: false, ring: true },
    acts: [
      { label: '01 · Concept', line: 'Co-op sci-fi survival.', sub: 'A game concept.' },
      { label: '02 · Shape', line: 'From loose ideas to one design.', sub: 'Written up as a single concept.' },
    ],
  },
  10: {
    palette: { curtain: '#350909', sheen: '#ff5a4f', spot: '#ffe2a8', floor: '#120303', chips: ['#ffcf66', '#d72638', '#f4f1ea'] },
    token: 'chip',
    layout: { type: 'row', count: 53, curve: 0.35, stand: true },
    acts: [
      { label: '01 · Archive', line: '53 titles.', sub: 'Films and series in one archive.' },
      { label: '02 · Order', line: 'One sequential timeline.', sub: 'Every title in order.' },
      { label: '03 · Live', line: '15 pages, live.', sub: 'A working fan site, built and shipped.' },
    ],
  },
  13: {
    palette: { curtain: '#262019', sheen: '#ffb000', spot: '#fff1c9', floor: '#0d0b08', chips: ['#ffb000', '#e85d04', '#f1f1ef', '#6c757d'] },
    token: 'box',
    layout: { type: 'lanes', lanes: [6, 4, 3, 5], laneLabels: ['New', 'Assigned', 'Rescheduled', 'Resolved'] },
    acts: [
      { label: '01 · Exceptions', line: 'Deliveries go wrong.', sub: 'Failed, delayed, damaged, unscanned or misaddressed.' },
      { label: '02 · Triage', line: 'Every exception gets an owner.', sub: 'And a delivery window to fix it in.' },
      { label: '03 · Resolve', line: 'Resolved, with a record.', sub: 'Every change logged, with undo, and late events handled.' },
    ],
    note: 'Parcels are sorted by status; the counts are for the picture, not from data.',
  },
  12: {
    palette: { curtain: '#0d3326', sheen: '#5fe0a8', spot: '#e3fff2', floor: '#04140e', chips: ['#bff5dc', '#2a9d6f', '#f5f3ee'] },
    token: 'box',
    layout: { type: 'grid', cols: 7, rows: 4, booked: 0.6 },
    acts: [
      { label: '01 · Referral', line: 'A referral arrives.', sub: 'The patient needs an outpatient appointment.' },
      { label: '02 · Book', line: 'Pick a time before the book-by date.', sub: 'Only free slots can be held.' },
      { label: '03 · Change', line: 'Change or cancel without losing your slot.', sub: 'With a phone route for anyone who needs it.' },
    ],
    note: 'A week of appointment slots; which ones are taken is for the picture.',
  },
  11: {
    palette: { curtain: '#101c4a', sheen: '#6f8bff', spot: '#e2e9ff', floor: '#050a1c', chips: ['#9db7ff', '#ffd166', '#f4f6fb', '#ef476f'] },
    token: 'box',
    layout: { type: 'lanes', lanes: [5, 4, 4], laneLabels: ['Reported', 'Refunded', 'No error'] },
    acts: [
      { label: '01 · Report', line: 'A payment looks wrong.', sub: 'The customer reports it from the payment itself.' },
      { label: '02 · Review', line: 'An agent owns the case.', sub: 'Duplicates caught, evidence requested.' },
      { label: '03 · Decide', line: 'Refund, or no error found.', sub: 'Two possible outcomes.' },
    ],
    note: 'Cards are sorted by outcome; the counts are for the picture, not from data.',
  },
};

/* Home: the noise of many projects settling into Drawing 01 — one counter for each discipline a case study rests on. */
stages.home = {
  seed: 2026,
  frame: 1.3,
  palette: { curtain: '#173a32', sheen: '#a7bead', spot: '#f6ead6', floor: '#08130f', chips: ['#b65c3c', '#a7bead', '#e8e2d5', '#518a73', '#d9a441'] },
  token: 'chip',
  layout: { type: 'drawing', cols: COLUMNS.length, rows: DRAWING_ORDER.map((id) => BEARS[id].map((b) => COLUMNS.findIndex((c) => c.id === b))) },
  acts: [
    { label: '01 · Noise', line: 'Events, creators, products.', sub: 'Every project starts as a pile of moving parts.' },
    { label: '02 · Structure', line: 'Systems that work.', sub: `${DRAWING_ORDER.length} case studies, built on ${COLUMNS.length} disciplines.` },
  ],
};

export const stageFor = (id) => stages[id] ?? null;
