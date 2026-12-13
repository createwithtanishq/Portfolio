import React, { Component, Suspense, lazy, useEffect, useRef, useState } from 'react';
import { usePrefs } from '../lib/prefs-context';
import can3D from '../lib/can3d';
import StationArt from './StationArt';

const World = lazy(() => import('../three/World.jsx'));

const mix = (a, b, t) => {
  const pa = a.replace('#', '');
  const pb = b.replace('#', '');
  return `#${[0, 2, 4].map((i) => Math.round(parseInt(pa.slice(i, i + 2), 16) * t + parseInt(pb.slice(i, i + 2), 16) * (1 - t)).toString(16).padStart(2, '0')).join('')}`;
};

/* The world takes its colours from the page tokens, so it follows the light or dark theme. */
const hex = (v, fallback) => (/^#[0-9a-f]{6}$/i.test(v) ? v : fallback);
const readColors = () => {
  if (typeof document === 'undefined') return null;
  const s = getComputedStyle(document.documentElement);
  const bg = hex(s.getPropertyValue('--bg').trim(), '#ece7dc');
  const ink = hex(s.getPropertyValue('--ink').trim(), '#1b2d29');
  const accent = hex(s.getPropertyValue('--signal-fill').trim(), '#b4552f');
  return { bg, ink, accent, floor: mix(ink, bg, 0.035), dim: mix(ink, bg, 0.24) };
};

/* Any error in the 3D chunk or WebGL hands control back to the drawing. */
class Guard extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail?.(); }
  render() { return this.state.failed ? null : this.props.children; }
}

/*
  Progressive enhancement, in three layers:
  1. a line drawing of the station, always present (prerendered, no JavaScript or WebGL needed);
  2. on devices that pass a capability check, the 3D world loads near the viewport and fades in over it;
  3. the world measures its own frame times, lowers its resolution when slow, and if it stays slow, fails
     or loses its WebGL context, it is removed and the drawing remains. Nothing ever leaves an empty box.
*/
export default function SpatialFrame({ station, className = '', compose = 'center' }) {
  const ref = useRef(null);
  const { reduced } = usePrefs();
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  /* Read once at first render; on the build server these come back as "no 3D", so the drawing is prerendered. */
  const [colors] = useState(readColors);
  const [canRender] = useState(can3D);
  const [shadows] = useState(() => typeof window !== 'undefined' && window.matchMedia('(pointer: fine) and (min-width: 900px)').matches);

  useEffect(() => {
    const el = ref.current;
    if (!el || !canRender || failed) return undefined;
    const io = new IntersectionObserver(([entry]) => {
      setNear(entry.isIntersecting);
      if (!entry.isIntersecting) setReady(false);
    }, { rootMargin: '300px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [canRender, failed]);

  const fail = () => { setFailed(true); setReady(false); };
  const live = near && canRender && !failed && colors;

  return (
    <div ref={ref} className={`spatial ${className}`} data-world-ready={ready ? 'true' : 'false'} data-world-failed={failed ? 'true' : undefined} aria-hidden="true">
      <StationArt station={station} className="spatial-art" />
      {live && (
        <Guard onFail={fail}>
          <Suspense fallback={null}>
            <World station={station} motion={!reduced} colors={colors} compose={compose} shadows={shadows}
              onReady={() => setReady(true)} onSlow={fail} />
          </Suspense>
        </Guard>
      )}
    </div>
  );
}
