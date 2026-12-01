import React, { useEffect, useReducer, useRef, useState } from 'react';
import { CalendarDays, ChevronLeft, CircleCheck, Info, List, MapPin, Phone, TriangleAlert } from 'lucide-react';
import Stage, { Scenario } from '../Stage';
import { CLINIC, DAYS, NEEDS, SLOTS, STATUS, TIMES, initialState, isFree, nearestFree, reduce, slotLabel } from './model';
import './carepath.css';

/*
  CarePath: a patient books, changes or cancels an outpatient appointment on a phone, and a
  scheduling coordinator sees the same slots on a desk. One booking model keeps both honest.
*/

const NOTE = 'A fictional clinic network. People and appointments are made up, and nothing is booked or sent.';
const Badge = ({ tone = 'neutral', children }) => <span className="cp-badge" data-tone={tone}>{children}</span>;
function Notice({ tone = 'info', title, children }) {
  const Icon = tone === 'warn' ? TriangleAlert : Info;
  return <div className="cp-notice" data-tone={tone}><Icon size={20} aria-hidden="true" /><div><p className="cp-strong">{title}</p>{children ? <p>{children}</p> : null}</div></div>;
}

export default function CarePath({ full = false }) {
  const [run, setRun] = useState(0);
  return <Run key={run} full={full} onRestart={() => setRun((r) => r + 1)} />;
}

function Run({ full, onRestart }) {
  const [state, dispatch] = useReducer(reduce, undefined, initialState);
  const [view, setView] = useState('patient');
  const [scn, setScn] = useState({ taken: false, msg: false, full: false });
  const toggle = (k) => (v) => setScn((s) => ({ ...s, [k]: v }));
  const shared = { state, dispatch, scn, setScn };
  return (
    <Stage
      name="CarePath" note={NOTE} full={full} view={view} setView={setView} onRestart={onRestart}
      scenarios={(
        <>
          <Scenario checked={scn.taken} onChange={toggle('taken')} hint="Someone else books the time you picked just before you confirm.">Time gets taken</Scenario>
          <Scenario checked={scn.full} onChange={toggle('full')} hint="No free times are left this week.">No times left</Scenario>
          <Scenario checked={scn.msg} onChange={toggle('msg')} hint="The confirmation message fails to send.">Message fails</Scenario>
        </>
      )}
      panes={[
        { id: 'patient', label: 'Patient app', node: <PatientApp {...shared} /> },
        { id: 'desk', label: 'Clinic scheduling', node: <Desk {...shared} /> },
      ]}
    />
  );
}

/* ---------------- patient ---------------- */

