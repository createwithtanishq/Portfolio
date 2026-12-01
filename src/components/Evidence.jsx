import React from 'react';
import { evidence } from '../data/profile';

/* Screenshots behind the numbers, beside what they prove, with the public source where one exists. */
const Evidence = () => (
  <section id="proof" className="evidence page-x" aria-labelledby="evidence-title">
    <h2 id="evidence-title" className="head" data-reveal>Proof</h2>
    <p className="lead muted evidence-intro" data-reveal style={{ '--i': 1 }}>
      Screenshots of the numbers and brand work above, taken on 1 December 2026.
    </p>
    <ul className="evidence-list">
      {evidence.map((e) => (
        <li key={e.id} id={`proof-${e.id}`} className="evidence-item">
          <div className="evidence-text">
            <p className="evidence-figure">{e.figure}<span>{e.unit}</span></p>
            <h3 className="evidence-name">{e.title}</h3>
            <p className="evidence-note">{e.note}</p>
            {e.source && (
              <p className="evidence-source small muted">
                Source: <a className="link" href={e.source.href} target="_blank" rel="noopener noreferrer">{e.source.label}</a>
              </p>
            )}
          </div>
          <a className="evidence-shot" href={e.img} target="_blank" rel="noopener noreferrer" aria-label={`Open the full screenshot: ${e.title}`}>
            <img src={e.img} alt={e.alt} width={e.w} height={e.h} loading="lazy" decoding="async" />
          </a>
        </li>
      ))}
    </ul>
  </section>
);

export default Evidence;
