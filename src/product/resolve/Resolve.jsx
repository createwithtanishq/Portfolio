import React, { useEffect, useReducer, useRef, useState } from 'react';
import { ChevronLeft, CircleCheck, Clock, FileText, Info, Lock, Search, ShieldAlert, TriangleAlert } from 'lucide-react';
import Stage, { Scenario } from '../Stage';
import {
  AGENTS, CARD, FINAL, REASONS, STATUS, TRANSACTIONS, caseForPayment, customerTimeline, draftErrors, inr, initialState,
  reduce, refundFor, txById, validateFile,
} from './model';
import './resolve.css';

/*
  Resolve: a customer reports a card payment problem on their phone; an agent reviews it on a desk.
  Both share one case model (./model.js), so every action on one side shows up on the other.
*/

const NOTE = 'Concept for a fictional bank. People, cards and money are made up, and nothing is sent or stored.';
const DEMO_FILES = [
  { name: 'receipt-metro.pdf', kb: 212, size: '212 KB' },
  { name: 'IMG_2231.heic', kb: 3100, size: '3.1 MB' },
  { name: 'statement-scan.png', kb: 8600, size: '8.4 MB' },
];

const Badge = ({ tone = 'neutral', children }) => <span className="rs-badge" data-tone={tone}>{children}</span>;
function Notice({ tone = 'info', title, children }) {
  const Icon = tone === 'warn' ? TriangleAlert : Info;
  return (
    <div className="rs-notice" data-tone={tone}>
      <Icon size={18} aria-hidden="true" />
      <div><p className="rs-notice-title">{title}</p>{children ? <p>{children}</p> : null}</div>
    </div>
  );
}
const Progress = ({ step, of }) => (
  <div className="rs-progress">
    <p>Step {step} of {of}</p>
    <div className="rs-progress-track" aria-hidden="true"><span style={{ width: `${(step / of) * 100}%` }} /></div>
  </div>
);

export default function Resolve({ full = false }) {
  const [run, setRun] = useState(0);
  return <Run key={run} full={full} onRestart={() => setRun((r) => r + 1)} />;
}

function Run({ full, onRestart }) {
  const [state, dispatch] = useReducer(reduce, undefined, initialState);
  const [view, setView] = useState('customer');
  const [scn, setScn] = useState({ down: false, expire: false, conflict: false });
  const toggle = (k) => (v) => setScn((s) => ({ ...s, [k]: v }));
  const newForAgent = state.cases.some((c) => c.mine && c.status === 'submitted');
  const waitingOnCustomer = state.cases.some((c) => c.mine && c.status === 'info');
  const shared = { state, dispatch, scn, setScn };
  return (
    <Stage
      name="Resolve"
      note={NOTE}
      full={full}
      view={view}
      setView={setView}
      onRestart={onRestart}
      scenarios={(
        <>
          <Scenario checked={scn.down} onChange={toggle('down')} hint="The next report fails to send, then works when retried.">Service unavailable</Scenario>
          <Scenario checked={scn.expire} onChange={toggle('expire')} hint="Sending signs the customer out. The draft survives.">Session expires</Scenario>
          <Scenario checked={scn.conflict} onChange={toggle('conflict')} hint="A colleague takes the case just before you act.">Another agent acts first</Scenario>
        </>
      )}
      panes={[
        { id: 'customer', label: 'Customer app', alert: waitingOnCustomer ? 'Action' : null, node: <CustomerApp {...shared} /> },
        { id: 'agent', label: 'Agent desk', alert: newForAgent ? 'New' : null, node: <AgentDesk {...shared} /> },
      ]}
    />
  );
}

/* ---------------- customer app ---------------- */

const blankDraft = (txId = null) => ({ txId, reason: null, otherTx: null, expected: '', contacted: null, viaLookup: false });
const pick = (obj, keys) => Object.fromEntries(Object.entries(obj).filter(([k]) => keys.includes(k)));

