import React, { useEffect, useState } from 'react';

/* "On this page" for long case studies, built from the section headings. Shown on wide screens only. */
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'section';

function collect(root) {
  const seen = new Set();
  return [...root.querySelectorAll('h3.project-heading')].map((h) => {
    let id = h.id || slug(h.textContent);
    while (seen.has(id)) id += '-2';
    seen.add(id);
    h.id = id;
    return { id, text: h.textContent.trim(), el: h };
  });
}

export default function OnThisPage({ bodyRef, page }) {
  const [state, setState] = useState({ page: null, items: [], active: '' });
  useEffect(() => {
    const root = bodyRef.current;
    if (!root) return undefined;
    const items = collect(root);
    const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setState((s) => ({ ...s, active: e.target.id })); });
    }, { rootMargin: '0px 0px -70% 0px' }) : null;
    items.forEach((i) => io?.observe(i.el));
    const t = setTimeout(() => setState({ page, items: items.map(({ id, text }) => ({ id, text })), active: '' }), 0);
    return () => { clearTimeout(t); io?.disconnect(); };
  }, [bodyRef, page]);
  if (state.page !== page || state.items.length < 4) return null;
  return (
    <nav className="case-toc" aria-label="On this page">
      <p className="case-toc-title">On this page</p>
      <ol>
        {state.items.map((i) => (
          <li key={i.id}><a href={`#${i.id}`} aria-current={state.active === i.id ? 'true' : undefined}>{i.text}</a></li>
        ))}
      </ol>
    </nav>
  );
}
