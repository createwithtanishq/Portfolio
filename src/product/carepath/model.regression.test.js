/* Regression tests for the CarePath defects found in the December 2026 audit. Each failed before its fix. */
import { describe, expect, it } from 'vitest';
import { initialState, reduce } from './model';

const ref = (s, id) => s.referrals.find((r) => r.id === id);

describe('referral ownership', () => {
  it('a patient cannot book, cancel or ask for a call back on someone else\'s referral', () => {
    const s = initialState();
    expect(reduce(s, { type: 'book', refId: 'CP-198', slot: 'thu-15:30', by: 'patient' })).toBe(s);
    expect(reduce(s, { type: 'cancel', refId: 'CP-195', by: 'patient' })).toBe(s);
    expect(reduce(s, { type: 'callback', refId: 'CP-198', by: 'patient' })).toBe(s);
  });
  it('a coordinator still can, on the patient\'s behalf', () => {
    const s = reduce(initialState(), { type: 'book', refId: 'CP-198', slot: 'thu-15:30', by: 'coordinator' });
    expect(ref(s, 'CP-198').status).toBe('booked');
  });
});

describe('book-by deadline', () => {
  it('refuses a time after the referral\'s book-by date', () => {
    const s0 = initialState();
    const s = { ...s0, referrals: s0.referrals.map((r) => (r.id === 'CP-201' ? { ...r, bookBy: 'Wed 13 Jan' } : r)) };
    expect(reduce(s, { type: 'book', refId: 'CP-201', slot: 'thu-09:00', by: 'patient' })).toBe(s);
    expect(ref(reduce(s, { type: 'book', refId: 'CP-201', slot: 'wed-09:00', by: 'patient' }), 'CP-201').status).toBe('booked');
  });
});

describe('access needs', () => {
  it('refuses needs that are not on the published list, or repeated', () => {
    const s = initialState();
    for (const needs of [['Free parking'], ['Step-free access', 'Step-free access'], 'Step-free access', [null]]) {
      expect(reduce(s, { type: 'book', refId: 'CP-201', slot: 'thu-09:00', by: 'patient', needs })).toBe(s);
    }
  });
  it('stores valid needs with the booking', () => {
    const s = reduce(initialState(), { type: 'book', refId: 'CP-201', slot: 'thu-09:00', by: 'patient', needs: ['An interpreter'] });
    expect(ref(s, 'CP-201').needs).toEqual(['An interpreter']);
  });
});

describe('reservation integrity', () => {
  it('cancelling never releases a time held by another referral', () => {
    const s0 = initialState();
    /* An inconsistent record: CP-195 claims Wed 14:00 but the hold belongs to someone else. */
    const s = { ...s0, bookings: { ...s0.bookings, 'wed-14:00': 'CP-999' } };
    expect(reduce(s, { type: 'cancel', refId: 'CP-195', by: 'coordinator' })).toBe(s);
  });
  it('moving a booking frees only its own old time', () => {
    const s = reduce(initialState(), { type: 'book', refId: 'CP-195', slot: 'thu-09:00', by: 'coordinator' });
    expect(s.bookings['thu-09:00']).toBe('CP-195');
    expect(s.bookings['wed-14:00']).toBeUndefined();
    expect(s.bookings['tue-09:00']).toBe('CP-190');
  });
});
