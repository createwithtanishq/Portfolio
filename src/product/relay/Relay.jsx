import React, { cloneElement, useEffect, useId, useMemo, useReducer, useState } from 'react';
import { ArrowDownUp, Package, Search, TriangleAlert, Undo2 } from 'lucide-react';
import Stage, { Scenario } from '../Stage';
import { CLOSE_REASONS, NOW, OWNERS, STATUS, TYPES, WINDOWS, at, counts, customerView, initialState, isOpen, reduce, severity, span, timeline } from './model';
import './relay.css';

/*
  Relay: a dispatcher works a queue of delivery exceptions on a dense desktop workspace, and the
  customer sees only what helps them on a tracking page. Both read the same exception records.
*/

const NOTE = 'A fictional courier. Shipments, people and places are made up; nothing is tracked or sent.';
const SEV_TONE = { High: 'danger', Medium: 'warn', Low: 'neutral' };
const Badge = ({ tone = 'neutral', children }) => <span className="rl-badge" data-tone={tone}>{children}</span>;

/* A visible label tied to its control by id, so screen readers announce just the label, then the value. */
function Field({ label, children }) {
  const id = useId();
  return <div className="rl-field"><label htmlFor={id}>{label}</label>{cloneElement(children, { id })}</div>;
}

export default function Relay({ full = false }) {
  const [run, setRun] = useState(0);
  return <Run key={run} full={full} onRestart={() => setRun((r) => r + 1)} />;
}

function Run({ full, onRestart }) {
  const [state, dispatch] = useReducer(reduce, undefined, initialState);
  const [view, setView] = useState('desk');
  const [selId, setSelId] = useState('RL-4081');
  const [scn, setScn] = useState({ late: false, fail: false });
  const sel = state.items.find((x) => x.id === selId);
  const lateOn = (v) => {
    setScn((s) => ({ ...s, late: v }));
    if (v) { dispatch({ type: 'late-event', id: 'RL-4072' }); setSelId('RL-4072'); setView('desk'); }
  };
  return (
    <Stage
      name="Relay" note={NOTE} full={full} view={view} setView={setView} onRestart={onRestart}
      scenarios={(
        <>
          <Scenario checked={scn.late} onChange={lateOn} hint="A scan from 07:40 reaches RL-4072 at 11:00. Restart to remove it.">Late event arrives</Scenario>
          <Scenario checked={scn.fail} onChange={(v) => setScn((s) => ({ ...s, fail: v }))} hint="The next action fails to save, then works on retry.">Action fails to save</Scenario>
        </>
      )}
      panes={[
        { id: 'customer', label: 'Customer tracking', node: <Tracking e={sel} /> },
        { id: 'desk', label: 'Dispatcher desk', node: <Desk state={state} dispatch={dispatch} selId={selId} setSelId={setSelId} scn={scn} setScn={setScn} /> },
      ]}
    />
  );
}

function Tracking({ e }) {
  const steps = ['Picked up', 'In transit', 'Out for delivery', 'Delivered'];
  const done = e.status === 'resolved' && e.closeReason === 'Delivered' ? 4 : e.type === 'Failed delivery' || e.events.some((x) => /Out for delivery/.test(x.text)) ? 3 : 2;
  return (
    <div className="pd-phone" role="region" aria-label="Customer tracking page on a phone">
      <div className="pd-phone-screen rl rl-track">
        <div className="pd-statusbar rl-status" aria-hidden="true"><span>9:41</span><span>5G</span></div>
        <div className="rl-track-head"><p className="rl-track-brand"><Package size={18} aria-hidden="true" /> Relay</p><h2 className="rl-track-title">Parcel {e.id}</h2><p className="rl-dim">For {e.customer}</p></div>
        <div className="rl-track-body">
          <section className="rl-card" aria-live="polite">
            <p className="rl-label">Latest</p>
            <p className="rl-track-status">{customerView(e)}</p>
          </section>
          <ol className="rl-steps" aria-label="Delivery progress">
            {steps.map((s, i) => <li key={s} data-done={i < done}>{s}<span className="sr-only">{i < done ? ', done' : ', not yet'}</span></li>)}
          </ol>
          <p className="rl-dim">Only what helps you is shown here. Questions? Reply to your tracking message. (Fictional.)</p>
        </div>
      </div>
    </div>
  );
}

