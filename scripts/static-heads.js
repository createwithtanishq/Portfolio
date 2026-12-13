/*
  After the build, writes a small static HTML file for every route with that page's own title, description,
  share image and canonical link, plus sitemap.xml and robots.txt. Link previews (WhatsApp, LinkedIn, X) don't
  run JavaScript, so without this every shared link would show the home page's card. The app itself still boots
  from the same bundle on every page.
*/
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';

export const SITE = 'https://tanishqaryan.netlify.app';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* Search results cut descriptions at about 160 characters; cut at a word instead of mid-word. Visible copy is untouched. */
const clip = (s, n = 158) => (s.length <= n ? s : `${s.slice(0, s.lastIndexOf(' ', n - 1)).replace(/[,;:.\s]+$/, '')}…`);

function headFor(html, { url, title, description: full, image, imageAlt, jsonld, crumbs }) {
  const description = clip(full);
  let out = html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(description)}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(title)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(description)}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`);
  if (image) {
    out = out
      .replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${image}$2`)
      .replace(/(<meta name="twitter:image" content=")[^"]*(")/, `$1${image}$2`)
      .replace(/(<meta property="og:image:alt" content=")[^"]*(")/, `$1${esc(imageAlt ?? title)}$2`);
  }
  const graph = [...(Array.isArray(jsonld) ? jsonld : jsonld ? [jsonld] : [])];
  if (crumbs) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [['Home', `${SITE}/`], ...crumbs].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
    });
  }
  if (graph.length) {
    const data = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph.map((node) => Object.fromEntries(Object.entries(node).filter(([k]) => k !== '@context'))) }).replace(/</g, '\\u003c');
    out = out.replace('</head>', `    <script type="application/ld+json">${data}</script>\n  </head>`);
  }
  return out;
}

