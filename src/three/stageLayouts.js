/*
  Where every piece on a case-study stage starts (scattered) and ends (in structure).
  Pure and deterministic: the same project always gets the same scatter, so the drawn still and the 3D agree.
  Units: metres on a stage whose floor is y = 0, centred on x = 0, with the audience towards +z.
*/

export const CHIP = { r: 0.16, h: 0.055, step: 0.06 };
export const BOX = { w: 0.34, h: 0.22, d: 0.26 };

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const lerp = (a, b, t) => a + (b - a) * t;

function scatter(rand) {
  return {
    start: [lerp(-4, 4, rand()), lerp(1.3, 4.3, rand()), lerp(-1.4, 1.9, rand())],
    rotStart: [rand() * Math.PI * 2, rand() * Math.PI * 2, rand() * Math.PI * 2],
    spin: lerp(-1.2, 1.2, rand()),
    phase: rand() * Math.PI * 2,
  };
}

function stacks({ heights, rows = 3 }, token, rand) {
  const tokens = [];
  const perRow = Math.ceil(heights.length / rows);
  heights.forEach((h, s) => {
    const row = Math.floor(s / perRow);
    const inRow = Math.min(perRow, heights.length - row * perRow);
    const col = s - row * perRow;
    const x = (col - (inRow - 1) / 2) * 0.44;
    const z = -0.95 + row * 0.95;
    for (let k = 0; k < h; k++) {
      tokens.push({ ...scatter(rand), end: [x, CHIP.h / 2 + k * CHIP.step, z], rotEnd: [0, 0, 0], color: s, order: (s + k / h) / heights.length });
    }
  });
  return { tokens, fixtures: [] };
}

function row({ count, curve = 0.2, stand = true, ring = false }, token, rand) {
  const tokens = [];
  const spacing = Math.min(0.36, 8 / count);
  for (let i = 0; i < count; i++) {
    let x;
    let z;
    let ry = 0;
    if (ring) {
      const a = (i / count) * Math.PI * 2;
      x = Math.cos(a) * 2.1;
      z = Math.sin(a) * 1.25;
      ry = -a;
    } else {
      x = (i - (count - 1) / 2) * spacing;
      z = curve * 2 * (x / 4) ** 2 * 4 - 0.5;
    }
    const y = token === 'box' ? BOX.h / 2 : stand ? CHIP.r : CHIP.h / 2;
    tokens.push({ ...scatter(rand), end: [x, y, z], rotEnd: stand && token !== 'box' ? [0, 0, Math.PI / 2] : [0, ry, 0], color: i, order: i / count });
  }
  return { tokens, fixtures: [] };
}

function pillars({ count, height, slab }, token, rand) {
  const tokens = [];
  const span = Math.min(5.2, count * 1.1);
  for (let p = 0; p < count; p++) {
    const x = count === 1 ? 0 : -span / 2 + (p * span) / (count - 1);
    for (let k = 0; k < height; k++) {
      tokens.push({ ...scatter(rand), end: [x, CHIP.h / 2 + k * CHIP.step, 0], rotEnd: [0, 0, 0], color: p, order: (p + k / height) / count });
    }
  }
  const top = height * CHIP.step;
  const fixtures = slab ? [{ size: [span + 0.7, 0.07, 0.55], pos: [0, top + 0.035, 0], tone: 'accent' }] : [];
  return { tokens, fixtures };
}

