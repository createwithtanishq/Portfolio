import { describe, expect, it } from 'vitest';
import { caseForPayment, customerTimeline, draftErrors, initialState, reduce, refundFor, validateAmount, validateFile } from './model';

const twice = { txId: 't1', reason: 'twice', otherTx: 't2' };
const submit = (s, draft = twice) => reduce(s, { type: 'submit', draft });
const mine = (s) => s.cases.find((c) => c.mine);

describe('submitting a report', () => {
  it('creates one case with a reference, a receipt time and a customer-visible log', () => {
    const s = submit(initialState());
    const c = mine(s);
    expect(c.id).toBe('R-1042');
    expect(c.status).toBe('submitted');
    expect(c.reportedAt).toMatch(/^Today, 18:/);
    expect(customerTimeline(c)[0].text).toBe('Report sent');
  });

  it('refuses an incomplete draft and says which field is missing', () => {
    expect(draftErrors({ txId: 't1', reason: 'twice' })).toHaveProperty('otherTx');
    const s0 = initialState();
    expect(reduce(s0, { type: 'submit', draft: { txId: 't1', reason: 'twice' } })).toBe(s0);
  });

  it('never opens a second case for the same payment or its duplicate twin', () => {
    const s = submit(initialState());
    expect(caseForPayment(s.cases, 't2').id).toBe('R-1042');
    expect(submit(s, { txId: 't2', reason: 'amount', expected: '100' })).toBe(s);
  });

  it('marks unauthorised use as urgent and asks no questions', () => {
    const c = mine(submit(initialState(), { txId: 't3', reason: 'unauthorised' }));
    expect(c.priority).toBe('Urgent');
    expect(c.evidence).toBe('Not needed');
  });
});

describe('agent permissions and status rules', () => {
  const started = () => reduce(submit(initialState()), { type: 'start', caseId: 'R-1042' });

  it('lets an agent start an unassigned case and takes ownership', () => {
    const c = mine(started());
    expect(c.status).toBe('review');
    expect(c.owner).toBe('you');
  });

  it('blocks actions on a case someone else owns', () => {
    const s = reduce(started(), { type: 'external', caseId: 'R-1042' });
    expect(mine(s).owner).toBe('priya');
    expect(reduce(s, { type: 'request', caseId: 'R-1042', item: 'Receipt', message: 'Please upload it' })).toBe(s);
  });

  it('needs a customer message before asking for information', () => {
    const s = started();
    expect(reduce(s, { type: 'request', caseId: 'R-1042', item: 'Receipt', message: '  ' })).toBe(s);
    const c = mine(reduce(s, { type: 'request', caseId: 'R-1042', item: 'Receipt', message: 'Please upload it', note: 'Check both auth codes' }));
    expect(c.status).toBe('info');
    expect(customerTimeline(c).map((l) => l.text)).not.toContain('Check both auth codes');
  });

  it('accepts only supported files and moves the case back to review', () => {
    const s = reduce(started(), { type: 'request', caseId: 'R-1042', item: 'Receipt', message: 'Please upload it' });
    expect(validateFile({ name: 'IMG_2231.heic', kb: 3100 })).toMatch(/isn't supported/);
    expect(validateFile({ name: 'scan.png', kb: 8600 })).toMatch(/over 5 MB/);
    expect(reduce(s, { type: 'provide', caseId: 'R-1042', file: { name: 'IMG_2231.heic', kb: 3100 } })).toBe(s);
    const c = mine(reduce(s, { type: 'provide', caseId: 'R-1042', file: { name: 'receipt-metro.pdf', kb: 212 } }));
    expect(c.status).toBe('review');
    expect(c.evidence).toBe('Received');
  });

  it('closes a case for good after a decision', () => {
    const s = reduce(started(), { type: 'decide', caseId: 'R-1042', outcome: 'refund', message: 'Refunded the extra charge' });
    expect(mine(s).status).toBe('resolved');
    expect(reduce(s, { type: 'request', caseId: 'R-1042', item: 'Receipt', message: 'More please' })).toBe(s);
    expect(reduce(s, { type: 'assign', caseId: 'R-1042', owner: 'arun' })).toBe(s);
  });
});

describe('money and inputs', () => {
  it('validates the expected amount against the charge', () => {
    expect(validateAmount('', 250000)).toMatch(/Enter the amount/);
    expect(validateAmount('abc', 250000)).toMatch(/in rupees/);
    expect(validateAmount('2,600', 250000)).toMatch(/less than/);
    expect(validateAmount('₹2,000', 250000)).toBeNull();
  });

  it('refunds only the difference for a wrong amount', () => {
    const s = submit(initialState(), { txId: 't4', reason: 'amount', expected: '2,000' });
    expect(refundFor(mine(s))).toBe(50000);
  });
});
