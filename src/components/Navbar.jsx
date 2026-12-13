import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import TLink from './TLink';
import MotionToggle from './MotionToggle';
import ThemeToggle from './ThemeToggle';

const links = [
  { label: 'Work', to: '/#work' },
  { label: 'Experience', to: '/#experience' },
  { label: 'Services', to: '/services' },
  { label: 'About', to: '/#about' },
  { label: 'Résumé', to: '/resume' },
];

/*
  A plain bar: the name, five links, the motion switch and one action.
  On phones the links fold into a Menu button, while Résumé and Contact stay one tap away.
  The menu closes on any navigation, on Escape (focus returns to the button) or from the button.
*/
const Navbar = () => {
  const { pathname, hash } = useLocation();
  const here = pathname + hash;
  const [openAt, setOpenAt] = useState(null);
  const open = openAt === here;
  const button = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpenAt(null);
        button.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="nav">
      <nav aria-label="Primary" className="nav-inner page-x">
        <TLink to="/" className="nav-word">Tanishq Aryan</TLink>
        <div className="nav-links">
          <ul className="m-0 hidden list-none items-center p-0 md:flex" style={{ gap: 'inherit' }}>
            {links.map((l) => (
              <li key={l.label}>
                <TLink to={l.to} className="link link-quiet">{l.label}</TLink>
              </li>
            ))}
          </ul>
          <TLink to="/resume" className="link link-quiet md:hidden">Résumé</TLink>
          <a href="#site-links" className="link link-quiet nav-menu-btn nojs-only md:hidden">Menu</a>
          <button
            ref={button}
            type="button"
            className="link link-quiet nav-menu-btn needs-js md:hidden"
            aria-expanded={open}
            aria-controls="nav-menu"
            onClick={() => setOpenAt(open ? null : here)}
          >
            {open ? 'Close' : 'Menu'}
          </button>
          <div id="nav-menu" className="nav-menu md:hidden" hidden={!open}>
            <ul className="m-0 list-none p-0">
              {links.map((l) => (
                <li key={l.label}>
                  <TLink to={l.to} className="nav-menu-link" onClick={() => setOpenAt(null)}>{l.label}</TLink>
                </li>
              ))}
            </ul>
            <MotionToggle />
            <ThemeToggle />
          </div>
          <span className="hidden lg:inline-flex"><ThemeToggle /></span>
          <span className="hidden lg:inline-flex"><MotionToggle /></span>
          <TLink to="/#contact" className="btn btn-small">Contact</TLink>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