function PatientApp({ state, dispatch, scn, setScn }) {
  const me = state.referrals.find((r) => r.mine);
  const [stack, setStack] = useState([{ name: 'home' }]);
  const [mode, setMode] = useState('list');
  const [day, setDay] = useState('tue');
  const [pick, setPick] = useState(null);
  const [needs, setNeeds] = useState(me.needs);
  const [err, setErr] = useState('');
  const [toast, setToast] = useState('');
  const headRef = useRef(null);
  const moved = useRef(false);
  const screen = stack[stack.length - 1];
  useEffect(() => { if (!moved.current) { moved.current = true; return; } headRef.current?.focus(); }, [stack]);
  useEffect(() => { if (!toast) return undefined; const t = setTimeout(() => setToast(''), 3200); return () => clearTimeout(t); }, [toast]);

  const go = (name, extra = {}) => { setErr(''); setStack((s) => [...s, { name, ...extra }]); };
  const back = () => { setErr(''); setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)); };
  const home = (msg) => { setErr(''); setStack([{ name: 'home' }]); if (msg) setToast(msg); };
  /* The times list is what the patient saw when they opened it; a clash shows up only when they act. */
  const openTimes = () => { setPick(null); go('times', { seen: scn.full ? [] : SLOTS.filter((s) => isFree(state, s)) }); };
  const confirm = () => {
    if (scn.taken) { setScn((s) => ({ ...s, taken: false })); dispatch({ type: 'book', refId: 'CP-198', slot: pick, by: 'coordinator' }); }
    if (scn.taken || !isFree(state, pick)) {
      setStack((s) => [...s.slice(0, -1)]);
      setErr(`Sorry, ${slotLabel(pick)} was just booked by someone else. Your choices are saved. These times are still free:`);
      return;
    }
    dispatch({ type: 'book', refId: me.id, slot: pick, by: 'patient', needs });
    setStack([{ name: 'home' }, { name: 'booked' }]);
  };
  const bar = (title, onBack) => (
    <div className="cp-bar">
      {onBack ? <button type="button" className="cp-icon" onClick={onBack} aria-label="Back"><ChevronLeft size={24} aria-hidden="true" /></button> : <span className="cp-gap" />}
      <h2 ref={headRef} tabIndex={-1} className="cp-bar-title">{title}</h2>
    </div>
  );
  const st = STATUS[me.status];
  let s;
  if (screen.name === 'home') {
    s = {
      brand: true,
      header: <div className="cp-hero"><p className="cp-hero-kicker">CarePath · Northgate</p><h2 ref={headRef} tabIndex={-1} className="cp-hero-title">Your referral</h2></div>,
      body: (
        <>
          <section className="cp-card cp-stack" aria-label="Referral">
            <div aria-live="polite"><Badge tone={st.tone}>{st.patient}</Badge></div>
            <p className="cp-title">{me.type}</p>
            <dl className="cp-kv">
              <div><dt>Referred by</dt><dd>{me.from}</dd></div>
              <div><dt>Book by</dt><dd>{me.bookBy}</dd></div>
              <div><dt>Where</dt><dd>{CLINIC.name}</dd></div>
            </dl>
          </section>
          {me.status === 'booked' && (
            <section className="cp-card cp-appt cp-stack" aria-label="Your appointment">
              <p className="cp-label">Your appointment</p>
              <p className="cp-when">{slotLabel(me.slot)}</p>
              <p className="cp-row"><MapPin size={18} aria-hidden="true" />{CLINIC.name}, {CLINIC.address}</p>
              {me.needs.length > 0 && <p className="cp-muted">You told us: {me.needs.join(', ').toLowerCase()}.</p>}
            </section>
          )}
          {me.status === 'callback' && <Notice title="We'll call you">The clinic will phone you to find a time. You can still book online.</Notice>}
          {me.status === 'cancelled' && <Notice title="Your appointment is cancelled">Your referral is still open until {me.bookBy}. You can book a new time.</Notice>}
          <p className="cp-muted">This appointment isn't about treatment advice. For anything urgent, contact your doctor.</p>
        </>
      ),
      foot: me.status === 'booked' ? (
        <>
          <button type="button" className="cp-btn" onClick={openTimes}>Change time</button>
          <button type="button" className="cp-btn cp-btn-secondary" onClick={() => go('cancel')}>Cancel appointment</button>
        </>
      ) : (
        <>
          <button type="button" className="cp-btn" onClick={openTimes}>{me.status === 'cancelled' ? 'Book a new time' : 'Choose a time'}</button>
          <button type="button" className="cp-btn cp-btn-secondary" onClick={() => go('phone')}><Phone size={18} aria-hidden="true" />Book by phone instead</button>
        </>
      ),
    };
  } else if (screen.name === 'times') {
    const seen = screen.seen;
    const free = (id) => seen.includes(id) && (isFree(state, id) || !err);
    const timesFor = (d) => TIMES.map((t) => `${d}-${t}`).filter((id) => seen.includes(id));
    const alts = err ? nearestFree(state, pick).filter((x) => seen.includes(x) || isFree(state, x)) : [];
    const TimeBtn = ({ id }) => (
      <button type="button" className="cp-time" aria-pressed={pick === id} disabled={!free(id) && !alts.includes(id)} onClick={() => { setPick(id); setErr(''); }}>
        {id.split('-')[1]}
      </button>
    );
    s = {
      header: bar(me.status === 'booked' ? 'Change your time' : 'Choose a time', back),
      body: (
        <>
          {me.status === 'booked' && <Notice title="Your current time stays booked">{slotLabel(me.slot)} is kept until you confirm a new one.</Notice>}
          {err && (
            <div className="cp-alert" role="alert">
              <p className="cp-strong">{err}</p>
              <div className="cp-times">{alts.map((id) => <button key={id} type="button" className="cp-time" aria-pressed={pick === id} onClick={() => { setPick(id); setErr(''); }}>{slotLabel(id)}</button>)}</div>
            </div>
          )}
          {seen.length === 0 ? (
            <section className="cp-card cp-stack" aria-label="No times">
              <p className="cp-title">No times left this week</p>
              <p className="cp-muted">New times open every Monday. We can call you to find one sooner.</p>
              <button type="button" className="cp-btn cp-btn-secondary" onClick={() => { dispatch({ type: 'callback', refId: me.id, by: 'patient' }); home("We'll call you to find a time."); }}>Ask the clinic to call me</button>
            </section>
          ) : (
            <>
              <div className="cp-seg" role="group" aria-label="Show times as">
                <button type="button" aria-pressed={mode === 'list'} onClick={() => setMode('list')}><List size={18} aria-hidden="true" />List</button>
                <button type="button" aria-pressed={mode === 'calendar'} onClick={() => setMode('calendar')}><CalendarDays size={18} aria-hidden="true" />Calendar</button>
              </div>
              <p className="cp-row cp-muted"><MapPin size={18} aria-hidden="true" />{CLINIC.name} · {CLINIC.access}</p>
              {mode === 'list' ? DAYS.map((d) => (
                <section key={d.id} className="cp-stack" aria-label={d.label}>
                  <h3 className="cp-day">{d.label}</h3>
                  {timesFor(d.id).length ? <div className="cp-times">{timesFor(d.id).map((id) => <TimeBtn key={id} id={id} />)}</div> : <p className="cp-muted">No free times</p>}
                </section>
              )) : (
                <>
                  <div className="cp-cal" role="group" aria-label="Choose a day">
                    {DAYS.map((d) => (
                      <button key={d.id} type="button" className="cp-calday" aria-pressed={day === d.id} onClick={() => setDay(d.id)}>
                        <span>{d.short}</span><small>{timesFor(d.id).length} free</small>
                      </button>
                    ))}
                  </div>
                  <div className="cp-times">{timesFor(day).map((id) => <TimeBtn key={id} id={id} />)}</div>
                </>
              )}
            </>
          )}
        </>
      ),
      foot: seen.length ? <button type="button" className="cp-btn" onClick={() => (pick ? go('confirm') : setErr(''))} aria-disabled={!pick}>{pick ? `Continue with ${slotLabel(pick)}` : 'Pick a time to continue'}</button> : null,
    };
  } else if (screen.name === 'confirm') {
    s = {
      header: bar('Check and confirm', back),
      body: (
        <>
          <dl className="cp-kv cp-card">
            <div><dt>When</dt><dd>{slotLabel(pick)}</dd></div>
            <div><dt>Where</dt><dd>{CLINIC.name}<br />{CLINIC.address}</dd></div>
            <div><dt>Getting in</dt><dd>{CLINIC.access}</dd></div>
          </dl>
          <fieldset className="cp-fieldset">
            <legend className="cp-title">Anything the clinic should know? <span className="cp-muted">Optional</span></legend>
            {NEEDS.map((n) => (
              <label key={n} className="cp-check">
                <input type="checkbox" checked={needs.includes(n)} onChange={(e) => setNeeds((x) => (e.target.checked ? [...x, n] : x.filter((y) => y !== n)))} />
                <span>{n}</span>
              </label>
            ))}
          </fieldset>
        </>
      ),
      foot: <button type="button" className="cp-btn" onClick={confirm}>Confirm booking</button>,
    };
  } else if (screen.name === 'booked') {
    s = {
      header: bar('Booked', () => home()),
      body: (
        <>
          <div className="cp-done"><CircleCheck size={52} aria-hidden="true" /><p className="cp-done-title">You're booked</p><p className="cp-when">{slotLabel(me.slot)}</p><p className="cp-muted">{CLINIC.name}, {CLINIC.address}</p></div>
          {scn.msg
            ? <Notice tone="warn" title="We couldn't send your confirmation message">Your booking is still confirmed. Save these details or take a screenshot. We'll try the message again.</Notice>
            : <Notice title="Confirmation sent">We've sent these details by text message. This prototype sends nothing.</Notice>}
          <Notice title="Example information from the clinic">Bring your referral letter and arrive 10 minutes early.</Notice>
        </>
      ),
      foot: <button type="button" className="cp-btn" onClick={() => home()}>Done</button>,
    };
  } else if (screen.name === 'cancel') {
    s = {
      header: bar('Cancel appointment', back),
      body: (
        <section className="cp-card cp-stack" aria-labelledby="cp-cx">
          <p id="cp-cx" className="cp-title">Cancel {slotLabel(me.slot)}?</p>
          <p className="cp-muted">The time will be offered to someone else. Your referral stays open until {me.bookBy}.</p>
        </section>
      ),
      foot: (
        <>
          <button type="button" className="cp-btn cp-btn-danger" onClick={() => { dispatch({ type: 'cancel', refId: me.id, by: 'patient' }); home('Appointment cancelled.'); }}>Yes, cancel it</button>
          <button type="button" className="cp-btn cp-btn-secondary" onClick={back}>Keep it</button>
        </>
      ),
    };
  } else {
    s = {
      header: bar('Book by phone', back),
      body: (
        <>
          <p className="cp-lead">Prefer to talk? Call the clinic, or ask them to call you.</p>
          <dl className="cp-kv cp-card">
            <div><dt>Call</dt><dd>080 0000 0000 (fictional)</dd></div>
            <div><dt>Open</dt><dd>Monday to Saturday, 8am to 8pm</dd></div>
            <div><dt>Have ready</dt><dd>Referral {me.id}</dd></div>
          </dl>
          <Notice tone="warn" title="This is a prototype">It can't place calls.</Notice>
        </>
      ),
      foot: <button type="button" className="cp-btn" disabled={me.status === 'booked'} onClick={() => { dispatch({ type: 'callback', refId: me.id, by: 'patient' }); home("Thanks. The clinic will call you."); }}>Ask the clinic to call me</button>,
    };
  }
  return (
    <div className="pd-phone" role="region" aria-label="Patient app on a phone">
      <div className="pd-phone-screen cp cp-app" data-brand={!!s.brand}>
        <div className="pd-statusbar cp-status" aria-hidden="true"><span>9:41</span><span>5G</span></div>
        {s.header}
        <div className="cp-body">{s.body}</div>
        {s.foot ? <div className="cp-foot">{s.foot}</div> : null}
        <div className="cp-toast" role="status" aria-live="polite">{toast}</div>
      </div>
    </div>
  );
}

