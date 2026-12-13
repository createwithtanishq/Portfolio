import React, { useState } from 'react';

/* Light ("drawing set") or dark ("night sheet"). The choice is remembered; with no choice, the system decides. */
const systemDark = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches;
const current = () => {
  if (typeof document === 'undefined') return 'light';
  const t = document.documentElement.getAttribute('data-theme');
  return t === 'dark' || t === 'light' ? t : systemDark() ? 'dark' : 'light';
};

const ThemeToggle = () => {
  const [theme, setTheme] = useState(current);
  const next = theme === 'dark' ? 'light' : 'dark';
  /* One fixed name, state in aria-pressed: what you see is what a screen reader or voice control hears. */
  return (
    <button
      type="button"
      className="nav-toggle needs-js"
      aria-pressed={theme === 'dark'}
      onClick={() => {
        document.documentElement.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch { /* storage blocked: applies for this visit */ }
        setTheme(next);
      }}
    >
      Dark theme
    </button>
  );
};

export default ThemeToggle;
