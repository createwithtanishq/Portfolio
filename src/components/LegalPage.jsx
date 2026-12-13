import React, { useLayoutEffect } from 'react';
import { privacy, terms, updated } from '../data/legal';
import TLink from './TLink';

const PAGES = { privacy, terms };

/* Privacy notice and terms of use: one plain reading page each, from src/data/legal.js. */
const LegalPage = ({ page }) => {
  const doc = PAGES[page];
  useLayoutEffect(() => {
    document.title = `${doc.title} · Tanishq Aryan`;
  }, [doc]);
  return (
    <main className="case page-x legal">
      <TLink to="/" className="link small muted back-link">Home</TLink>
      <h1 className="case-title mt-8">{doc.title}</h1>
      <p className="lead mt-6 max-w-[52ch]">{doc.intro}</p>
      <p className="legal-updated">Last updated {updated}</p>
      <div className="legal-body">
        {doc.sections.map((s) => (
          <section key={s.h}>
            <h2>{s.h}</h2>
            {s.p.map((t) => <p key={t}>{t}</p>)}
          </section>
        ))}
      </div>
      <p className="legal-other">
        {page === 'privacy' ? <TLink to="/terms" className="link">Terms of use</TLink> : <TLink to="/privacy" className="link">Privacy notice</TLink>}
      </p>
    </main>
  );
};

export default LegalPage;
