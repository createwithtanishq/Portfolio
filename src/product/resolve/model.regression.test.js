/* Regression tests for the Resolve defects found in the December 2026 audit. Each failed before its fix. */
import { describe, expect, it } from 'vitest';
import { draftErrors, initialState, reduce } from './model';

const byId = (s, id) => s.cases.find((c) => c.id === id);
/* R-1035 is owned by "you" and waits for the customer; move a fresh case into review for decisions. */
const inReview = () => {
  let s = initialState();
  s = reduce(s, { type: 'submit', draft: { txId: 't4', reason: 'notReceived', contacted: 'yes' } });
  const id = s.cases[0].id;
  s = reduce(s, { type: 'start', caseId: id });
  return [s, id];
};

describe('decisions', () => {
  it('refuses an outcome that is not one of the supported decisions', () => {
    const [s, id] = inReview();
    for (const outcome of ['banana', undefined, '', 'partial', 'constructor', '__proto__']) {
      expect(reduce(s, { type: 'decide', caseId: id, outcome, message: 'Done' })).toBe(s);
    }
    expect(byId(s, id).status).toBe('review');
  });
  it('still records the two supported decisions', () => {
    const [s, id] = inReview();
    expect(byId(reduce(s, { type: 'decide', caseId: id, outcome: 'refund', message: 'Refunded' }), id).status).toBe('resolved');
    expect(byId(reduce(s, { type: 'decide', caseId: id, outcome: 'noError', message: 'Correct' }), id).status).toBe('closed');
  });
});

describe('agent assignment', () => {
  it('refuses an agent who is not on the team', () => {
    const s = initialState();
    expect(reduce(s, { type: 'assign', caseId: 'R-1038', owner: 'mallory' })).toBe(s);
    expect(reduce(s, { type: 'assign', caseId: 'R-1038', owner: 'toString' })).toBe(s);
  });
  it('accepts a real agent and records who made the change', () => {
    const s = reduce(initialState(), { type: 'assign', caseId: 'R-1038', owner: 'arun' });
    expect(byId(s, 'R-1038').owner).toBe('arun');
    expect(byId(s, 'R-1038').log.at(-1)).toMatchObject({ who: 'You', visible: false });
  });
});

describe('duplicate-charge reports', () => {
  it('needs the matching payment, not just any other payment', () => {
    expect(draftErrors({ txId: 't1', reason: 'twice', otherTx: 't1' }).otherTx).toBeTruthy();
    expect(draftErrors({ txId: 't1', reason: 'twice', otherTx: 't4' }).otherTx).toBeTruthy();
    expect(draftErrors({ txId: 't1', reason: 'twice', otherTx: 't2' }).otherTx).toBeUndefined();
  });
});
