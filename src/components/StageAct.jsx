import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { usePrefs } from '../lib/prefs-context';
import can3D from '../lib/can3d';
import { stageFor } from '../data/stages';
import StationArt from './StationArt';

const StageScene = lazy(() => import('../three/StageScene.jsx'));

/*
  The opening act of a case study: a lit stage pinned to the screen while its captions change with the scroll.
  The captions are ordinary text, so they are there without JavaScript and for screen readers. The 3D scene
  loads only when the stage is near, and only where WebGL runs on a GPU; otherwise, or when motion is reduced,
  the drawn still and the captions are shown in order.
*/
export default function StageAct({ id, station, short }) {
  const stage = stageFor(id);
  const { reduced } = usePrefs();
  const wrap = useRef(null);
  const progress = useRef(reduced ? 1 : 0);
  const [act, setAct] = useState(0);
  const [near, setNear] = useState(false);
  // still → 3d → ready, or back to still if the GPU drops out. The client renders fresh (no hydration), so this can read the browser.
  const [mode, setMode] = useState(() => (can3D() ? '3d' : 'still'));
  const acts = stage?.acts ?? [];

  useEffect(() => {
    const el = wrap.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '600px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduced) {
      progress.current = 1;
      return undefined;
    }
    const el = wrap.current;
    const update = () => {
      const r = el.getBoundingClientRect();
      const run = r.height - window.innerHeight;
      const p = run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : 1;
      progress.current = p;
      const a = Math.min(acts.length - 1, Math.floor(p * acts.length * 0.999));
      setAct((prev) => (prev === a ? prev : a));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [reduced, acts.length]);

  if (!stage) return null;
  const { palette } = stage;
  const show3D = mode !== 'still' && near;

  return (
    <>
    <section
      ref={wrap}
      className={`stage-act${reduced ? ' is-still' : ''}`}
      data-3d={mode === 'ready' ? 'ready' : undefined}
      aria-label={`${short}, in ${acts.length} steps`}
      style={{
        '--acts': acts.length,
        '--st-curtain': palette.curtain,
        '--st-sheen': palette.sheen,
        '--st-spot': palette.spot,
        '--st-floor': palette.floor,
      }}
    >
      <div className="stage-pin">
        <div className="stage-canvas" aria-hidden="true">
          <StationArt station={station} className="stage-still" />
          {show3D && (
            <Suspense fallback={null}>
              <StageScene
                id={id}
                stage={stage}
                progress={progress}
                still={reduced}
                onReady={() => setMode('ready')}
                onLost={() => setMode('still')}
              />
            </Suspense>
          )}
        </div>
        <ol className="stage-acts">
          {acts.map((a, i) => (
            <li key={a.label} data-on={i === act ? '' : undefined}>
              <span className="stage-label">{a.label}</span>
              <p className="stage-line">{a.line}</p>
              <p className="stage-sub">{a.sub}</p>
            </li>
          ))}
        </ol>
        <div className="stage-steps" aria-hidden="true">
          {acts.map((a, i) => <span key={a.label} data-on={i <= act ? '' : undefined} />)}
        </div>
      </div>
    </section>
    {stage.note && <p className="stage-note" style={{ '--st-floor': palette.floor }}>{stage.note}</p>}
    </>
  );
}
