import React, { useId } from 'react';
import { usePrefs } from '../lib/prefs-context';

/* Turns off the 3D travel, reveals and marquee. The operating system's reduce-motion setting always wins. */
const MotionToggle = () => {
  const { motionOff, setMotionOff, osReduce } = usePrefs();
  const off = motionOff || osReduce;
  const noteId = useId();
  /* Stays focusable when the device already reduces motion, and says why it cannot be switched back on. */
  return (
    <>
      <button
        type="button"
        className="nav-toggle needs-js"
        aria-pressed={off}
        aria-disabled={osReduce || undefined}
        aria-describedby={osReduce ? noteId : undefined}
        onClick={() => { if (!osReduce) setMotionOff(!motionOff); }}
      >
        Reduce motion
      </button>
      {osReduce && <span id={noteId} className="sr-only">Your device already asks for reduced motion.</span>}
    </>
  );
};

export default MotionToggle;