export default function staticHeads() {
  let outDir;
  return {
    name: 'static-heads',
    apply: 'build',
    configResolved(c) { outDir = path.resolve(c.root, c.build.outDir); },
    async closeBundle() {
      const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error', configFile: false, plugins: [react()] });
      try {
        const { services } = await vite.ssrLoadModule('/src/data/services.js');
        const { samples } = await vite.ssrLoadModule('/src/data/samples.js');
        const { WORK } = await vite.ssrLoadModule('/src/data/work.js');
        const html = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
        /* Prerender each route's content into its file, so pages read and link without JavaScript. */
        const { render } = await vite.ssrLoadModule('/src/entry-server.jsx');
        const withBody = async (doc, route) => {
          const body = await render(route);
          if (!body.trim()) throw new Error(`Prerender produced no markup for ${route}`);
          /* Security gate: prerendered markup must never carry inline script; the CSP allows scripts from this site only. */
          if (/<script\b/i.test(body)) throw new Error(`Prerender of ${route} contains an inline <script>; refusing to ship it`);
          if (/<div hidden id="S:/.test(body)) throw new Error(`Prerender of ${route} left a suspended boundary; content would be hidden without JavaScript`);
          return doc.replace('<div id="root"></div>', `<div id="root">${body}</div>`);
        };
        const pages = [];

        pages.push({
          route: '/services', title: 'Services and samples · Tanishq Aryan',
          description: `Ten services for any industry, from brand and packaging to events, creator campaigns and AI workflows, with real work and labelled samples.`,
          image: `${SITE}/og/services.jpg`,
          crumbs: [['Services', `${SITE}/services`]],
          jsonld: {
            '@context': 'https://schema.org', '@type': 'ProfessionalService', name: 'Tanishq Aryan', url: `${SITE}/services`,
            areaServed: ['IN', 'Worldwide'], founder: { '@type': 'Person', name: 'Tanishq Aryan' },
            hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Services', itemListElement: services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title, description: s.line } })) },
          },
        });
        for (const s of samples) {
          const svc = services.find((x) => x.id === s.service);
          pages.push({
            route: `/services/samples/${s.id}`,
            /* The basis label stays in the title unless it would push it past what search results show. */
            title: ((full) => (full.length <= 60 ? full : `${s.title} · Tanishq Aryan`))(`${s.title} · ${s.basis === 'real' ? 'From real work' : 'Sample'} · Tanishq Aryan`),
            description: `${s.summary} ${svc ? `Part of ${svc.title.toLowerCase()}.` : ''}`.trim(),
            image: fs.existsSync(path.join(outDir, 'og', 'samples', `${s.id}.jpg`)) ? `${SITE}/og/samples/${s.id}.jpg` : undefined,
            imageAlt: `${s.title}, a work sample by Tanishq Aryan`,
            crumbs: [['Services', `${SITE}/services`], [s.title, `${SITE}/services/samples/${s.id}`]],
          });
        }
        for (const w of WORK) {
          const og = fs.existsSync(path.join(outDir, 'og', `project-${w.id}.jpg`)) ? `${SITE}/og/project-${w.id}.jpg` : undefined;
          const url = `${SITE}/project/${w.id}`;
          const work = { '@type': 'CreativeWork', '@id': `${url}#work`, name: w.title, description: w.description, url, inLanguage: 'en-GB', author: { '@id': `${SITE}/#person` }, ...(og ? { image: og } : {}) };
          /* A shorter search-result title where the full one would be cut off; the page heading keeps the full title. */
          pages.push({ route: `/project/${w.id}`, title: `${w.meta?.seoTitle ?? w.title} · Tanishq Aryan`, description: w.description ?? `Case study: ${w.title}.`, image: og, imageAlt: w.hero?.alt, product: w.meta?.product,
            jsonld: work, crumbs: [[w.title, url]] });
          if (w.meta?.product) pages.push({ route: `/demo/${w.meta.product}`, title: `${w.meta.short} prototype · Tanishq Aryan`, description: `A clickable prototype: ${w.description.charAt(0).toLowerCase()}${w.description.slice(1)}`, image: og, imageAlt: w.hero?.alt, product: w.meta.product,
            crumbs: [[w.title, url], ['Prototype', `${SITE}/demo/${w.meta.product}`]] });
        }
        pages.push({ route: '/privacy', title: 'Privacy notice · Tanishq Aryan', description: 'What this site collects (only what you send through the contact form), why, where it goes, and how to ask for it to be deleted.', crumbs: [['Privacy notice', `${SITE}/privacy`]] });
        pages.push({ route: '/terms', title: 'Terms of use · Tanishq Aryan', description: 'Who runs this site, how its work and samples may be used, and credits for the fonts and code it is built with.', crumbs: [['Terms of use', `${SITE}/terms`]] });
        pages.push({ route: '/resume', title: 'Résumé · Tanishq Aryan', description: 'Esports and creator operations: tournaments, live events and brand campaigns. MA Games Design, Merit.', crumbs: [['Résumé', `${SITE}/resume`]] });

        /* A prototype's styles live in its lazy chunk, which only JavaScript loads. Link them in the page itself so a
           prototype page is styled without JavaScript too (Vite's loader skips a stylesheet that is already linked). */
        const assets = fs.readdirSync(path.join(outDir, 'assets'));
        const cssFor = (prefix) => {
          const f = assets.find((a) => a.startsWith(`${prefix}-`) && a.endsWith('.css'));
          if (!f) throw new Error(`No built stylesheet found for ${prefix}; the prototype page would be unstyled without JavaScript`);
          return `/assets/${f}`;
        };
        const productCss = { relay: 'Relay', resolve: 'Resolve', carepath: 'CarePath' };
        const withStyles = (doc, product) => {
          if (!product) return doc;
          const links = [cssFor('Stage'), cssFor(productCss[product])].map((href) => `<link rel="stylesheet" crossorigin href="${href}">`).join('\n    ');
          return doc.replace('</head>', `    ${links}\n  </head>`);
        };

        for (const p of pages) {
          /* services.html rather than services/index.html: Netlify serves /services from it without adding a trailing-slash redirect. */
          const file = path.join(outDir, `${p.route}.html`);
          fs.mkdirSync(path.dirname(file), { recursive: true });
          fs.writeFileSync(file, await withBody(withStyles(headFor(html, { ...p, url: `${SITE}${p.route}` }), p.product), p.route));
        }

        /* The host serves 404.html, with a 404 status, for any address that has no file. Not indexed, no canonical. */
        const notFound = headFor(html, { url: `${SITE}/404`, title: 'Page not found · Tanishq Aryan', description: 'There is no page at this address.' })
          .replace(/\s*<link rel="canonical" href="[^"]*"\s*\/?>/, '')
          .replace('</head>', '    <meta name="robots" content="noindex">\n  </head>');
        fs.writeFileSync(path.join(outDir, '404.html'), await withBody(notFound, '/this-page-does-not-exist'));

        fs.writeFileSync(path.join(outDir, 'index.html'), await withBody(html, '/'));
        const urls = ['/', ...pages.map((p) => p.route)];
        fs.writeFileSync(path.join(outDir, 'sitemap.xml'),
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
        fs.writeFileSync(path.join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
      } finally {
        await vite.close();
      }
    },
  };
}
