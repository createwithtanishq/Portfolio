import React from 'react';
import { profile, statSources } from '../data/profile';
import Drawing from './Drawing';
import TLink from './TLink';

/*
  Sheet 01. Who (the name), what (the lead), why look further (four numbers, each with its source),
  and three ways in (the strongest case study, the résumé, an email). The drawing beside it is the
  practice in one picture; every beam is a link. No WebGL here, so the first screen is fast everywhere.
*/
const Hero = () => (
  <section className="hero-a page-x" aria-labelledby="hero-title">
    <div className="hero-a-copy">
      <p className="sheet-label" data-load style={{ '--d': '80ms' }}>
        <span>Sheet 01 · Index</span>
        <span className="hero-a-status"><span className="hero-dot" aria-hidden="true" />{profile.status}<span className="muted"> · {profile.statusWhere}</span></span>
      </p>
      <h1 id="hero-title" className="hero-a-name">{profile.name}</h1>
      <p className="hero-a-claim" data-load style={{ '--d': '220ms' }}>Systems that work.</p>
      <p className="hero-a-lead" data-load style={{ '--d': '340ms' }}>
        I design and run the systems behind live events, creator campaigns and digital products: a 24-hour game jam
        for 107 students, tournament systems, and working prototypes for banking, healthcare and logistics.
      </p>
      <div className="hero-a-actions" data-load style={{ '--d': '420ms' }}>
        <TLink to="/project/9" className="btn">Start with Hackabury 2026 <span className="arrow" aria-hidden="true">→</span></TLink>
        <TLink to="/resume" className="link">Résumé</TLink>
        <a className="link" href={profile.mailto}>Email</a>
      </div>
      <dl className="hero-a-proof" data-load style={{ '--d': '500ms' }}>
        {profile.stats.map((s) => {
          const src = statSources[s.value];
          return (
            <div key={s.value} className="proof-cell">
              <dt className="proof-value">{s.value}</dt>
              <dd className="proof-label">
                {s.label}
                {src && (src.href
                  ? <a className="proof-src" href={src.href}>Source: {src.label}</a>
                  : <span className="proof-src">{src.label}</span>)}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
    <div className="hero-a-drawing" data-load style={{ '--d': '160ms' }}>
      <Drawing />
    </div>
  </section>
);

export default Hero;
