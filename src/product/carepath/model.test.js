import { describe, expect, it } from 'vitest';
import { freeSlots, initialState, nearestFree, reduce } from './model';

const me = (s) => s.referrals.find((r) => r.id === 'CP-201');
const book = (s, slot, by = 'patient', refId = 'CP-201') => reduce(s, { type: 'book', refId, slot, by });

describe('booking', () => {
  it('books a free time and holds it for that referral', () => {
    const s = book(initialState(), 'tue-10:30');
    expect(me(s).status).toBe('booked');
    expect(s.bookings['tue-10:30']).toBe('CP-201');
  });
  it('never double-books a time', () => {
    const s = book(initialState(), 'tue-09:00');
    expect(me(s).status).toBe('ready');
    const s1 = book(initialState(), 'tue-10:30');
    expect(book(s1, 'tue-10:30', 'coordinator', 'CP-198')).toBe(s1);
  });
  it('refuses a time that does not exist', () => {
    const s0 = initialState();
    expect(book(s0, 'fri-09:00')).toBe(s0);
  });
  it('lets a coordinator book on a patient\'s behalf', () => {
    expect(me(book(initialState(), 'thu-15:30', 'coordinator')).status).toBe('booked');
  });
});

describe('changes', () => {
  it('keeps the old time until the new one is confirmed, then frees it', () => {
    const s1 = book(initialState(), 'tue-10:30');
    const s2 = book(s1, 'wed-09:00');
    expect(me(s2).slot).toBe('wed-09:00');
    expect(s2.bookings['tue-10:30']).toBeUndefined();
    expect(s2.log.at(-1).text).toMatch(/moved from/);
  });
  it('frees the time on cancellation and allows booking again', () => {
    const s1 = reduce(book(initialState(), 'tue-10:30'), { type: 'cancel', refId: 'CP-201', by: 'patient' });
    expect(me(s1).status).toBe('cancelled');
    expect(freeSlots(s1)).toContain('tue-10:30');
    expect(me(book(s1, 'tue-14:00')).status).toBe('booked');
  });
  it('only patients can ask for a call back, and not once booked', () => {
    const s0 = initialState();
    expect(me(reduce(s0, { type: 'callback', refId: 'CP-201', by: 'patient' })).status).toBe('callback');
    const s1 = book(s0, 'tue-10:30');
    expect(reduce(s1, { type: 'callback', refId: 'CP-201', by: 'patient' })).toBe(s1);
  });
  it('suggests the nearest free times after a clash', () => {
    const s = book(initialState(), 'tue-10:30', 'coordinator', 'CP-198');
    expect(nearestFree(s, 'tue-10:30')).toEqual(['tue-14:00', 'tue-15:30', 'wed-09:00']);
  });
});
