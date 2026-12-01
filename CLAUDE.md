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
- Case-study content: `src/data/portfolioData.js`; labels, filters and 3D stations: `workMeta` in `src/data/profile.js`.
- Product concepts: `src/product/<name>/` with `model.js` (rules, tested), the UI component and its CSS. Tokens in the CSS match the Figma variables by name.
- `scripts/static-heads.js` writes per-route HTML heads at build time.
