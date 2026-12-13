import { StrictMode } from 'react';
import { prerenderToNodeStream } from 'react-dom/static';
import { StaticRouter } from 'react-router';
import App from './App.jsx';

/* Build-time only: renders one route to HTML, waiting for its lazy chunks, so the page works without JavaScript. */
export async function render(url) {
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>
  );
  let html = '';
  for await (const chunk of prelude) html += chunk;
  return html;
}
