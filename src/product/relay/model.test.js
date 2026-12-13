import { describe, expect, it } from 'vitest';
import { NOW, counts, customerView, initialState, reduce, severity, timeline } from './model';

const item = (s, id) => s.items.find((x) => x.id === id);
const mine = (s) => reduce(s, { type: 'assign', id: 'RL-4081', owner: 'you' });

describe('severity and counts', () => {
  it('explains every severity with its rule', () => {
    const s = initialState();
    expect(severity(item(s, 'RL-4077'))).toEqual({ level: 'High', why: 'Overdue by 30m' });
    expect(severity(item(s, 'RL-4081')).level).toBe('High');
    expect(severity(item(s, 'RL-4072')).level).toBe('Medium');
    expect(severity(item(s, 'RL-4060'))).toEqual({ level: 'Medium', why: 'Damaged parcels are at least medium' });
    expect(severity(item(s, 'RL-4052')).level).toBe('Low');
  });
  it('derives summary counts from the same records as the queue', () => {
    expect(counts(initialState().items, NOW)).toEqual({ open: 8, overdue: 1, unassigned: 5 });
  });
});

describe('ownership and actions', () => {
  it('assigning a new exception moves it to Assigned', () => {
    expect(item(mine(initialState()), 'RL-4081').status).toBe('assigned');
  });
  it('only the owner can record an action', () => {
    const s = initialState();
    expect(reduce(s, { type: 'act', id: 'RL-4081', kind: 'update' })).toBe(s);
    expect(reduce(s, { type: 'act', id: 'RL-4065', kind: 'update' })).toBe(s);
  });
  it('needs a window to reschedule, a note to escalate and a reason to close', () => {
    const s = mine(initialState());
    expect(reduce(s, { type: 'act', id: 'RL-4081', kind: 'reschedule' })).toBe(s);
    expect(reduce(s, { type: 'act', id: 'RL-4081', kind: 'escalate', note: ' ' })).toBe(s);
    expect(reduce(s, { type: 'act', id: 'RL-4081', kind: 'close' })).toBe(s);
    const r = reduce(s, { type: 'act', id: 'RL-4081', kind: 'reschedule', window: 'Wed 2 Dec, 10:00–12:00' });
    expect(item(r, 'RL-4081').status).toBe('rescheduled');
    expect(customerView(item(r, 'RL-4081'))).toBe('New delivery window: Wed 2 Dec, 10:00–12:00');
  });
  it('undoes the last action by restoring what it changed and recording the undo', () => {
    const s = mine(initialState());
    const r = reduce(s, { type: 'act', id: 'RL-4081', kind: 'close', reason: 'Delivered' });
    expect(item(r, 'RL-4081').status).toBe('resolved');
    const u = item(reduce(r, { type: 'undo' }), 'RL-4081');
    const before = item(s, 'RL-4081');
    expect({ status: u.status, owner: u.owner, due: u.due }).toEqual({ status: before.status, owner: before.owner, due: before.due });
    expect(u.log.at(-1).text).toBe('Undid: Closed: Delivered');
  });
  it('resolved exceptions are read-only', () => {
    const r = reduce(mine(initialState()), { type: 'act', id: 'RL-4081', kind: 'close', reason: 'Delivered' });
    expect(reduce(r, { type: 'assign', id: 'RL-4081', owner: 'meera' })).toBe(r);
  });
});

describe('events', () => {
  it('orders late events by when they happened and keeps them flagged', () => {
    const t = timeline(item(initialState(), 'RL-4049'));
    expect(t.map((e) => e.text)).toEqual(['Out for delivery', 'Delivered']);
    expect(t[0].late).toBe(true);
  });
  it('never shows internal reasons to the customer', () => {
    expect(customerView(item(initialState(), 'RL-4065'))).not.toMatch(/breakdown/i);
  });
});
