import { StrictMode } from 'react';
import { prerenderToNodeStream } from 'react-dom/static';
import { StaticRouter } from 'react-router';
import App from './App.jsx';

async function once(url) {
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
    /* Keep every completed boundary inline: React otherwise moves large ones behind an inline reveal script. */
    { progressiveChunkSize: Number.MAX_SAFE_INTEGER }
  );
  let html = '';
  for await (const chunk of prelude) html += chunk;
  return html;
}

/*
  Build-time only: renders one route to HTML so the page works without JavaScript. The first pass loads
  every lazy chunk the route needs; the second renders with all of them resolved, so the markup is complete
  and carries none of React's inline Suspense scripts (which the site's CSP would rightly block).
*/
export async function render(url) {
  await once(url);
  return once(url);
}
