import React, { useState } from 'react';
import can3D from '../lib/can3d';
import { heroReel, lenses, profile } from '../data/profile';
import { usePrefs } from '../lib/prefs-context';
import SpatialFrame from './SpatialFrame';
import TLink from './TLink';

/*
  The name holds while the world changes beneath it. The chapter buttons move the camera between
  four stations in place, so the hero never holds up the scroll on the way to the work.
*/
const Hero = () => {
  const { reduced, setLens } = usePrefs();
  const [step, setStep] = useState(0);
  const [flat] = useState(() => !can3D());
  const go = setStep;

  const cur = heroReel[step];

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className={`hero-stage${flat ? ' is-flat' : ''}`}>
        <div className="hero-world" data-open>
          <SpatialFrame station={cur.station} compose="hero" className="absolute inset-0" />
        </div>

        <div className="hero-copy">
          <div className="hero-main">
            <p className="hero-status small" data-load style={{ '--d': '200ms' }}>
              <span className="hero-dot" aria-hidden="true" />
              <span>{profile.status}</span>
              <span className="muted">{profile.statusWhere}</span>
            </p>
            <h1 id="hero-title" className="hero-name display">
              <span className="line"><span data-line>{profile.name}</span></span>
            </h1>
            <p className="hero-lead lead" data-load style={{ '--d': '340ms' }}>{profile.lead}</p>
            <div className="hero-actions" data-load style={{ '--d': '460ms' }}>
              <a className="btn" href={profile.mailto}>Email me <span className="arrow" aria-hidden="true">→</span></a>
              <TLink to="/resume" className="link">Read the résumé</TLink>
            </div>
            <div className="hero-lens" data-load style={{ '--d': '520ms' }} role="group" aria-label="What are you hiring for?">
              <span className="small muted">Hiring for</span>
              {lenses.filter((l) => l.id !== 'all').map((l) => (
                <a
                  key={l.id}
                  className="chip"
                  href={`/?for=${l.id}#work`}
                  onClick={(e) => {
                    e.preventDefault();
                    setLens(l.id);
                    document.getElementById('work')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
                  }}
                >
                  {l.label}
                </a>
              ))}
            </div>
          </div>

          <ul className="hero-stats" aria-label="In numbers" data-load style={{ '--d': '520ms' }}>
            {profile.stats.map((s) => (
              <li key={s.value}>
                <strong className="hero-stat-v">{s.value}</strong>
                <span className="hero-stat-l">{s.label}</span>
              </li>
            ))}
          </ul>

          <div className="hero-reel" data-load style={{ '--d': '600ms' }}>
            <p className="hero-caption small" aria-live="polite">
              <span key={step} className="swap-in inline-block">
                {cur.caption}
              </span>
            </p>
            <ul className="hero-steps" aria-label="Chapters">
              {heroReel.map((r, i) => (
                <li key={r.station}>
                  <button type="button" className="hero-step" aria-current={i === step} onClick={() => go(i)}>{r.title}</button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