function bracket({ players = 16 }, token, rand) {
  // Entrants in the front row, each round one step further upstage, the champion at the back under the light.
  const tokens = [];
  const fixtures = [];
  const rounds = Math.round(Math.log2(players)) + 1;
  const zOf = (r) => 1.5 - (r * 3.0) / (rounds - 1);
  const xOf = (r, i) => (i - (players / 2 ** r - 1) / 2) * (8 / players) * 2 ** r;
  const bar = (x1, z1, x2, z2) => fixtures.push({ size: [Math.max(0.018, Math.abs(x2 - x1)), 0.01, Math.max(0.018, Math.abs(z2 - z1))], pos: [(x1 + x2) / 2, 0.005, (z1 + z2) / 2], tone: 'line' });
  for (let r = 0; r < rounds; r++) {
    const n = players / 2 ** r;
    const champion = r === rounds - 1;
    for (let i = 0; i < n; i++) {
      const x = xOf(r, i);
      const z = zOf(r);
      const height = champion ? 3 : 1;
      for (let k = 0; k < height; k++) {
        tokens.push({ ...scatter(rand), end: [x, CHIP.h / 2 + k * CHIP.step, z], rotEnd: [0, 0, 0], color: champion ? 1 : r === 0 ? 0 : 2, order: r / rounds + i / (n * rounds) });
      }
      if (r > 0) {
        const zPrev = zOf(r - 1);
        const zMid = (zPrev + z) / 2;
        const xa = xOf(r - 1, i * 2);
        const xb = xOf(r - 1, i * 2 + 1);
        bar(xa, zPrev - 0.2, xa, zMid);
        bar(xb, zPrev - 0.2, xb, zMid);
        bar(xa, zMid, xb, zMid);
        bar(x, zMid, x, z + 0.2);
      }
    }
  }
  return { tokens, fixtures };
}

function grid({ cols, rows, booked }, token, rand) {
  const tokens = [];
  const fixtures = [];
  const pick = rng(cols * 31 + rows);
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const x = (c - (cols - 1) / 2) * 0.72;
      const z = (r - (rows - 1) / 2) * 0.62;
      fixtures.push({ size: [0.6, 0.02, 0.5], pos: [x, 0.01, z], tone: 'plate' });
      if (pick() < booked) {
        tokens.push({ ...scatter(rand), end: [x, 0.02 + BOX.h / 2, z], rotEnd: [0, 0, 0], color: (c + r) % 2, order: (c * rows + r) / (cols * rows) });
      }
    }
  }
  return { tokens, fixtures };
}

function lanes({ lanes: counts }, token, rand) {
  const tokens = [];
  const fixtures = [];
  const n = counts.length;
  counts.forEach((count, l) => {
    const x = (l - (n - 1) / 2) * 1.55;
    fixtures.push({ size: [0.62, 0.02, 3.3], pos: [x, 0.01, -0.05], tone: 'plate' });
    for (let k = 0; k < count; k++) {
      tokens.push({ ...scatter(rand), end: [x, 0.02 + BOX.h / 2, 1.35 - k * 0.42], rotEnd: [0, (rand() - 0.5) * 0.12, 0], color: l, order: (l + k / count) / n });
    }
  });
  return { tokens, fixtures };
}

function drawing({ rows, cols = 5 }, token, rand) {
  const tokens = [];
  const fixtures = [];
  const xOf = (c) => (c - (cols - 1) / 2) * 1.6;
  const zOf = (r) => -2.0 + (r * 3.6) / Math.max(1, rows.length - 1);
  for (let c = 0; c < cols; c++) fixtures.push({ size: [0.05, 0.006, 3.9], pos: [xOf(c), 0.003, -0.2], tone: 'plate' });
  rows.forEach((bears, r) => {
    const z = zOf(r);
    bears.forEach((c, k) => {
      tokens.push({ ...scatter(rand), end: [xOf(c), CHIP.h / 2, z], rotEnd: [0, 0, 0], color: c, order: (r + k / bears.length) / rows.length });
    });
    const lo = Math.min(...bears);
    const hi = Math.max(...bears);
    fixtures.push({ size: [Math.max(0.36, xOf(hi) - xOf(lo) + 0.36), 0.04, 0.07], pos: [(xOf(lo) + xOf(hi)) / 2, CHIP.h + 0.03, z], tone: 'accent' });
  });
  return { tokens, fixtures };
}

const LAYOUTS = { stacks, row, pillars, bracket, grid, lanes, drawing };

export function buildStage(stage, seed) {
  const make = LAYOUTS[stage.layout.type];
  if (!make) throw new Error(`Unknown stage layout: ${stage.layout.type}`);
  return make(stage.layout, stage.token, rng(stage.seed ?? seed));
}
