/* Regression tests for the Relay defects found in the December 2026 audit. Each failed before its fix. */
import { describe, expect, it } from 'vitest';
import { NOW, at, initialState, receiveEvent, reduce, severity } from './model';

const item = (s, id) => s.items.find((x) => x.id === id);
const mine = (s, id = 'RL-4081') => reduce(s, { type: 'assign', id, owner: 'you' });

describe('undo keeps independently received events (compensating change, not a snapshot)', () => {
  it('a carrier scan that arrives between an action and its undo survives the undo', () => {
    let s = mine(initialState(), 'RL-4072');
    s = reduce(s, { type: 'act', id: 'RL-4072', kind: 'update' });
    s = reduce(s, { type: 'late-event', id: 'RL-4072' });
    const events = item(s, 'RL-4072').events.length;
    s = reduce(s, { type: 'undo' });
    expect(item(s, 'RL-4072').events.length).toBe(events);
    expect(item(s, 'RL-4072').status).toBe('assigned');
  });
  it('keeps an attributable record of the undone action', () => {
    let s = reduce(mine(initialState()), { type: 'act', id: 'RL-4081', kind: 'update' });
    s = reduce(s, { type: 'undo' });
    const texts = item(s, 'RL-4081').log.map((l) => l.text);
    expect(texts).toContain('Asked the carrier for an update');
    expect(texts.at(-1)).toBe('Undid: Asked the carrier for an update');
  });
});

describe('event reconciliation', () => {
  const e = { events: [{ id: 'a', at: 600, text: 'Out for delivery' }] };
  it('ignores a duplicate delivery of the same event', () => {
    const once = receiveEvent(e, { id: 'b', at: 650, text: 'Delivered' });
    expect(receiveEvent(once, { id: 'b', at: 650, text: 'Delivered' })).toBe(once);
  });
  it('flags an event as late only when something after it was already received', () => {
    expect(receiveEvent(e, { id: 'b', at: 650, text: 'x' }).events.at(-1).late).toBe(false);
    expect(receiveEvent(e, { id: 'c', at: 500, text: 'y' }).events.at(-1).late).toBe(true);
  });
  it('still accepts a new late event when an older late event is already on record', () => {
    const s = reduce(initialState(), { type: 'receive', id: 'RL-4049', event: { id: 'x1', at: 500, text: 'Sorted at hub' } });
    expect(item(s, 'RL-4049').events.some((x) => x.id === 'x1' && x.late)).toBe(true);
  });
  it('rejects malformed events', () => {
    expect(receiveEvent(e, { id: 'z', at: 'soon', text: 'x' })).toBe(e);
    expect(receiveEvent(e, { at: 700, text: 'no id' })).toBe(e);
  });
});

describe('ownership', () => {
  it('refuses an owner who is not on the team', () => {
    const s = initialState();
    expect(reduce(s, { type: 'assign', id: 'RL-4081', owner: 'mallory' })).toBe(s);
  });
  it('unassigning keeps work in progress instead of resetting it to New', () => {
    let s = mine(initialState());
    s = reduce(s, { type: 'act', id: 'RL-4081', kind: 'escalate', note: 'Customer called twice' });
    s = reduce(s, { type: 'assign', id: 'RL-4081', owner: null });
    expect(item(s, 'RL-4081').status).toBe('escalated');
    expect(item(s, 'RL-4081').owner).toBe(null);
  });
});

describe('time model', () => {
  it('a rescheduled exception is due when its new window ends, so it is no longer overdue', () => {
    let s = mine(initialState(), 'RL-4077');
    s = reduce(s, { type: 'assign', id: 'RL-4077', owner: 'you' });
    s = reduce(s, { type: 'act', id: 'RL-4077', kind: 'reschedule', window: 'Thu 3 Dec, 10:00–12:00' });
    const e = item(s, 'RL-4077');
    expect(e.due).toBe(2 * 1440 + 12 * 60);
    expect(severity(e, NOW).why).not.toMatch(/Overdue/);
  });
  it('labels Thursday times as Thursday', () => {
    expect(at(2 * 1440 + 600)).toBe('Thu 3 Dec, 10:00');
  });
});
