import { createElement, lazy } from 'react';

/*
  Route-level code splitting. Each page below the homepage loads its own chunk. A route can be preloaded
  before the app starts, so a prerendered page is never swapped for a blank loading state.
*/
function lazyRoute(load) {
  let Loaded = null;
  let pending = null;
  const preload = () => (pending ??= load().then((m) => { Loaded = m.default; return Loaded; }));
  const Lazy = lazy(() => preload().then((C) => ({ default: C })));
  const Route = (props) => createElement(Loaded ?? Lazy, props);
  Route.preload = preload;
  return Route;
}

export const ProjectDetails = lazyRoute(() => import('./components/ProjectDetails'));
export const Resume = lazyRoute(() => import('./components/Resume'));
export const ServicesPage = lazyRoute(() => import('./components/ServicesPage'));
export const SamplePage = lazyRoute(() => import('./components/SamplePage'));
export const Demo = lazyRoute(() => import('./components/Demo'));
export const Legal = lazyRoute(() => import('./components/LegalPage'));

/* Load the code for the page at this path; the homepage is already in the main bundle. */
export function preloadRoute(pathname) {
  if (pathname === '/' || pathname === '') return Promise.resolve();
  if (pathname === '/resume') return Resume.preload();
  if (pathname === '/privacy' || pathname === '/terms') return Legal.preload();
  if (pathname === '/services') return ServicesPage.preload();
  if (pathname.startsWith('/services/samples/')) return SamplePage.preload();
  if (pathname.startsWith('/demo/')) return Demo.preload();
  return ProjectDetails.preload();
}
