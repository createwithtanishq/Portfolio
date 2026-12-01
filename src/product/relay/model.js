/*
  Relay: the exception rules behind the prototype. Plain functions, tested in model.test.js.
  A fictional regional courier. Shipments, people, places and times are made up; nothing is live.
  Time is minutes from 00:00 on Tuesday 1 December; "now" is fixed at 11:00 so results repeat.
*/

export const NOW = 11 * 60;
export const OWNERS = { you: 'You', meera: 'Meera R.', arjun: 'Arjun S.' };
export const TYPES = ['Failed delivery', 'Delay', 'Missing scan', 'Damaged', 'Address issue'];
export const WINDOWS = ['Wed 2 Dec, 10:00–12:00', 'Wed 2 Dec, 14:00–16:00', 'Thu 3 Dec, 10:00–12:00'];
export const CLOSE_REASONS = ['Delivered', 'Cancelled by the customer', 'Duplicate exception'];
export const STATUS = {
  new: { label: 'New', tone: 'info' }, assigned: { label: 'Assigned', tone: 'neutral' }, investigating: { label: 'Investigating', tone: 'warn' },
  rescheduled: { label: 'Rescheduled', tone: 'info' }, escalated: { label: 'Escalated', tone: 'danger' }, resolved: { label: 'Resolved', tone: 'ok' },
};
const T = (day, hhmm) => { const [h, m] = hhmm.split(':').map(Number); return (day - 1) * 1440 + h * 60 + m; };
export const at = (min) => `${min >= 1440 ? 'Wed 2 Dec' : 'Tue 1 Dec'}, ${String(Math.floor((min % 1440) / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
export const span = (mins) => { const a = Math.abs(mins); const h = Math.floor(a / 60); const m = a % 60; return `${h ? `${h}h ` : ''}${m}m`.trim(); };

/* The severity rule, shown to the dispatcher next to every result so nothing is a black box. */
export function severity(e, now = NOW) {
  const left = e.due - now;
  if (left < 0) return { level: 'High', why: `Overdue by ${span(left)}` };
  if (left <= 120) return { level: 'High', why: `Due in ${span(left)}, under 2 hours` };
  if (left <= 480) return { level: 'Medium', why: `Due in ${span(left)}, under 8 hours` };
  if (e.type === 'Damaged') return { level: 'Medium', why: 'Damaged parcels are at least medium' };
  return { level: 'Low', why: `Due in ${span(left)}` };
}
export const isOpen = (e) => e.status !== 'resolved';
export const counts = (list, now = NOW) => ({
  open: list.filter(isOpen).length,
  overdue: list.filter((e) => isOpen(e) && e.due < now).length,
  unassigned: list.filter((e) => isOpen(e) && !e.owner).length,
});

const ev = (hhmm, text) => ({ at: T(1, hhmm), text });
export const initialState = () => ({
  tick: 0,
  undo: null,
  items: [
    { id: 'RL-4081', type: 'Failed delivery', reason: 'Recipient not available', due: T(1, '12:00'), opened: T(1, '10:28'), place: 'Eastgate hub', customer: 'K. Rao', owner: null, status: 'new', events: [ev('09:02', 'Out for delivery'), ev('10:25', 'Delivery attempted, no one home'), ev('10:28', 'Exception opened')], log: [] },
    { id: 'RL-4077', type: 'Delay', reason: 'Linehaul arrived late', due: T(1, '10:30'), opened: T(1, '08:40'), place: 'Northfield depot', customer: 'A. Shah', owner: 'meera', status: 'investigating', events: [ev('06:10', 'Left origin hub'), ev('08:40', 'Arrived late at depot')], log: [{ at: T(1, '08:55'), who: 'Meera R.', text: 'Asked the carrier for an update' }] },
    { id: 'RL-4072', type: 'Missing scan', reason: 'No scan since 07:10', due: T(1, '17:00'), opened: T(1, '10:10'), place: 'Last seen at Eastgate hub', customer: 'P. Nair', owner: null, status: 'new', events: [ev('07:10', 'Sorted at Eastgate hub'), ev('10:10', 'Exception opened: no scan for 3 hours')], log: [] },
    { id: 'RL-4065', type: 'Delay', reason: 'Vehicle breakdown', due: T(1, '15:00'), opened: T(1, '09:50'), place: 'Ring Road, Hebbal', customer: 'D. Iyer', owner: 'arjun', status: 'assigned', events: [ev('08:30', 'Out for delivery'), ev('09:50', 'Vehicle reported broken down')], log: [] },
    { id: 'RL-4060', type: 'Damaged', reason: 'Outer box crushed at sorting', due: T(2, '12:00'), opened: T(1, '07:15'), place: 'Eastgate hub', customer: 'S. Menon', owner: null, status: 'new', events: [ev('07:05', 'Sorted at Eastgate hub'), ev('07:15', 'Damage recorded with photos')], log: [] },
    { id: 'RL-4058', type: 'Address issue', reason: 'Flat number missing', due: T(1, '18:00'), opened: T(1, '09:05'), place: 'Indiranagar', customer: 'N. Bose', owner: 'you', status: 'assigned', events: [ev('09:05', 'Driver could not find the flat')], log: [] },
    { id: 'RL-4052', type: 'Failed delivery', reason: 'Gate code not working', due: T(2, '18:00'), opened: T(1, '08:30'), place: 'Whitefield', customer: 'R. Das', owner: null, status: 'new', events: [ev('08:30', 'Delivery attempted, gate locked')], log: [] },
    { id: 'RL-4049', type: 'Missing scan', reason: 'Delivered scan before out-for-delivery', due: T(1, '20:00'), opened: T(1, '10:45'), place: 'Koramangala', customer: 'V. Pillai', owner: null, status: 'new', events: [ev('10:40', 'Delivered'), { ...ev('09:15', 'Out for delivery'), late: true }], log: [] },
  ],
});

/* Events can arrive late or out of order; sort by when they happened and flag the stragglers. */
export const timeline = (e) => [...e.events].sort((a, b) => a.at - b.at);

/* Customers see only what helps them, never internal reasons or notes. */
export function customerView(e) {
  if (e.status === 'resolved') return e.closeReason === 'Delivered' ? 'Delivered' : 'Delivery closed. Contact us if you were expecting this parcel.';
  if (e.status === 'rescheduled') return `New delivery window: ${e.window}`;
  return e.type === 'Failed delivery' ? "We missed you. We'll be in touch to arrange a new time." : "Your parcel is delayed. We're working on it and will update you here.";
}

export function reduce(state, a) {
  const e = state.items.find((x) => x.id === a.id);
  const stamp = NOW + state.tick;
  const write = (patch, text, keepUndo = true) => ({
    ...state, tick: state.tick + 1,
    undo: keepUndo ? { id: e.id, before: e } : null,
    items: state.items.map((x) => (x.id === e.id ? { ...x, ...patch, log: [...x.log, { at: stamp, who: 'You', text }] } : x)),
  });
  switch (a.type) {
    case 'assign': {
      if (!e || !isOpen(e) || e.owner === a.owner) return state;
      const status = !a.owner ? 'new' : e.status === 'new' ? 'assigned' : e.status;
      return write({ owner: a.owner, status }, a.owner ? `Assigned to ${OWNERS[a.owner]}` : 'Unassigned');
    }
    case 'act': {
      if (!e || !isOpen(e) || e.owner !== 'you') return state;
      if (a.kind === 'update') return write({ status: 'investigating' }, 'Asked the carrier for an update');
      if (a.kind === 'reschedule' && WINDOWS.includes(a.window)) return write({ status: 'rescheduled', window: a.window }, `Rescheduled to ${a.window}; customer told`);
      if (a.kind === 'escalate' && a.note?.trim()) return write({ status: 'escalated' }, `Escalated to the supervisor: ${a.note.trim()}`);
      if (a.kind === 'close' && CLOSE_REASONS.includes(a.reason)) return write({ status: 'resolved', closeReason: a.reason }, `Closed: ${a.reason}`);
      return state;
    }
    case 'undo': {
      if (!state.undo) return state;
      return { ...state, undo: null, items: state.items.map((x) => (x.id === state.undo.id ? state.undo.before : x)) };
    }
    case 'late-event': {
      if (!e || e.events.some((x) => x.late)) return state;
      return { ...state, items: state.items.map((x) => (x.id === e.id ? { ...x, events: [...x.events, { at: T(1, '07:40'), text: 'Scanned at Eastgate hub (arrived late)', late: true }] } : x)) };
    }
    default:
      return state;
  }
}
