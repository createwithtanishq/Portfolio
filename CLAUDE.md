# Working on this portfolio

The public site recruiters and clients see. Keep it truthful and keep private material out.

## Rules
- Never invent clients, users, interviews, metrics, test results or employment. Concepts and fictional data are labelled as such on the page.
- Treat this repository as shareable even while it is private. Decision logs, research notes, critique, prompts and hand-off files stay in the private workspace, never in this repo or in `dist/`.
- No AI-generated images. Illustrations and samples are hand-built (SVG, CSS, code).
- Ask before merging to `main`: Netlify deploys `main` straight to the live site. Use a branch and a draft PR for previews.

## Stack and commands
React 19, Vite 8, Tailwind 4, React Three Fiber. `npm run dev`, `npm run build`, `npm run lint`, `npm test`.

## Where things live
- Case-study summaries: `src/data/portfolioData.js`; full case-study bodies (HTML): `src/data/caseBodies.js`, loaded only on case-study pages. Labels, filters and 3D stations: `workMeta` in `src/data/profile.js`; headline-number sources: `statSources` there.
- Drawing 01 and project glyphs: `src/components/Drawing.jsx`, with the disciplines each case study rests on in `src/data/practice.js`.
- Product concepts: `src/product/<name>/` with `model.js` (rules, tested, plus `model.regression.test.js`), the UI component and its CSS. Tokens in the CSS match the Figma variables by name.
- Routes are code-split in `src/routes.js`; `src/entry-server.jsx` renders a route to HTML for the build.
- `scripts/static-heads.js` prerenders every route into its own HTML file with its own head (and links a prototype's CSS), writes `404.html`, the sitemap and robots.txt. It fails the build if a page would carry an inline script or hidden suspended content.
- `scripts/css-integrity.js` fails the build if any class in `src/index.css` is missing from the shipped CSS.
- `src/security/security.test.js` pins the CSP and security headers in `public/_headers`. There is no catch-all rewrite in `public/_redirects`: unknown addresses get `404.html` with a 404 status.
