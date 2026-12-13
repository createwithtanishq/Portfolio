import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';

/*
  Build gate: every class written in src/index.css must reach the shipped stylesheet.
  A single malformed declaration can make the CSS pipeline drop everything after it
  without an error, so the build fails loudly here instead of shipping a half-styled site.
*/
const CLASS_IN_SELECTOR = /(?<![\w-])\.([a-zA-Z][\w-]*)/g;

export function classesInSelectors(css) {
  const found = new Set();
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const line of text.split('\n')) {
    const brace = line.indexOf('{');
    if (brace < 0) continue;
    const selector = line.slice(0, brace);
    if (selector.trim().startsWith('@')) continue;
    if (/^\{\s*\}/.test(line.slice(brace))) continue; // an empty rule is legitimately dropped by the minifier
    for (const m of selector.matchAll(CLASS_IN_SELECTOR)) found.add(m[1]);
  }
  return found;
}

export default function cssIntegrity() {
  let outDir = 'dist';
  let root = process.cwd();
  return {
    name: 'css-integrity',
    apply: 'build',
    configResolved(config) {
      root = config.root;
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const source = readFileSync(path.join(root, 'src/index.css'), 'utf8');
      const assets = path.join(outDir, 'assets');
      const shipped = readdirSync(assets)
        .filter((f) => f.endsWith('.css'))
        .map((f) => readFileSync(path.join(assets, f), 'utf8'))
        .join('\n');
      const missing = [...classesInSelectors(source)].filter((c) => !shipped.includes(`.${c}`));
      if (missing.length) {
        throw new Error(
          `CSS integrity: ${missing.length} class(es) from src/index.css are missing from the built CSS ` +
            `(first: ${missing.slice(0, 8).join(', ')}). A malformed rule probably cut the stylesheet short.`
        );
      }
    },
  };
}
