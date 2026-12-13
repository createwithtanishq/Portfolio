/*
  Resolve: the case model behind the prototype. Plain functions with no React, so the rules can be tested.
  Everything is fictional: the bank, the people, the cards and the policy. Amounts are in paise.
*/

export const CARD = { name: 'Everyday debit card', last4: '4821' };

export const TRANSACTIONS = [
  { id: 't1', merchant: 'Metro Market', descriptor: 'METRO MARKET 0442 BENGALURU', category: 'Groceries', amount: 184200, date: '30 Nov', time: '18:42', pair: 't2', place: 'In store, Bengaluru' },
  { id: 't2', merchant: 'Metro Market', descriptor: 'METRO MARKET 0442 BENGALURU', category: 'Groceries', amount: 184200, date: '30 Nov', time: '18:42', pair: 't1', place: 'In store, Bengaluru' },
  { id: 't3', merchant: 'NBF*DIGITAL 8871', descriptor: 'NBF*DIGITAL 8871 MUMBAI', category: 'Online', amount: 19900, date: '29 Nov', time: '06:00', place: 'Online', knownAs: 'Nimbus Films, a streaming subscription, bills under this name.' },
  { id: 't4', merchant: 'Cityline Fuel', descriptor: 'CITYLINE FUEL 17 BENGALURU', category: 'Fuel', amount: 250000, date: '28 Nov', time: '09:15', place: 'In store, Bengaluru' },
  { id: 't5', merchant: 'Kettle & Co', descriptor: 'KETTLE AND CO INDIRANAGAR', category: 'Café', amount: 24000, date: '28 Nov', time: '08:02', place: 'In store, Bengaluru' },
  { id: 't6', merchant: 'Northline Metro', descriptor: 'NORTHLINE METRO RAIL', category: 'Transport', amount: 6000, date: '27 Nov', time: '19:30', place: 'Contactless, Bengaluru' },
];

export const REASONS = {
  twice: { label: 'Charged twice', hint: 'The same purchase shows more than once', agent: 'Duplicate charge' },
  amount: { label: 'Wrong amount', hint: 'You paid, but not the amount you agreed', agent: 'Incorrect amount' },
  notReceived: { label: "Didn't get what I paid for", hint: 'Goods or a service never arrived', agent: 'Not received' },
  unknown: { label: "I don't recognise it", hint: "We'll help you check the merchant first", agent: 'Unrecognised payment' },
  unauthorised: { label: "I didn't make this payment", hint: '', agent: 'Unauthorised use' },
};

/* What each side calls a status. The customer never sees internal wording. */
export const STATUS = {
  submitted: { customer: 'Received', agent: 'New', tone: 'info' },
  review: { customer: 'Under review', agent: 'In review', tone: 'info' },
  info: { customer: 'We need something from you', agent: 'Awaiting customer', tone: 'warn' },
  resolved: { customer: 'Resolved', agent: 'Resolved', tone: 'ok' },
  closed: { customer: 'Closed', agent: 'Closed', tone: 'neutral' },
};

/* Every allowed move, who may make it, and nothing else. Draft lives on the device until it is submitted. */
export const TRANSITIONS = [
  { from: 'draft', action: 'submit', to: 'submitted', by: 'customer' },
  { from: 'submitted', action: 'start', to: 'review', by: 'agent' },
  { from: 'review', action: 'request', to: 'info', by: 'agent' },
  { from: 'info', action: 'provide', to: 'review', by: 'customer' },
  { from: 'review', action: 'resolve', to: 'resolved', by: 'agent' },
  { from: 'review', action: 'close', to: 'closed', by: 'agent' },
];
export const FINAL = ['resolved', 'closed'];
export const allowed = (status, action, by) => TRANSITIONS.some((t) => t.from === status && t.action === action && t.by === by);

export const AGENTS = { you: 'You', priya: 'Priya S.', arun: 'Arun K.' };
/* The only decisions an agent can record, and the case status each one leads to. */
export const OUTCOMES = { refund: 'resolve', noError: 'close' };

export const inr = (paise) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(paise / 100);
export const txById = (id) => TRANSACTIONS.find((t) => t.id === id);