function Desk({ state, dispatch, selId, setSelId, scn, setScn }) {
  const [type, setType] = useState('all');
  const [onlyMine, setOnlyMine] = useState(false);
  const [onlyOver, setOnlyOver] = useState(false);
  const [onlyFree, setOnlyFree] = useState(false);
  const [sort, setSort] = useState('due');
  const [q, setQ] = useState('');
  const c = counts(state.items);
  const rows = useMemo(() => state.items
    .filter((e) => (type === 'all' || e.type === type) && (!onlyFree || (!e.owner && isOpen(e))) && (!onlyOver || (isOpen(e) && e.due < NOW)) && (!onlyMine || e.owner === 'you') && (!q.trim() || e.id.toLowerCase().includes(q.trim().toLowerCase())))
    .sort((a, b) => (sort === 'due' ? a.due - b.due : a.opened - b.opened)), [state.items, type, onlyFree, onlyOver, onlyMine, q, sort]);
  const sel = state.items.find((x) => x.id === selId);
  return (
    <div className="pd-desk rl rl-desk" role="region" aria-label="Dispatcher desk">
      <div className="rl-top"><p className="rl-brand">Relay <span>Delivery exceptions</span></p><p className="rl-top-meta">Eastgate region · {at(NOW)} · sample data</p></div>
      <div className="rl-sum" aria-label="Summary">
        {[['Open', c.open, 'open'], ['Overdue', c.overdue, 'over'], ['Unassigned', c.unassigned, 'free']].map(([l, v, k]) => (
          <button key={k} type="button" className="rl-stat" aria-pressed={k === 'over' ? onlyOver : k === 'free' ? onlyFree : !onlyOver && !onlyFree}
            onClick={() => { setOnlyOver(k === 'over'); setOnlyFree(k === 'free'); }}>
            <strong>{v}</strong><span>{l}</span>
          </button>
        ))}
        <p className="rl-dim rl-sum-note">Counts come from the same records as the table.</p>
      </div>
      <div className="rl-filters">
        <label className="rl-search"><Search size={15} aria-hidden="true" /><span className="sr-only">Find a shipment</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Shipment ID" /></label>
        <span className="rl-select">
          <select aria-label="Exception type" value={type} onChange={(e) => setType(e.target.value)}><option value="all">All types</option>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
        </span>
        <label className="rl-toggle"><input type="checkbox" checked={onlyMine} onChange={(e) => setOnlyMine(e.target.checked)} />Mine</label>
        <button type="button" className="rl-sort" onClick={() => setSort((s) => (s === 'due' ? 'age' : 'due'))}><ArrowDownUp size={15} aria-hidden="true" />Sort: {sort === 'due' ? 'deadline' : 'oldest first'}</button>
      </div>
      <div className="rl-main">
        <div className="rl-table-wrap" role="region" aria-label="Exceptions table, scrolls sideways on small screens" tabIndex={0}>
          <table className="rl-table">
            <caption className="sr-only">Delivery exceptions, sorted by {sort === 'due' ? 'deadline' : 'age'}</caption>
            <thead><tr><th scope="col">Shipment</th><th scope="col">Exception</th><th scope="col">Due</th><th scope="col">Owner</th><th scope="col">Severity</th><th scope="col">Status</th></tr></thead>
            <tbody>
              {rows.map((e) => {
                const sv = severity(e); const left = e.due - NOW;
                return (
                  <tr key={e.id} className={e.id === selId ? 'is-sel' : ''}>
                    <th scope="row"><button type="button" className="rl-open" onClick={() => setSelId(e.id)} aria-current={e.id === selId ? 'true' : undefined} aria-label={`Open ${e.id}, ${e.type}`}>{e.id}</button></th>
                    <td>{e.type}<span className="rl-dim rl-block">{e.reason}</span></td>
                    <td className="rl-num">{left < 0 ? <span className="rl-over">{span(left)} late</span> : `in ${span(left)}`}</td>
                    <td>{e.owner ? OWNERS[e.owner] : <span className="rl-dim">Unassigned</span>}</td>
                    <td><Badge tone={SEV_TONE[sv.level]}>{sv.level}</Badge></td>
                    <td><Badge tone={STATUS[e.status].tone}>{STATUS[e.status].label}</Badge></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!rows.length && <p className="rl-empty">No exceptions match these filters.</p>}
        </div>
        {sel && <Detail key={sel.id} e={sel} dispatch={dispatch} canUndo={state.undo?.id === sel.id} scn={scn} setScn={setScn} />}
      </div>
    </div>
  );
}

function Detail({ e, dispatch, canUndo, scn, setScn }) {
  const [kind, setKind] = useState('update');
  const [win, setWin] = useState(WINDOWS[0]);
  const [note, setNote] = useState('');
  const [reason, setReason] = useState('');
  const [err, setErr] = useState('');
  const [done, setDone] = useState('');
  const sv = severity(e);
  const mine = e.owner === 'you';
  useEffect(() => { if (!done) return undefined; const t = setTimeout(() => setDone(''), 8000); return () => clearTimeout(t); }, [done]);
  const preview = kind === 'reschedule' ? `New delivery window: ${win}` : kind === 'close' && reason === 'Delivered' ? 'Delivered' : kind === 'close' ? 'Delivery closed. Contact us if you were expecting this parcel.' : 'No change for the customer.';
  const record = () => {
    if (kind === 'escalate' && !note.trim()) { setErr('Say why you are escalating'); return; }
    if (kind === 'close' && !reason) { setErr('Choose a reason for closing'); return; }
    if (scn.fail) { setScn((s) => ({ ...s, fail: false })); setErr("That didn't save. Nothing changed; your choices are kept. Try again."); return; }
    setErr('');
    dispatch({ type: 'act', id: e.id, kind, window: win, note, reason });
    setDone({ update: 'Carrier update requested', reschedule: `Rescheduled to ${win}`, escalate: 'Escalated to the supervisor', close: `Closed: ${reason}` }[kind]);
  };
  return (
    <aside className="rl-detail" aria-labelledby="rl-d" tabIndex={0}>
      <div className="rl-d-head">
        <h2 id="rl-d" className="rl-h2">{e.id}</h2>
        <div className="rl-badges"><Badge tone={SEV_TONE[sv.level]}>{sv.level}</Badge><Badge tone={STATUS[e.status].tone}>{STATUS[e.status].label}</Badge></div>
      </div>
      <p className="rl-why"><TriangleAlert size={15} aria-hidden="true" />{sv.level}: {sv.why}. Rule: overdue or under 2 hours is high; under 8 hours, or damaged, is medium.</p>
      <dl className="rl-kv">
        <div><dt>Exception</dt><dd>{e.type}: {e.reason}</dd></div>
        <div><dt>Due</dt><dd>{at(e.due)}</dd></div>
        <div><dt>Location</dt><dd>{e.place}</dd></div>
        <div><dt>Customer</dt><dd>{e.customer}</dd></div>
      </dl>
      <section aria-labelledby="rl-ev">
        <h3 id="rl-ev" className="rl-h3">Events</h3>
        <ol className="rl-events">{timeline(e).map((x, i) => <li key={i}><span className="rl-num">{at(x.at).split(', ')[1]}</span><span>{x.text}{x.late ? <Badge tone="warn">Arrived out of order</Badge> : null}</span></li>)}</ol>
      </section>
      <section className="rl-act" aria-labelledby="rl-act">
        <h3 id="rl-act" className="rl-h3">Owner and next action</h3>
        <Field label="Owner">
          <select value={e.owner ?? ''} disabled={!isOpen(e)} onChange={(x) => { const v = x.target.value || null; dispatch({ type: 'assign', id: e.id, owner: v }); setErr(''); setDone(v ? `Assigned to ${OWNERS[v]}` : 'Unassigned'); }}>
            <option value="">Unassigned</option>{Object.entries(OWNERS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Field>
        {!isOpen(e) ? <p className="rl-dim">Resolved. No further action.</p> : !mine ? (
          <p className="rl-dim">{e.owner ? `${OWNERS[e.owner]} owns this exception.` : 'Nobody owns this yet.'} Assign it to yourself to act.</p>
        ) : (
          <>
            <fieldset className="rl-kinds">
              <legend className="sr-only">Action</legend>
              {[['update', 'Request carrier update'], ['reschedule', 'Reschedule delivery'], ['escalate', 'Escalate to supervisor'], ['close', 'Close']].map(([k, l]) => (
                <label key={k} className="rl-kind"><input type="radio" name={`rl-kind-${e.id}`} checked={kind === k} onChange={() => { setKind(k); setErr(''); }} />{l}</label>
              ))}
            </fieldset>
            {kind === 'reschedule' && <Field label="New window"><select value={win} onChange={(x) => setWin(x.target.value)}>{WINDOWS.map((w) => <option key={w}>{w}</option>)}</select></Field>}
            {kind === 'escalate' && <Field label="Why escalate?"><textarea value={note} onChange={(x) => setNote(x.target.value)} /></Field>}
            {kind === 'close' && <Field label="Reason"><select value={reason} onChange={(x) => setReason(x.target.value)}><option value="">Choose a reason</option>{CLOSE_REASONS.map((r) => <option key={r}>{r}</option>)}</select></Field>}
            <div className="rl-preview"><p className="rl-label">Customer will see</p><p>{preview}</p></div>
            {err && <p className="rl-err" role="alert">{err}</p>}
            <button type="button" className="rl-btn" onClick={record}>Record action</button>
          </>
        )}
        {done && (
          <p className="rl-done" role="status">{done}.{canUndo && <button type="button" onClick={() => { dispatch({ type: 'undo' }); setDone(''); }}><Undo2 size={15} aria-hidden="true" />Undo</button>}</p>
        )}
      </section>
      <section aria-labelledby="rl-log">
        <h3 id="rl-log" className="rl-h3">Activity</h3>
        {e.log.length ? <ol className="rl-events">{[...e.log].reverse().map((l, i) => <li key={i}><span className="rl-num">{at(l.at).split(', ')[1]}</span><span>{l.who}: {l.text}</span></li>)}</ol> : <p className="rl-dim">No actions yet.</p>}
      </section>
    </aside>
  );
}
