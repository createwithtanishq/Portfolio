import React, { useLayoutEffect } from 'react';
import TLink from './TLink';

/* Any address the site does not have. The build also writes this page to 404.html, which the host serves with a 404 status. */
const NotFound = () => {
  useLayoutEffect(() => {
    document.title = 'Page not found · Tanishq Aryan';
  }, []);
  return (
    <main className="case page-x min-h-[70vh]">
      <p className="sheet-label"><span>Sheet 404 · Not in this set</span></p>
      <h1 className="case-title">Page not found</h1>
      <p className="lead mt-6">There is no page at this address. It may have moved, or the link may have a typo.</p>
      <ul className="mt-10 flex list-none flex-wrap gap-x-8 gap-y-3 p-0">
        <li><TLink to="/" className="btn">Home</TLink></li>
        <li><TLink to="/#work" className="link">Case studies</TLink></li>
        <li><TLink to="/services" className="link">Services</TLink></li>
        <li><TLink to="/resume" className="link">Résumé</TLink></li>
      </ul>
    </main>
  );
};

export default NotFound;