function CustomerApp({ state, dispatch, scn, setScn }) {
  const [stack, setStack] = useState([{ name: 'home' }]);
  const [draft, setDraft] = useState(blankDraft);
  const [errors, setErrors] = useState(null);
  const [toast, setToast] = useState('');
  const [cancelAsk, setCancelAsk] = useState(false);
  const [fileErr, setFileErr] = useState('');
  const [explaining, setExplaining] = useState(false);
  const [explanation, setExplanation] = useState('');
  const headRef = useRef(null);
  const sumRef = useRef(null);
  const moved = useRef(false);
  const screen = stack[stack.length - 1];

  useEffect(() => {
    if (!moved.current) { moved.current = true; return; }
    headRef.current?.focus();
  }, [stack]);
  useEffect(() => { if (errors) sumRef.current?.focus(); }, [errors]);
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const clean = () => { setErrors(null); setCancelAsk(false); setFileErr(''); };
  const go = (name, extra = {}) => { clean(); setStack((s) => [...s, { name, ...extra }]); };
  const back = () => { clean(); setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)); };
  const jump = (name) => { clean(); setStack((s) => { const i = s.map((x) => x.name).lastIndexOf(name); return i >= 0 ? s.slice(0, i + 1) : [...s, { name }]; }); };
  const home = (msg) => { clean(); setStack([{ name: 'home' }]); if (msg) setToast(msg); };
  const patch = (p) => setDraft((d) => ({ ...d, ...p }));
  const tx = txById(draft.txId);
  const mine = state.cases.filter((c) => c.mine);

  const startReport = (id) => { if (draft.txId !== id) setDraft(blankDraft(id)); go('reason'); };
  const urgent = (id, viaLookup = false) => {
    setDraft((d) => ({ ...(d.txId === id ? d : blankDraft(id)), reason: 'unauthorised', viaLookup }));
    go('urgent');
  };
  const send = () => {
    const e = draftErrors(draft);
    if (Object.keys(e).length) { setErrors(e); return; }
    if (scn.down) { setScn((s) => ({ ...s, down: false })); setErrors({ _form: "We couldn't send your report just now. Nothing was lost. Try again in a moment." }); return; }
    if (scn.expire) { setScn((s) => ({ ...s, expire: false })); go('expired'); return; }
    const id = `R-${state.nextId}`;
    dispatch({ type: 'submit', draft });
    setDraft(blankDraft());
    clean();
    setStack([{ name: 'home' }, { name: 'sent', caseId: id }]);
  };
  const upload = (c, f) => {
    const m = validateFile(f);
    if (m) { setFileErr(m); return; }
    setFileErr('');
    dispatch({ type: 'provide', caseId: c.id, file: f });
    setToast(`${f.name} added. We'll take it from here.`);
  };
  const explain = (c) => {
    if (explanation.trim().length < 10) { setFileErr('Tell us a little more, at least a short sentence.'); return; }
    dispatch({ type: 'provide', caseId: c.id, explanation });
    setExplaining(false); setExplanation(''); setFileErr('');
    setToast('Thanks. Your explanation was added to the report.');
  };

  const bar = (title, onBack) => (
    <div className="rs-bar">
      {onBack ? <button type="button" className="rs-icon-btn" onClick={onBack} aria-label="Back"><ChevronLeft size={22} aria-hidden="true" /></button> : <span className="rs-bar-gap" />}
      <h2 ref={headRef} tabIndex={-1} className="rs-bar-title">{title}</h2>
    </div>
  );
  const fieldErr = (k) => (errors?.[k] ? <p id={`rs-e-${k}`} className="rs-err"><span className="sr-only">Error: </span>{errors[k]}</p> : null);

  let s;
  switch (screen.name) {
    case 'home': {
      const days = [...new Set(TRANSACTIONS.map((t) => t.date))];
      s = {
        brand: true,
        header: (
          <div className="rs-hero">
            <p className="rs-hero-kicker">{CARD.name} ···· {CARD.last4}</p>
            <h2 ref={headRef} tabIndex={-1} className="rs-hero-title">Payments</h2>
          </div>
        ),
        body: (
          <>
            {mine.length > 0 && (
              <section className="rs-card rs-reports" aria-labelledby="rs-mine">
                <h3 id="rs-mine" className="rs-h3">Your reports</h3>
                <ul className="rs-list">
                  {mine.map((c) => (
                    <li key={c.id}>
                      <button type="button" className="rs-row" onClick={() => go('case', { caseId: c.id })}>
                        <span className="rs-row-main"><span className="rs-row-title">{c.tx.merchant} · {inr(c.tx.amount)}</span><span className="rs-row-sub">{c.id} · sent {c.reportedAt.replace('Today, ', 'today at ')}</span></span>
                        <Badge tone={STATUS[c.status].tone}>{STATUS[c.status].customer}</Badge>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {days.map((d) => (
              <section key={d} aria-label={d}>
                <h3 className="rs-day">{d}</h3>
                <ul className="rs-list rs-card rs-flush">
                  {TRANSACTIONS.filter((t) => t.date === d).map((t) => {
                    const c = caseForPayment(state.cases, t.id);
                    return (
                      <li key={t.id}>
                        <button type="button" className="rs-row" onClick={() => go('tx', { txId: t.id })}>
                          <span className="rs-avatar" aria-hidden="true">{t.merchant[0]}</span>
                          <span className="rs-row-main"><span className="rs-row-title">{t.merchant}</span><span className="rs-row-sub">{t.category} · {t.time}{c ? ' · Reported' : ''}</span></span>
                          <span className="rs-amt">−{inr(t.amount)}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
            <button type="button" className="rs-link" onClick={() => go('missing')}>Can't see the payment you're looking for?</button>
          </>
        ),
      };
      break;
    }
    case 'tx': {
      const t = txById(screen.txId);
      const c = caseForPayment(state.cases, t.id);
      s = {
        header: bar('Payment details', back),
        body: (
          <>
            <div className="rs-card rs-tx-head">
              <span className="rs-avatar rs-avatar-lg" aria-hidden="true">{t.merchant[0]}</span>
              <p className="rs-tx-merchant">{t.merchant}</p>
              <p className="rs-amount">−{inr(t.amount)}</p>
              <p className="rs-muted">{t.date} at {t.time} · {t.place}</p>
            </div>
            <dl className="rs-kv rs-card">
              <div><dt>Status</dt><dd>Completed</dd></div>
              <div><dt>Card</dt><dd>{CARD.name} ···· {CARD.last4}</dd></div>
              <div><dt>Name on your statement</dt><dd>{t.descriptor}</dd></div>
              <div><dt>Category</dt><dd>{t.category}</dd></div>
            </dl>
            {c ? (
              <Notice title="You've already reported this">
                {`Report ${c.id} was sent ${c.reportedAt.replace('Today, ', 'today at ')} and is ${STATUS[c.status].customer.toLowerCase()}.${t.pair ? ' One report covers both charges.' : ''}`}
              </Notice>
            ) : t.pair ? (
              <Notice title="This looks like a double charge">{`There are two ${t.merchant} payments of ${inr(t.amount)} at ${t.time}.`}</Notice>
            ) : null}
          </>
        ),
        foot: c ? (
          <button type="button" className="rs-btn" onClick={() => go('case', { caseId: c.id })}>View report {c.id}</button>
        ) : (
          <>
            <button type="button" className="rs-btn" onClick={() => startReport(t.id)}>Report a problem</button>
            <button type="button" className="rs-btn rs-btn-danger" onClick={() => urgent(t.id)}><ShieldAlert size={18} aria-hidden="true" />I didn't make this payment</button>
          </>
        ),
      };
      break;
    }
    case 'reason': {
      const keys = ['twice', 'amount', 'notReceived', 'unknown'].filter((k) => k !== 'twice' || tx.pair);
      s = {
        header: bar('Report a problem', back),
        body: (
          <>
            <Progress step={1} of={3} />
            <fieldset id="rs-f-reason" tabIndex={-1} className="rs-fieldset" aria-describedby={errors?.reason ? 'rs-e-reason' : undefined}>
              <legend className="rs-legend">What's wrong with this payment?</legend>
              <p className="rs-muted">{tx.merchant} · {inr(tx.amount)} · {tx.date}</p>
              {fieldErr('reason')}
              {keys.map((k) => (
                <label key={k} className="rs-option" data-invalid={!!errors?.reason}>
                  <input type="radio" name="rs-reason" checked={draft.reason === k} onChange={() => patch({ reason: k })} />
                  <span><span className="rs-option-title">{REASONS[k].label}</span><span className="rs-option-hint">{REASONS[k].hint}</span></span>
                </label>
              ))}
            </fieldset>
            <p className="rs-muted">Someone else used your card? <button type="button" className="rs-link rs-link-inline" onClick={() => urgent(tx.id)}>Get urgent help</button></p>
          </>
        ),
        foot: (
          <button
            type="button"
            className="rs-btn"
            onClick={() => {
              if (!draft.reason || draft.reason === 'unauthorised') { setErrors({ reason: 'Choose what is wrong with this payment' }); return; }
              if (draft.reason === 'unknown') go('lookup'); else go('questions');
            }}
          >
            Continue
          </button>
        ),
      };
      break;
    }
    case 'lookup':
      s = {
        header: bar('Check the merchant', back),
        body: (
          <>
            <p className="rs-lead">Shops and subscriptions often bill under a different name.</p>
            <div className="rs-card rs-stack">
              <p className="rs-label">Name on your statement</p>
              <p className="rs-mono">{tx.descriptor}</p>
              <p className="rs-label">What we know about it</p>
              <p>{tx.knownAs ?? `${tx.merchant}, ${tx.place.toLowerCase()}, on ${tx.date} at ${tx.time}.`}</p>
            </div>
            <Notice title="Still not sure?">Ask anyone who shares this card, and look for a receipt or subscription email from that time.</Notice>
          </>
        ),
        foot: (
          <>
            <button type="button" className="rs-btn rs-btn-secondary" onClick={() => home('Good. Nothing to report.')}>I recognise it now</button>
            <button type="button" className="rs-btn rs-btn-danger" onClick={() => urgent(tx.id, true)}>I didn't make this payment</button>
          </>
        ),
      };
      break;
    case 'urgent':
      s = {
        header: bar('Protect your card first', back),
        body: (
          <>
            <div className="rs-urgent">
              <ShieldAlert size={28} aria-hidden="true" />
              <p className="rs-lead">If someone else used your card, act now. The sooner you tell your bank, the less you stand to lose.</p>
            </div>
            <ol className="rs-steps">
              <li><strong>Freeze your card</strong> in the Cards tab. You can unfreeze it later.</li>
              <li><strong>Call us any time</strong> on 1800 000 0000, 24 hours a day. This number is fictional.</li>
              <li><strong>Send this report</strong> so there's a written record of when you told us.</li>
            </ol>
            <Notice tone="warn" title="This is a prototype">It can't freeze a real card or place a call.</Notice>
          </>
        ),
        foot: <button type="button" className="rs-btn" onClick={() => go('review')}>Continue to the report</button>,
      };
      break;
    case 'questions': {
      let q = null;
      if (draft.reason === 'twice') {
        const o = txById(tx.pair);
        q = (
          <fieldset id="rs-f-otherTx" tabIndex={-1} className="rs-fieldset" aria-describedby={errors?.otherTx ? 'rs-e-otherTx' : undefined}>
            <legend className="rs-legend">Which payment matches this one?</legend>
            <p className="rs-muted">We found another payment with the same shop, amount and time. One report covers both.</p>
            {fieldErr('otherTx')}
            <label className="rs-option" data-invalid={!!errors?.otherTx}>
              <input type="checkbox" checked={draft.otherTx === o.id} onChange={(e) => patch({ otherTx: e.target.checked ? o.id : null })} />
              <span><span className="rs-option-title">{o.merchant} · {inr(o.amount)}</span><span className="rs-option-hint">{o.date} at {o.time} · {o.place}</span></span>
            </label>
          </fieldset>
        );
      } else if (draft.reason === 'amount') {
        q = (
          <div className="rs-fieldset">
            <label htmlFor="rs-f-expected" className="rs-legend">How much should it have been?</label>
            <p id="rs-h-expected" className="rs-muted">You were charged {inr(tx.amount)}. Enter the amount you agreed to pay.</p>
            {fieldErr('expected')}
            <div className="rs-money">
              <span aria-hidden="true">₹</span>
              <input id="rs-f-expected" className="rs-input" inputMode="decimal" autoComplete="off" value={draft.expected} onChange={(e) => patch({ expected: e.target.value })} aria-invalid={!!errors?.expected} aria-describedby={`rs-h-expected${errors?.expected ? ' rs-e-expected' : ''}`} />
            </div>
          </div>
        );
      } else if (draft.reason === 'notReceived') {
        q = (
          <fieldset id="rs-f-contacted" tabIndex={-1} className="rs-fieldset" aria-describedby={errors?.contacted ? 'rs-e-contacted' : undefined}>
            <legend className="rs-legend">Have you contacted {tx.merchant}?</legend>
            {fieldErr('contacted')}
            {[['yes', 'Yes'], ['no', 'Not yet']].map(([v, l]) => (
              <label key={v} className="rs-option" data-invalid={!!errors?.contacted}>
                <input type="radio" name="rs-contacted" checked={draft.contacted === v} onChange={() => patch({ contacted: v })} />
                <span className="rs-option-title">{l}</span>
              </label>
            ))}
            {draft.contacted === 'no' && <Notice title="Worth a try first">Shops can often fix this faster than a dispute. You can still send this report now.</Notice>}
          </fieldset>
        );
      }
      s = {
        header: bar('Report a problem', back),
        body: (<><Progress step={2} of={3} />{q}</>),
        foot: (
          <button
            type="button"
            className="rs-btn"
            onClick={() => {
              const e = pick(draftErrors(draft), ['otherTx', 'expected', 'contacted']);
              if (Object.keys(e).length) setErrors(e); else go('review');
            }}
          >
            Continue
          </button>
        ),
      };
      break;
    }
    case 'review': {
      const isU = draft.reason === 'unauthorised';
      const detail = draft.reason === 'twice' ? 'Matches the other payment at the same time'
        : draft.reason === 'amount' ? `Should have been ₹${draft.expected.replace(/^₹/, '')}`
          : draft.reason === 'notReceived' ? (draft.contacted === 'yes' ? 'Already contacted the shop' : 'Not contacted the shop yet') : '';
      s = {
        header: bar('Check your report', back),
        body: (
          <>
            {!isU && <Progress step={3} of={3} />}
            <dl className="rs-kv rs-card">
              <div><dt>Payment</dt><dd>{tx.merchant} · {inr(tx.amount)}<br /><span className="rs-muted">{tx.date} at {tx.time}</span></dd></div>
              <div><dt>Problem</dt><dd>{REASONS[draft.reason].label}</dd>{!isU && <button type="button" className="rs-change" onClick={() => jump('reason')}>Change<span className="sr-only"> the problem</span></button>}</div>
              {!isU && <div><dt>Details</dt><dd>{detail}</dd><button type="button" className="rs-change" onClick={() => jump('questions')}>Change<span className="sr-only"> the details</span></button></div>}
            </dl>
            <Notice title="What happens next">We'll review your report and may ask for a receipt. Sending it isn't a decision, and no money moves yet.</Notice>
            {cancelAsk ? (
              <div className="rs-card rs-confirm" role="group" aria-labelledby="rs-cx">
                <p id="rs-cx" className="rs-notice-title">Discard this report?</p>
                <p className="rs-muted">Your answers will be deleted from this phone.</p>
                <div className="rs-confirm-actions">
                  <button type="button" className="rs-btn rs-btn-danger" onClick={() => { setDraft(blankDraft()); home('Report discarded.'); }}>Discard</button>
                  <button type="button" className="rs-btn rs-btn-secondary" onClick={() => setCancelAsk(false)}>Keep editing</button>
                </div>
              </div>
            ) : (
              <button type="button" className="rs-link" onClick={() => setCancelAsk(true)}>Cancel this report</button>
            )}
          </>
        ),
        foot: <button type="button" className="rs-btn" onClick={send}>Send report</button>,
      };
      break;
    }
    case 'expired':
      s = {
        header: bar('Signed out', null),
        body: (
          <div className="rs-done">
            <Lock size={40} aria-hidden="true" />
            <p className="rs-done-title">You were signed out</p>
            <p className="rs-muted">For your security we sign you out after a few minutes without activity. Your report was kept on this phone and hasn't been sent.</p>
          </div>
        ),
        foot: <button type="button" className="rs-btn" onClick={back}>Sign in and carry on</button>,
      };
      break;
    case 'sent': {
      const c = state.cases.find((x) => x.id === screen.caseId);
      s = {
        header: bar('Report sent', () => home()),
        body: (
          <>
            <div className="rs-done">
              <CircleCheck size={48} aria-hidden="true" />
              <p className="rs-done-title">We've got your report</p>
              <p className="rs-ref">Reference {c.id}</p>
              <p className="rs-muted">Sent {c.reportedAt.replace('Today, ', 'today at ')}. Keep this as your record of when you told us.</p>
            </div>
            <Notice title="This isn't a decision yet">No money has moved. We'll post updates here and tell you if we need anything.</Notice>
            {c.priority === 'Urgent' && <Notice tone="warn" title="Still worried about your card?">Call 1800 000 0000 (fictional), 24 hours a day.</Notice>}
          </>
        ),
        foot: (
          <>
            <button type="button" className="rs-btn" onClick={() => { clean(); setStack([{ name: 'home' }, { name: 'case', caseId: c.id }]); }}>Track this report</button>
            <button type="button" className="rs-btn rs-btn-secondary" onClick={() => home()}>Back to payments</button>
          </>
        ),
      };
      break;
    }
    case 'case': {
      const c = state.cases.find((x) => x.id === screen.caseId);
      const st = STATUS[c.status];
      const ask = [...c.log].reverse().find((l) => l.kind === 'request');
      const decision = [...c.log].reverse().find((l) => l.kind === 'decision');
      const steps = [['Received', true], ['Under review', c.status !== 'submitted'], ['Decision', FINAL.includes(c.status)]];
      const item = (c.requested ?? 'receipt').toLowerCase();
      s = {
        header: bar(`Report ${c.id}`, back),
        body: (
          <>
            <div className="rs-card rs-stack">
              <p className="rs-muted">{c.tx.merchant} · {inr(c.tx.amount)} · {c.tx.date}</p>
              <div aria-live="polite"><Badge tone={st.tone}>{st.customer}</Badge></div>
              <ol className="rs-track" aria-label="Progress">
                {steps.map(([l, done]) => <li key={l} data-done={done}>{l}<span className="sr-only">{done ? ', done' : ', not yet'}</span></li>)}
              </ol>
            </div>
            {c.status === 'info' && (
              <section className="rs-card rs-next rs-stack" aria-labelledby="rs-next">
                <h3 id="rs-next" className="rs-h3">Your next step: add a {item}</h3>
                {ask && <p>{ask.text}</p>}
                <p className="rs-muted">PDF, JPG or PNG, up to 5 MB.</p>
                {fileErr && <p className="rs-err" role="alert"><span className="sr-only">Error: </span>{fileErr}</p>}
                {explaining ? (
                  <div className="rs-stack">
                    <label htmlFor="rs-explain" className="rs-label">Why don't you have a {item}?</label>
                    <textarea id="rs-explain" className="rs-input" value={explanation} onChange={(e) => setExplanation(e.target.value)} />
                    <button type="button" className="rs-btn" onClick={() => explain(c)}>Send explanation</button>
                    <button type="button" className="rs-link" onClick={() => { setExplaining(false); setFileErr(''); }}>Upload a file instead</button>
                  </div>
                ) : (
                  <>
                    <p className="rs-label" id="rs-files">Choose a file (simulated)</p>
                    <div className="rs-files" role="group" aria-labelledby="rs-files">
                      {DEMO_FILES.map((f) => (
                        <button key={f.name} type="button" className="rs-file" onClick={() => upload(c, f)}>
                          <FileText size={20} aria-hidden="true" /><span>{f.name}<small>{f.size}</small></span>
                        </button>
                      ))}
                    </div>
                    <button type="button" className="rs-link" onClick={() => { setExplaining(true); setFileErr(''); }}>I don't have a {item}</button>
                  </>
                )}
              </section>
            )}
            {FINAL.includes(c.status) && decision && (
              <section className="rs-card rs-stack" aria-labelledby="rs-dec">
                <h3 id="rs-dec" className="rs-h3">Our decision</h3>
                <p>{decision.text}</p>
                <Badge>Illustrative outcome</Badge>
                <p className="rs-muted">Not happy with this? Tell us through Talk to us. If our final reply doesn't settle it, you can complain to the RBI Ombudsman at cms.rbi.org.in.</p>
              </section>
            )}
            <section aria-labelledby="rs-upd">
              <h3 id="rs-upd" className="rs-h3">Updates</h3>
              <ol className="rs-timeline">
                {customerTimeline(c).map((l, i) => (
                  <li key={i}><span className="rs-tl-meta">{l.by === 'customer' ? 'You' : 'Resolve team'} · {l.at}</span><span>{l.text}</span></li>
                ))}
              </ol>
            </section>
            <button type="button" className="rs-link" onClick={() => go('support', { caseId: c.id })}>Talk to us about this report</button>
          </>
        ),
      };
      break;
    }
    case 'support':
      s = {
        header: bar('Talk to us', back),
        body: (
          <>
            <p className="rs-lead">We're here 24 hours a day.</p>
            <dl className="rs-kv rs-card">
              <div><dt>Call</dt><dd>1800 000 0000 (fictional)</dd></div>
              <div><dt>Chat</dt><dd>In the Help tab, 8am to 10pm</dd></div>
              {screen.caseId && <div><dt>Have this ready</dt><dd>Report {screen.caseId}</dd></div>}
            </dl>
            <Notice tone="warn" title="This is a prototype">Nothing here places a call or opens a chat.</Notice>
          </>
        ),
      };
      break;
    case 'missing':
      s = {
        header: bar("Can't see a payment?", back),
        body: (
          <>
            <p className="rs-lead">New payments can take a little while to appear.</p>
            <ul className="rs-bullets">
              <li>Some payments show as pending first and appear here once they complete.</li>
              <li>Check you're looking at the right card.</li>
              <li>Still missing? Talk to us with the date and amount and we'll find it.</li>
            </ul>
          </>
        ),
        foot: <button type="button" className="rs-btn" onClick={() => go('support')}>Talk to us</button>,
      };
      break;
    default:
      s = { header: bar('Payments', null), body: null };
  }

  return (
    <div className="pd-phone" role="region" aria-label="Customer app on a phone">
      <div className="pd-phone-screen rs rs-app" data-brand={!!s.brand}>
        <div className="pd-statusbar rs-status" aria-hidden="true"><span>9:41</span><span>5G</span></div>
        {s.header}
        <div className="rs-body">
          {errors && (
            <div className="rs-summary" role="alert" tabIndex={-1} ref={sumRef}>
              <p className="rs-notice-title">There's a problem</p>
              <ul>
                {Object.entries(errors).map(([k, m]) => (
                  <li key={k}>{k === '_form' ? m : <button type="button" onClick={() => document.getElementById(`rs-f-${k}`)?.focus()}>{m}</button>}</li>
                ))}
              </ul>
            </div>
          )}
          {s.body}
        </div>
        {s.foot ? <div className="rs-foot">{s.foot}</div> : null}
        <div className="rs-toast" role="status" aria-live="polite">{toast}</div>
      </div>
    </div>
  );
}

/* ---------------- agent desk ---------------- */

const FILTERS = [['all', 'All'], ['action', 'Needs action'], ['waiting', 'Awaiting customer'], ['done', 'Closed']];
const inFilter = (c, f) => f === 'all' || (f === 'action' && ['submitted', 'review'].includes(c.status)) || (f === 'waiting' && c.status === 'info') || (f === 'done' && FINAL.includes(c.status));
const EVIDENCE_TONE = { Received: 'ok', Requested: 'warn', 'Explained instead': 'info' };

function AgentDesk({ state, dispatch, scn, setScn }) {
  const [filter, setFilter] = useState('all');
  const [q, setQ] = useState('');
  const [selId, setSelId] = useState('R-1038');
  const term = q.trim().toLowerCase();
  const list = state.cases.filter((c) => inFilter(c, filter) && (!term || `${c.id} ${c.tx.merchant} ${c.customer}`.toLowerCase().includes(term)));
  const sel = state.cases.find((c) => c.id === selId);
  return (
    <div className="pd-desk rs rs-desk" role="region" aria-label="Agent desk on a desktop">
      <div className="rs-desk-top">
        <p className="rs-desk-brand">Resolve <span>Case desk</span></p>
        <p className="rs-desk-user">Signed in as You, agent · fictional team</p>
      </div>
      <div className="rs-desk-body">
        <section className="rs-queue" aria-labelledby="rs-q">
          <div className="rs-queue-head">
            <h2 id="rs-q" className="rs-h2">Cases</h2>
            <label className="rs-search">
              <Search size={16} aria-hidden="true" />
              <span className="sr-only">Search cases</span>
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Case, shop or customer" />
            </label>
            <div className="rs-chips" role="group" aria-label="Filter cases">
              {FILTERS.map(([id, l]) => (
                <button key={id} type="button" className="rs-chip" aria-pressed={filter === id} onClick={() => setFilter(id)}>
                  {l} <span>{state.cases.filter((c) => inFilter(c, id)).length}</span>
                </button>
              ))}
            </div>
          </div>
          {list.length ? (
            <ul className="rs-qlist">
              {list.map((c) => (
                <li key={c.id}>
                  <button type="button" className="rs-qrow" aria-pressed={c.id === selId} onClick={() => setSelId(c.id)}>
                    <span className="rs-qrow-top">
                      <span className="rs-qid">{c.id}</span>
                      {c.priority === 'Urgent' && <Badge tone="danger">Urgent</Badge>}
                      <Badge tone={STATUS[c.status].tone}>{STATUS[c.status].agent}</Badge>
                    </span>
                    <span className="rs-qrow-mid">{REASONS[c.reason].agent} · {c.tx.merchant} · {inr(c.tx.amount)}</span>
                    <span className="rs-qrow-sub"><Clock size={13} aria-hidden="true" />{c.age} · Evidence: {c.evidence.toLowerCase()} · {c.owner ? AGENTS[c.owner] : 'Unassigned'}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rs-empty">No cases match this view.</p>
          )}
        </section>
        <section className="rs-detail" aria-labelledby="rs-d">
          {sel ? <CaseDetail key={sel.id} c={sel} dispatch={dispatch} scn={scn} setScn={setScn} /> : <p className="rs-empty">Choose a case to see its details.</p>}
        </section>
      </div>
    </div>
  );
}

const askText = (c, item) => `Please upload a ${item.toLowerCase()} from ${c.tx.merchant} for the ${inr(c.tx.amount)} payment on ${c.tx.date}${c.reason === 'twice' ? ', so we can see which charge is the extra one' : ''}.`;
const decisionText = (c, o) => (o === 'refund'
  ? `We've refunded ${inr(refundFor(c))} to your card ending ${CARD.last4}. It can take a few working days to show.`
  : `We checked this payment with ${c.tx.merchant} and found it was correct, so we can't refund it. If you think we've got this wrong, reply through Talk to us.`);
const refundLabel = (c) => ({ twice: 'Refund the duplicate', amount: 'Refund the difference', notReceived: 'Refund the payment', unauthorised: 'Refund: unauthorised use confirmed', unknown: 'Refund the payment' })[c.reason];

function CaseDetail({ c, dispatch, scn, setScn }) {
  const [mode, setMode] = useState('ask');
  const [item, setItem] = useState('Receipt');
  const [msg, setMsg] = useState(() => askText(c, 'Receipt'));
  const [outcome, setOutcome] = useState('refund');
  const [decMsg, setDecMsg] = useState(() => decisionText(c, 'refund'));
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  const [conflict, setConflict] = useState('');
  const st = STATUS[c.status];
  const isMine = c.owner === 'you';

  const act = (a, text) => {
    if (scn.conflict && !FINAL.includes(c.status)) {
      setScn((s) => ({ ...s, conflict: false }));
      dispatch({ type: 'external', caseId: c.id });
      setConflict('Priya S. took this case a moment ago, so your change was not saved. Check the activity before you act.');
      return;
    }
    if (text !== undefined && !text.trim()) { setErr('Write the message the customer will see'); return; }
    setErr(''); setConflict(''); setNote('');
    dispatch({ ...a, caseId: c.id });
  };

  let action;
  if (FINAL.includes(c.status)) action = <p className="rs-muted">This case is {st.agent.toLowerCase()}. No further action.</p>;
  else if (c.owner && !isMine) {
    action = (
      <>
        <p>{AGENTS[c.owner]} owns this case. Only the owner can act on it.</p>
        <button type="button" className="rs-btn rs-btn-secondary" onClick={() => dispatch({ type: 'assign', caseId: c.id, owner: 'you' })}>Assign to me</button>
      </>
    );
  } else if (c.status === 'submitted') {
    action = (
      <>
        <p className="rs-muted">New report. Starting a review assigns it to you and tells the customer.</p>
        <button type="button" className="rs-btn" onClick={() => act({ type: 'start' })}>Start review</button>
      </>
    );
  } else if (c.status === 'info') {
    action = (
      <>
        <p className="rs-muted">Waiting for the customer. The case moves back to review when they reply.</p>
        <button type="button" className="rs-btn rs-btn-secondary" onClick={() => act({ type: 'remind' })}>Send a reminder</button>
      </>
    );
  } else if (!isMine) {
    action = (
      <>
        <p className="rs-muted">Unassigned. Assign it to yourself to act.</p>
        <button type="button" className="rs-btn rs-btn-secondary" onClick={() => dispatch({ type: 'assign', caseId: c.id, owner: 'you' })}>Assign to me</button>
      </>
    );
  } else {
    action = (
      <>
        <div className="rs-seg" role="group" aria-label="What do you need to do?">
          <button type="button" aria-pressed={mode === 'ask'} onClick={() => { setMode('ask'); setErr(''); }}>Ask the customer</button>
          <button type="button" aria-pressed={mode === 'decide'} onClick={() => { setMode('decide'); setErr(''); }}>Decide</button>
        </div>
        {mode === 'ask' ? (
          <>
            <label className="rs-label" htmlFor={`rs-item-${c.id}`}>What do you need?</label>
            <select id={`rs-item-${c.id}`} className="rs-input" value={item} onChange={(e) => { setItem(e.target.value); setMsg(askText(c, e.target.value)); }}>
              <option>Receipt</option><option>Bank statement</option>
            </select>
          </>
        ) : (
          <fieldset className="rs-fieldset">
            <legend className="rs-label">Outcome</legend>
            {[['refund', `${refundLabel(c)} (${inr(refundFor(c))})`], ['noError', 'No error found: close the case']].map(([v, l]) => (
              <label key={v} className="rs-option rs-option-sm">
                <input type="radio" name={`rs-out-${c.id}`} checked={outcome === v} onChange={() => { setOutcome(v); setDecMsg(decisionText(c, v)); }} />
                <span className="rs-option-title">{l}</span>
              </label>
            ))}
          </fieldset>
        )}
        <label className="rs-label" htmlFor={`rs-msg-${c.id}`}>Message the customer will see</label>
        <textarea id={`rs-msg-${c.id}`} className="rs-input" value={mode === 'ask' ? msg : decMsg} onChange={(e) => (mode === 'ask' ? setMsg(e.target.value) : setDecMsg(e.target.value))} aria-invalid={!!err} aria-describedby={err ? `rs-merr-${c.id}` : undefined} />
        {err && <p id={`rs-merr-${c.id}`} className="rs-err"><span className="sr-only">Error: </span>{err}</p>}
        <label className="rs-label" htmlFor={`rs-note-${c.id}`}>Internal note <span className="rs-optional">optional, never shown to the customer</span></label>
        <textarea id={`rs-note-${c.id}`} className="rs-input rs-input-short" value={note} onChange={(e) => setNote(e.target.value)} />
        {mode === 'ask'
          ? <button type="button" className="rs-btn" onClick={() => act({ type: 'request', item, message: msg, note }, msg)}>Send request</button>
          : <button type="button" className="rs-btn" onClick={() => act({ type: 'decide', outcome, message: decMsg, note }, decMsg)}>Record decision</button>}
      </>
    );
  }

  return (
    <>
      <header className="rs-d-head">
        <div>
          <h2 id="rs-d" className="rs-h2">{c.id} · {REASONS[c.reason].agent}</h2>
          <p className="rs-muted">{c.customer} · opened {c.age === 'Just now' ? 'just now' : `${c.age} ago`}</p>
        </div>
        <div className="rs-d-badges">
          {c.priority === 'Urgent' && <Badge tone="danger">Urgent</Badge>}
          <Badge tone={st.tone}>{st.agent}</Badge>
        </div>
      </header>
      <div className="rs-d-grid">
        <div className="rs-d-ctx">
          <section className="rs-panel" aria-labelledby={`rs-pay-${c.id}`}>
            <h3 id={`rs-pay-${c.id}`} className="rs-h3">Payment</h3>
            <dl className="rs-kv rs-kv-2">
              <div><dt>Shop</dt><dd>{c.tx.merchant}</dd></div>
              <div><dt>Amount</dt><dd>{inr(c.tx.amount)}</dd></div>
              <div><dt>When</dt><dd>{c.tx.date} at {c.tx.time}</dd></div>
              <div><dt>Where</dt><dd>{c.tx.place}</dd></div>
            </dl>
          </section>
          <section className="rs-panel" aria-labelledby={`rs-told-${c.id}`}>
            <h3 id={`rs-told-${c.id}`} className="rs-h3">What the customer told us</h3>
            <ul className="rs-bullets">{c.answers.map((a) => <li key={a}>{a}</li>)}</ul>
            {c.reportedAt && <p className="rs-muted">Reported {c.reportedAt.replace('Today, ', 'today at ')}</p>}
          </section>
          <section className="rs-panel" aria-labelledby={`rs-ev-${c.id}`}>
            <h3 id={`rs-ev-${c.id}`} className="rs-h3">Evidence</h3>
            <p className="rs-ev"><Badge tone={EVIDENCE_TONE[c.evidence] ?? 'neutral'}>{c.evidence}</Badge>{c.file && <span><FileText size={16} aria-hidden="true" /> {c.file}</span>}</p>
          </section>
        </div>
        <aside className="rs-panel rs-act" aria-labelledby={`rs-next-${c.id}`}>
          <h3 id={`rs-next-${c.id}`} className="rs-h3">Next action</h3>
          <label className="rs-label" htmlFor={`rs-own-${c.id}`}>Assigned to</label>
          <select id={`rs-own-${c.id}`} className="rs-input" value={c.owner ?? ''} disabled={FINAL.includes(c.status)} onChange={(e) => dispatch({ type: 'assign', caseId: c.id, owner: e.target.value || null })}>
            <option value="">Unassigned</option>
            {Object.entries(AGENTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          {conflict && <Notice tone="warn" title="Someone else got there first">{conflict}</Notice>}
          {action}
        </aside>
        <section className="rs-panel rs-d-log" aria-labelledby={`rs-act-${c.id}`}>
          <h3 id={`rs-act-${c.id}`} className="rs-h3">Activity</h3>
          <ol className="rs-log">
            {[...c.log].reverse().map((l, i) => (
              <li key={i}>
                <span className="rs-log-meta">{l.by === 'customer' ? 'Customer' : l.who} · {l.at}</span>
                <span className="rs-log-text">{l.text}</span>
                <span className="rs-log-tag">{l.visible ? <Badge tone="info">Customer can see</Badge> : <Badge><Lock size={12} aria-hidden="true" />Internal</Badge>}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}
