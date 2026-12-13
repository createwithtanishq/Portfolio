import React, { useLayoutEffect } from 'react';
import { career, EMAIL, LINKEDIN, lenses, lensProfiles, profile } from '../data/profile';
import { WORK as work } from '../data/work';
import { fits, usePrefs } from '../lib/prefs-context';

/*
  The résumé, generated from the same data as the site and set to print. "Tailor for" reshapes it
  to the role being hired for: the headline, summary, experience, case studies and skills all
  follow the same lens as the rest of the site. Education always stays.
*/
const Resume = () => {
  const { lens, setLens } = usePrefs();
  const lp = lensProfiles[lens] ?? lensProfiles.all;
  const label = lenses.find((l) => l.id === lens)?.label;

  useLayoutEffect(() => { window.scrollTo(0, 0); }, []);
  useLayoutEffect(() => {
    document.title = lens === 'all' ? 'Résumé · Tanishq Aryan' : `Résumé for ${label.toLowerCase()} roles · Tanishq Aryan`;
  }, [lens, label]);

  const groups = career
    .map((g) => ({ ...g, rows: g.group === 'Education' ? g.rows : g.rows.filter((r) => fits(lens, r.lenses)) }))
    .filter((g) => g.rows.length);
  const items = work.filter((w) => fits(lens, w.meta.lenses));

  return (
    <main className="resume page-x">
      <header>
        <h1>{profile.name}</h1>
        <p className="lead mt-4">{lp.role}. {profile.open}</p>
        <p className="mt-3">
          <a className="link" href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <span className="muted"> · </span>
          <a className="link" href={LINKEDIN} target="_blank" rel="noopener noreferrer">linkedin.com/in/tanishq-aryan-463009399</a>
          <span className="muted"> · </span>
          <span>tanishqaryan.netlify.app</span>
        </p>
        <div className="resume-lens no-print needs-js" role="group" aria-label="Tailor this résumé for a kind of role">
          <span className="small muted">Tailor for</span>
          {lenses.map((l) => (
            <button key={l.id} type="button" className="chip" aria-pressed={lens === l.id} onClick={() => setLens(l.id)}>{l.label}</button>
          ))}
        </div>
        <button type="button" className="btn no-print mt-6 needs-js" onClick={() => window.print()}>Print or save as PDF</button>
      </header>

      <section aria-labelledby="r-summary">
        <h2 id="r-summary">Summary</h2>
        <p>{lp.summary ?? profile.bio}</p>
      </section>

      {groups.map((g) => (
        <section key={g.group} aria-label={g.group}>
          <h2>{g.group}</h2>
          {g.rows.map((r) => (
            <div key={`${r.role}-${r.org}`} className="resume-row">
              <span><strong className="font-semibold">{r.role}</strong>, {r.org}</span>
              <span className="tabular">{r.when}</span>
              <span className="muted">{r.detail}</span>
            </div>
          ))}
        </section>
      ))}

      {items.length > 0 && (
        <section aria-labelledby="r-work">
          <h2 id="r-work">Selected case studies</h2>
          {items.map((w) => (
            <div key={w.id} className="resume-row">
              <span><strong className="font-semibold">{w.title}</strong></span>
              <span className="muted">{w.meta.kind}</span>
              <span className="muted">{w.impact}</span>
            </div>
          ))}
        </section>
      )}

      <section aria-labelledby="r-skills">
        <h2 id="r-skills">What I bring</h2>
        <p>{(lp.capabilities ?? profile.capabilities).join(' · ')}</p>
      </section>
    </main>
  );
};

export default Resume;
