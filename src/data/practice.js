/*
  The practice as a structure (Drawing 01). Five disciplines are the columns; each case study is a beam that
  bears on the disciplines it actually used. This is an editorial classification made from each case study's
  own content and its "hiring for" lenses, not a measurement.
*/
export const COLUMNS = [
  { id: 'A', label: 'Research', lens: 'research' },
  { id: 'B', label: 'Operations', lens: 'operations' },
  { id: 'C', label: 'Gaming', lens: 'events' },
  { id: 'D', label: 'Products', lens: 'product' },
  { id: 'E', label: 'Creative technology', lens: null },
];

/* Case-study id -> the columns it bears on. */
export const BEARS = {
  1: ['A', 'B'],      // Sustainable esports organisations
  7: ['A', 'B', 'C'], // Emerging Indian esports ecosystems
  3: ['A', 'B', 'C'], // Mental performance operating standard
  4: ['A', 'C'],      // MA dissertation
  9: ['B', 'C'],      // Hackabury 2026
  2: ['B', 'C', 'D'], // Tekken 8 tournament system
  13: ['B', 'D'],     // Relay
  11: ['D'],          // Resolve
  12: ['D'],          // CarePath
  10: ['D', 'E'],     // T-MCU Nexus
  6: ['C', 'E'],      // FLANT
};

/* Beams are drawn in this order, so the drawing reads as a staircase from research to creative technology. */
export const DRAWING_ORDER = [1, 7, 3, 4, 9, 2, 13, 11, 12, 10, 6];
export const sheetNo = (id) => String(DRAWING_ORDER.indexOf(Number(id)) + 1).padStart(2, '0');
export const columnLabel = (id) => COLUMNS.find((c) => c.id === id)?.label ?? id;
export const bearsText = (id) => (BEARS[id] ?? []).map(columnLabel).join(', ');
