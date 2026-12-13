import React from 'react';
import './stage.css';

/*
  The frame every product prototype sits in on the portfolio: a name, an honest label, edge-case
  switches and a restart button. On wide screens both roles show side by side; on narrow screens
  one role shows at a time, chosen with the switch.
*/
export default function Stage({ name, note, panes, view, setView, scenarios, onRestart, full = false }) {
  return (
    <section className={`pd ${full ? 'pd-full' : ''}`} aria-label={`${name}, working prototype`}>
      <div className="pd-bar">
        <div>
          <p className="pd-bar-name">{name} <span>· working prototype</span></p>
          <p className="pd-bar-note">{note}</p>
        </div>
        <div className="pd-bar-tools needs-js">
          {scenarios && (
            <details className="pd-edge">
              <summary>Try an edge case</summary>
              <fieldset className="pd-edge-list">
                <legend className="sr-only">Edge cases to switch on</legend>
                {scenarios}
              </fieldset>
            </details>
          )}
          <button type="button" className="pd-tool" onClick={onRestart}>Restart</button>
        </div>
      </div>
      <div className="pd-switch needs-js" role="group" aria-label="Choose a view">
        {panes.map((p) => (
          <button key={p.id} type="button" aria-pressed={view === p.id} onClick={() => setView(p.id)}>
            {p.label}
            {p.alert ? <span className="pd-alert">{p.alert}</span> : null}
          </button>
        ))}
      </div>
      <div className="pd-panes">
        {panes.map((p) => (
          <div key={p.id} className={`pd-pane pd-pane-${p.id}`} data-active={view === p.id}>{p.node}</div>
        ))}
      </div>
    </section>
  );
}

/* A checkbox row for the edge-case menu. */
export function Scenario({ checked, onChange, children, hint }) {
  return (
    <label className="pd-scn">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{children}{hint ? <small>{hint}</small> : null}</span>
    </label>
  );
}
