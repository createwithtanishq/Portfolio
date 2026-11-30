/*
  CarePath: the booking rules behind the prototype. Plain functions, tested in model.test.js.
  A fictional outpatient clinic network. No clinical decisions, advice or health records.
*/

export const CLINIC = { name: 'Northgate Clinic', address: '14 Lake Road, Bengaluru', access: 'Step-free entrance, a lift to every floor and an accessible toilet.' };
export const DAYS = [{ id: 'tue', label: 'Tue 12 Jan', short: 'Tue 12' }, { id: 'wed', label: 'Wed 13 Jan', short: 'Wed 13' }, { id: 'thu', label: 'Thu 14 Jan', short: 'Thu 14' }];
export const TIMES = ['09:00', '10:30', '14:00', '15:30'];
export const SLOTS = DAYS.flatMap((d) => TIMES.map((t) => `${d.id}-${t}`));
export const slotLabel = (id) => { if (!id) return ''; const [d, t] = id.split('-'); return `${DAYS.find((x) => x.id === d).label}, ${t}`; };
export const NEEDS = ['Step-free access', 'An interpreter', 'Someone coming with me'];

export const STATUS = {
  ready: { patient: 'Ready to book', staff: 'Ready to book', tone: 'info' },
  callback: { patient: "We'll call you", staff: 'Call back requested', tone: 'warn' },
  booked: { patient: 'Booked', staff: 'Booked', tone: 'ok' },
  cancelled: { patient: 'Cancelled', staff: 'Cancelled', tone: 'neutral' },
};
/* Who may move a referral, and where to. Booking again after a cancellation is allowed until the book-by date. */
export const TRANSITIONS = [
  { from: ['ready', 'callback', 'cancelled'], action: 'book', to: 'booked', by: ['patient', 'coordinator'] },
  { from: ['booked'], action: 'book', to: 'booked', by: ['patient', 'coordinator'], note: 'reschedule' },
  { from: ['booked'], action: 'cancel', to: 'cancelled', by: ['patient', 'coordinator'] },
  { from: ['ready', 'cancelled'], action: 'callback', to: 'callback', by: ['patient'] },
];
const allowed = (from, action, by) => TRANSITIONS.some((t) => t.from.includes(from) && t.action === action && t.by.includes(by));

export const clock = (n) => `Today, ${String(9 + Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;

export const initialState = () => ({
  tick: 12,
  bookings: { 'tue-09:00': 'CP-190', 'wed-14:00': 'CP-195', 'thu-10:30': 'CP-187' },
  referrals: [
    { id: 'CP-201', mine: true, patient: 'You (this demo)', from: 'Riverside Practice', type: 'Outpatient appointment', bookBy: 'Fri 15 Jan', status: 'ready', slot: null, needs: [] },
    { id: 'CP-198', patient: 'J. Moreno', from: 'Lakeside Health Centre', type: 'Outpatient appointment', bookBy: 'Mon 18 Jan', status: 'ready', slot: null, needs: ['An interpreter'] },
    { id: 'CP-196', patient: 'S. Khan', from: 'Riverside Practice', type: 'Outpatient appointment', bookBy: 'Wed 20 Jan', status: 'callback', slot: null, needs: [] },
    { id: 'CP-195', patient: 'R. Das', from: 'Hillview Clinic', type: 'Outpatient appointment', bookBy: 'Thu 14 Jan', status: 'booked', slot: 'wed-14:00', needs: ['Step-free access'] },
  ],
  log: [{ at: 'Today, 08:55', text: 'CP-196 asked for a call back', by: 'Patient' }],
});

export const isFree = (state, slot) => SLOTS.includes(slot) && !state.bookings[slot];
export const freeSlots = (state) => SLOTS.filter((s) => isFree(state, s));
/* The nearest free times after a slot that has just been taken, for a gentle recovery. */
export const nearestFree = (state, slot, n = 3) => { const i = SLOTS.indexOf(slot); return [...SLOTS.slice(i + 1), ...SLOTS.slice(0, i).reverse()].filter((s) => isFree(state, s)).slice(0, n); };

export function reduce(state, a) {
  const r = state.referrals.find((x) => x.id === a.refId);
  if (!r) return state;
  const at = clock(state.tick);
  const next = (patch, bookings, text) => ({
    ...state, tick: state.tick + 3, bookings: bookings ?? state.bookings,
    referrals: state.referrals.map((x) => (x.id === r.id ? { ...x, ...patch } : x)),
    log: [...state.log, { at, text, by: a.by === 'coordinator' ? 'Coordinator' : 'Patient' }],
  });
  switch (a.type) {
    case 'book': {
      if (!allowed(r.status, 'book', a.by) || !isFree(state, a.slot)) return state;
      const bookings = { ...state.bookings, [a.slot]: r.id };
      if (r.slot) delete bookings[r.slot];
      const text = r.status === 'booked' ? `${r.id} moved from ${slotLabel(r.slot)} to ${slotLabel(a.slot)}` : `${r.id} booked for ${slotLabel(a.slot)}`;
      return next({ status: 'booked', slot: a.slot, needs: a.needs ?? r.needs }, bookings, text);
    }
    case 'cancel': {
      if (!allowed(r.status, 'cancel', a.by)) return state;
      const bookings = { ...state.bookings }; delete bookings[r.slot];
      return next({ status: 'cancelled', slot: null }, bookings, `${r.id} cancelled ${slotLabel(r.slot)}`);
    }
    case 'callback':
      if (!allowed(r.status, 'callback', a.by)) return state;
      return next({ status: 'callback' }, null, `${r.id} asked for a call back`);
    default:
      return state;
  }
}
