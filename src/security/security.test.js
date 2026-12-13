/*
  Security regression tests. They lock in the site's browser-side protections so a later change
  (a new library, a visual feature, a pasted case study) cannot quietly weaken them.
*/
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { caseBodies } from '../data/caseBodies.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

function headerBlock(file, pattern) {
  const lines = file.split('\n');
  const start = lines.findIndex((l) => l.trim() === pattern);
  const out = {};
  for (let i = start + 1; i < lines.length && /^\s/.test(lines[i]); i++) {
    const [k, ...v] = lines[i].trim().split(':');
    out[k.trim().toLowerCase()] = v.join(':').trim();
  }
  return out;
}

describe('response headers (public/_headers)', () => {
  const all = headerBlock(read('public/_headers'), '/*');
  const csp = Object.fromEntries(all['content-security-policy'].split(';').map((d) => d.trim()).filter(Boolean)
    .map((d) => [d.split(/\s+/)[0], d.split(/\s+/).slice(1)]));

  it('allows scripts from this site only, with no inline or eval escape hatches', () => {
    expect(csp['script-src']).toEqual(["'self'"]);
    expect(all['content-security-policy']).not.toMatch(/unsafe-eval|unsafe-hashes|\*/);
  });
  it('loads style sheets and <style> elements from this site only (inline style attributes stay allowed for React)', () => {
    expect(csp['style-src-elem']).toEqual(["'self'"]);
  });

  it('blocks plugins, framing, base-tag and form hijacking', () => {
    expect(csp['object-src']).toEqual(["'none'"]);
    expect(csp['frame-ancestors']).toEqual(["'none'"]);
    expect(csp['base-uri']).toEqual(["'self'"]);
    expect(csp['form-action']).toEqual(["'self'"]);
    expect(csp['default-src']).toEqual(["'self'"]);
  });
  it('only lets the page talk to itself and the contact-form service', () => {
    expect(csp['connect-src']).toEqual(["'self'", 'https://formsubmit.co']);
  });
  it('keeps transport and browser hardening headers', () => {
    expect(all['strict-transport-security']).toMatch(/max-age=\d{8,}/);
    expect(all['x-content-type-options']).toBe('nosniff');
    expect(all['x-frame-options']).toBe('DENY');
    expect(all['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(all['permissions-policy']).toMatch(/camera=\(\).*microphone=\(\).*geolocation=\(\)/);
    expect(all['cross-origin-opener-policy']).toBe('same-origin');
  });
});

describe('page shell (index.html)', () => {
  const html = read('index.html');
  it('has no inline executable scripts and no third-party scripts', () => {
    const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];
    for (const [, attrs, body] of scripts) {
      const isData = /type="application\/ld\+json"/.test(attrs);
      if (!isData) expect(body.trim()).toBe('');
      const src = attrs.match(/src="([^"]+)"/)?.[1];
      if (src) expect(src.startsWith('/')).toBe(true);
    }
  });
});

describe('case-study HTML rendered with dangerouslySetInnerHTML', () => {
  const bodies = Object.entries(caseBodies);
  it.each(bodies)('case study %s contains no executable or embedding markup', (_id, body) => {
    expect(body).not.toMatch(/<script|<iframe|<object|<embed|<form|srcdoc=/i);
    expect(body).not.toMatch(/\son[a-z]+\s*=/i);
    expect(body).not.toMatch(/javascript:|data:text\/html|vbscript:/i);
  });
  it.each(bodies)('case study %s opens external links safely, over https', (_id, body) => {
    for (const [tag] of body.matchAll(/<a\b[^>]*>/g)) {
      const href = tag.match(/href="([^"]+)"/)?.[1] || '';
      if (/^https?:/.test(href)) expect(href.startsWith('https://')).toBe(true);
      if (/target="_blank"/.test(tag)) expect(tag).toMatch(/rel="[^"]*noopener/);
    }
  });
});

describe('contact form', () => {
  const src = read('src/components/Contact.jsx');
  it('posts only to the contact service over https and keeps its spam trap', () => {
    const urls = [...src.matchAll(/fetch\(\s*`([^`]+)`/g)].map((m) => m[1]);
    expect(urls.length).toBeGreaterThan(0);
    for (const u of urls) expect(u.startsWith('https://formsubmit.co/')).toBe(true);
    expect(src).toMatch(/_honey/);
  });
});
