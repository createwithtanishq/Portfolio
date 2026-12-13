import React from 'react';
import { lenses } from '../data/profile';
import { WORK } from '../data/work';
import { sheetNo } from '../data/practice';
import { fits, usePrefs } from '../lib/prefs-context';
import { Glyph } from './Drawing';
import TLink from './TLink';

/*
  Sheet 02, the register: every case study on one ruled list, numbered as in Drawing 01 and marked with
  its own glyph (the bays it bears on). No cards. "Hiring for" moves the rows that fit a role to the top
  and dims the rest; the filter is in the URL, so a recruiter can share the view.
*/
const Work = () => {
  const { lens, setLens } = usePrefs();
  const items = lens === 'all' ? WORK : [...WORK.filter((i) => fits(lens, i.meta.lenses)), ...WORK.filter((i) => !fits(lens, i.meta.lenses))];
  const lensLabel = lenses.find((l) => l.id === lens)?.label;
  const count = items.filter((i) => fits(lens, i.meta.lenses)).length;
  return (
    <section id="work" className="register page-x" aria-labelledby="work-title">
      <header className="register-head">
        <p className="sheet-label"><span>Sheet 02 · Register</span><span className="muted">{WORK.length} case studies</span></p>
        <h2 id="work-title" className="head" data-reveal>Case studies</h2>
        <p className="lead muted register-intro" data-reveal style={{ '--i': 1 }}>
          Events, tournament systems, a live web product, three product concepts, research and a game. Each one is designed as its own piece of work, with its sources.
        </p>
      </header>
      <div className="register-filter needs-js" role="group" aria-labelledby="lens-label">
        <p id="lens-label" className="mono-label">Hiring for</p>
        {lenses.map((l) => (
          <button key={l.id} type="button" className="lens-btn" aria-pressed={lens === l.id} onClick={() => setLens(l.id)}>
            {l.label}
          </button>
        ))}
        <p className="small muted register-note" aria-live="polite">
          {lens === 'all' ? '' : `${count} of ${items.length} fit ${lensLabel.toLowerCase()} roles. The link now opens with this view.`}
        </p>
      </div>
      <ol className="register-list">
        {items.map((it) => (
          <li key={it.id} className={`register-row${fits(lens, it.meta.lenses) ? '' : ' is-out'}`}>
            <TLink
              to={`/project/${it.id}`}
              className="register-link"
              onClick={(e) => {
                const t = e.currentTarget.querySelector('.r-title');
                if (t) t.style.viewTransitionName = 'case-title';
              }}
            >
              <span className="r-no">{sheetNo(it.id)}</span>
              <Glyph id={it.id} />
              <span className="r-title">{it.meta.short}</span>
              <span className="r-kind">{it.meta.kind}{it.meta.role ? ` · ${it.meta.role}` : ''}</span>
              {(it.meta.line ?? it.impact) && <span className="r-line">{it.meta.line ?? it.impact}</span>}
              <span className="r-go" aria-hidden="true">→</span>
            </TLink>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default Work;