/* ---------------- coordinator ---------------- */

function Desk({ state, dispatch }) {
  const [selId, setSelId] = useState('CP-198');
  const sel = state.referrals.find((r) => r.id === selId);
  const canBook = sel && ['ready', 'callback', 'cancelled', 'booked'].includes(sel.status);
  return (
    <div className="pd-desk cp cp-desk" role="region" aria-label="Clinic scheduling desk">
      <div className="cp-desk-top"><p className="cp-desk-brand">CarePath <span>Clinic scheduling</span></p><p className="cp-desk-meta">{CLINIC.name} · fictional</p></div>
      <div className="cp-desk-body">
        <section className="cp-queue" aria-labelledby="cp-q">
          <h2 id="cp-q" className="cp-h2">Referrals</h2>
          <ul className="cp-qlist">
            {state.referrals.map((r) => (
              <li key={r.id}>
                <button type="button" className="cp-qrow" aria-pressed={r.id === selId} onClick={() => setSelId(r.id)}>
                  <span className="cp-qtop"><strong>{r.id}</strong><Badge tone={STATUS[r.status].tone}>{STATUS[r.status].staff}</Badge></span>
                  <span>{r.patient}</span>
                  <span className="cp-muted">{r.slot ? slotLabel(r.slot) : `Book by ${r.bookBy}`}{r.needs.length ? ` · ${r.needs.join(', ')}` : ''}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section className="cp-board" aria-labelledby="cp-b">
          <h2 id="cp-b" className="cp-h2">{sel.status === 'booked' ? `Move ${sel.id} to another time` : `Book a time for ${sel.id}`}</h2>
          <p className="cp-muted">{sel.patient} · {sel.from}{sel.needs.length ? ` · Needs: ${sel.needs.join(', ').toLowerCase()}` : ''}</p>
          <div className="cp-grid" role="table" aria-label="Slots at Northgate Clinic">
            <div role="row" className="cp-grid-row">
              <span role="columnheader" className="cp-grid-h">Time</span>
              {DAYS.map((d) => <span key={d.id} role="columnheader" className="cp-grid-h">{d.label}</span>)}
            </div>
            {TIMES.map((t) => (
              <div key={t} role="row" className="cp-grid-row">
                <span role="rowheader" className="cp-grid-h">{t}</span>
                {DAYS.map((d) => {
                  const id = `${d.id}-${t}`; const who = state.bookings[id];
                  return (
                    <span key={id} role="cell">
                      {who ? (
                        <span className={`cp-slot cp-taken${who === 'CP-201' ? ' cp-mine' : ''}`}>{who}</span>
                      ) : (
                        <button type="button" className="cp-slot cp-free" disabled={!canBook} aria-label={`Free, book ${sel.id} for ${slotLabel(id)}`} onClick={() => dispatch({ type: 'book', refId: sel.id, slot: id, by: 'coordinator' })}>Free</button>
                      )}
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
          <p className="cp-muted">A booked time can't be given to anyone else. CP-201 is the patient on the phone.</p>
          <section className="cp-panel" aria-labelledby="cp-act">
            <h3 id="cp-act" className="cp-strong">Activity</h3>
            <ol className="cp-log">{[...state.log].reverse().slice(0, 6).map((l, i) => <li key={i}><span className="cp-muted">{l.by} · {l.at}</span><span>{l.text}</span></li>)}</ol>
          </section>
        </section>
      </div>
    </div>
  );
}
