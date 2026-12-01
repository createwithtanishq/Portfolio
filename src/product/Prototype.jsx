import React, { Suspense, lazy } from 'react';

/* Each product prototype loads on its own, only on the pages that show it. */
const PRODUCTS = {
  resolve: lazy(() => import('./resolve/Resolve.jsx')),
  carepath: lazy(() => import('./carepath/CarePath.jsx')),
  relay: lazy(() => import('./relay/Relay.jsx')),
};

export default function ProductPrototype({ product, full = false }) {
  const P = PRODUCTS[product];
  if (!P) return null;
  return (
    <Suspense fallback={<div className="pd pd-loading" aria-busy="true">Loading the prototype…</div>}>
      <P full={full} />
    </Suspense>
  );
}