/* Demo clock: every recorded event moves it on by two minutes from 18:00 on Tuesday 1 December. */
export const clockLabel = (min) => `Today, ${String(18 + Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

/* ---------- validation ---------- */

export function parseRupees(input) {
  const clean = String(input ?? '').replace(/[₹,\s]/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return NaN;
  return Math.round(Number(clean) * 100);
}

export function validateAmount(input, charged) {
  if (!String(input ?? '').trim()) return 'Enter the amount you expected to pay';
  const p = parseRupees(input);
  if (Number.isNaN(p)) return 'Enter an amount in rupees, like 1,500';
  if (p <= 0) return 'The amount must be more than ₹0';
  if (p >= charged) return `This should be less than the ${inr(charged)} you were charged`;
  return null;
}

export const FILE_RULES = { types: ['pdf', 'jpg', 'jpeg', 'png'], maxKb: 5 * 1024 };
export function validateFile(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  if (!FILE_RULES.types.includes(ext)) return "This file type isn't supported. Upload a PDF, JPG or PNG.";
  if (file.kb > FILE_RULES.maxKb) return 'This file is over 5 MB. Upload a smaller copy or a screenshot of the receipt.';
  return null;
}

/* What a draft still needs before it can be submitted, keyed by the field that should get focus. */
export function draftErrors(draft) {
  const e = {};
  const tx = txById(draft.txId);
  if (!tx) e.tx = 'Choose the payment you want to report';
  if (!draft.reason) e.reason = 'Choose what is wrong with this payment';
  if (draft.reason === 'twice') {
    const other = txById(draft.otherTx);
    const matches = other && tx && other.id !== tx.id && other.merchant === tx.merchant && other.amount === tx.amount;
    if (!matches) e.otherTx = 'Select the other payment that matches this one';
  }
  if (draft.reason === 'amount') {
    const m = validateAmount(draft.expected, tx?.amount ?? 0);
    if (m) e.expected = m;
  }
  if (draft.reason === 'notReceived' && !draft.contacted) e.contacted = 'Tell us whether you have contacted the merchant';
  return e;
}

/* The customer's case for a payment or its duplicate twin, so the same purchase is never reported twice. */
export function caseForPayment(cases, txId) {
  const ids = [txId, txById(txId)?.pair].filter(Boolean);
  return cases.find((c) => c.mine && (ids.includes(c.txId) || ids.includes(c.otherTx))) ?? null;
}

export const customerTimeline = (c) => c.log.filter((l) => l.visible).slice().reverse();

/* ---------- state ---------- */

const seed = () => [
  {
    id: 'R-1038', mine: false, customer: 'A. Mehta', tx: { merchant: 'QuickCab', amount: 64000, date: '29 Nov', time: '23:10', place: 'Online' },
    reason: 'unauthorised', status: 'review', owner: 'priya', priority: 'Urgent', age: '2 days', evidence: 'Not needed', answers: ['Customer says they did not make this payment', 'Card frozen by the customer at 23:20'],
    log: [{ at: '29 Nov, 23:24', by: 'customer', text: 'Report sent', visible: true }, { at: '30 Nov, 09:02', by: 'agent', who: 'Priya S.', text: 'Review started', visible: true }],
  },
  {
    id: 'R-1035', mine: false, customer: 'R. Iyer', tx: { merchant: 'Bloom Florist', amount: 120000, date: '26 Nov', time: '12:40', place: 'Online' },
    reason: 'amount', status: 'info', owner: 'you', priority: 'Normal', age: '4 days', evidence: 'Requested', answers: ['Expected ₹900.00, charged ₹1,200.00'],
    log: [{ at: '27 Nov, 10:15', by: 'customer', text: 'Report sent', visible: true }, { at: '27 Nov, 14:30', by: 'agent', who: 'You', text: 'Please upload the order confirmation that shows the agreed price.', visible: true }],
  },
  {
    id: 'R-1029', mine: false, customer: 'S. Khan', tx: { merchant: 'Parcel Point', amount: 89900, date: '18 Nov', time: '16:05', place: 'Online' },
    reason: 'notReceived', status: 'resolved', owner: 'arun', priority: 'Normal', age: '9 days', evidence: 'Received', answers: ['Contacted the merchant: yes, no reply'],
    log: [{ at: '20 Nov, 11:00', by: 'customer', text: 'Report sent', visible: true }, { at: '24 Nov, 17:45', by: 'agent', who: 'Arun K.', text: 'We refunded ₹899.00 to your card.', visible: true }],
  },
];

export const initialState = () => ({ clock: 5, nextId: 1042, cases: seed() });

const stamp = (s) => clockLabel(s.clock);

function answersFor(d) {
  const tx = txById(d.txId);
  if (d.reason === 'twice') { const o = txById(d.otherTx); return [`Matching payment: ${o.merchant} ${inr(o.amount)}, ${o.date} at ${o.time}`]; }
  if (d.reason === 'amount') return [`Expected ${inr(parseRupees(d.expected))}, charged ${inr(tx.amount)}`];
  if (d.reason === 'notReceived') return [`Contacted the merchant: ${d.contacted === 'yes' ? 'yes' : 'not yet'}`];
  if (d.reason === 'unauthorised') return ['Customer says they did not make this payment', d.viaLookup ? 'Checked the merchant name first' : 'Reported straight from the payment'];
  return [];
}

/*
  One reducer for both roles. Anything not allowed returns the same state object, which the
  interface treats as "refused"; the tests rely on that.
*/
export function reduce(state, a) {
  const at = stamp(state);
  const tick = (cases) => ({ ...state, clock: state.clock + 2, cases });
  const update = (id, fn) => tick(state.cases.map((c) => (c.id === id ? fn(c) : c)));
  const c = a.caseId ? state.cases.find((x) => x.id === a.caseId) : null;

  switch (a.type) {
    case 'submit': {
      const d = a.draft;
      if (Object.keys(draftErrors(d)).length || caseForPayment(state.cases, d.txId)) return state;
      const tx = txById(d.txId);
      const urgent = d.reason === 'unauthorised';
      const next = {
        id: `R-${state.nextId}`, mine: true, customer: 'You (this demo)', txId: d.txId, otherTx: d.reason === 'twice' ? d.otherTx : null, tx,
        reason: d.reason, status: 'submitted', owner: null, priority: urgent ? 'Urgent' : 'Normal', age: 'Just now',
        evidence: urgent ? 'Not needed' : 'Not requested', answers: answersFor(d), reportedAt: at, expected: d.reason === 'amount' ? parseRupees(d.expected) : null,
        log: [{ at, by: 'customer', text: 'Report sent', visible: true }],
      };
      return { ...state, clock: state.clock + 2, nextId: state.nextId + 1, cases: [next, ...state.cases] };
    }
    case 'assign':
      if (!c || FINAL.includes(c.status) || c.owner === a.owner) return state;
      if (a.owner != null && !Object.hasOwn(AGENTS, a.owner)) return state;
      return update(c.id, (x) => ({ ...x, owner: a.owner, log: [...x.log, { at, by: 'agent', who: 'You', text: `Assigned to ${AGENTS[a.owner] ?? 'nobody'}`, visible: false }] }));
    case 'start':
      if (!c || !allowed(c.status, 'start', 'agent') || (c.owner && c.owner !== 'you')) return state;
      return update(c.id, (x) => ({ ...x, status: 'review', owner: 'you', log: [...x.log, { at, by: 'agent', who: 'You', text: 'Review started', visible: true }] }));
    case 'request':
      if (!c || !allowed(c.status, 'request', 'agent') || c.owner !== 'you' || !a.message?.trim()) return state;
      return update(c.id, (x) => ({
        ...x, status: 'info', evidence: 'Requested', requested: a.item,
        log: [...x.log, { at, by: 'agent', who: 'You', text: a.message.trim(), visible: true, kind: 'request' }, ...(a.note?.trim() ? [{ at, by: 'agent', who: 'You', text: a.note.trim(), visible: false }] : [])],
      }));
    case 'remind':
      if (!c || c.status !== 'info' || c.owner !== 'you') return state;
      return update(c.id, (x) => ({ ...x, log: [...x.log, { at, by: 'agent', who: 'You', kind: 'request', text: `Reminder: we still need your ${(x.requested ?? 'receipt').toLowerCase()} to carry on.`, visible: true }] }));
    case 'provide': {
      if (!c || !c.mine || !allowed(c.status, 'provide', 'customer')) return state;
      if (a.file && validateFile(a.file)) return state;
      if (!a.file && !a.explanation?.trim()) return state;
      const text = a.file ? `Added ${a.file.name}` : `No receipt. Explained: "${a.explanation.trim()}"`;
      return update(c.id, (x) => ({ ...x, status: 'review', evidence: a.file ? 'Received' : 'Explained instead', file: a.file?.name, log: [...x.log, { at, by: 'customer', text, visible: true }] }));
    }
    case 'decide': {
      if (!Object.hasOwn(OUTCOMES, a.outcome)) return state;
      const action = OUTCOMES[a.outcome];
      if (!c || !allowed(c.status, action, 'agent') || c.owner !== 'you' || !a.message?.trim()) return state;
      if (a.outcome === 'refund') { const r = refundFor(c); if (!(r > 0 && r <= c.tx.amount)) return state; }
      return update(c.id, (x) => ({
        ...x, status: action === 'resolve' ? 'resolved' : 'closed', outcome: a.outcome,
        log: [...x.log, { at, by: 'agent', who: 'You', text: a.message.trim(), visible: true, kind: 'decision' }, ...(a.note?.trim() ? [{ at, by: 'agent', who: 'You', text: a.note.trim(), visible: false }] : [])],
      }));
    }
    case 'external':
      /* A colleague acts on the same case first (the "conflict" edge case). */
      if (!c || FINAL.includes(c.status)) return state;
      return update(c.id, (x) => ({ ...x, owner: 'priya', log: [...x.log, { at, by: 'agent', who: 'Priya S.', text: 'Took this case over from the queue', visible: false }] }));
    default:
      return state;
  }
}

/* What a refund would be for this case, in paise. */
export function refundFor(c) {
  if (c.reason === 'amount' && c.expected != null) return c.tx.amount - c.expected;
  return c.tx.amount;
}
