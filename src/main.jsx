import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App.jsx';
import { preloadRoute } from './routes';

/*
  Every page ships prerendered HTML (scripts/static-heads.js), so it reads and links without JavaScript.
  When the script runs, it loads this page's code first and then renders over the same markup, so the
  content never blinks out. Global styles load before the app, so component styles build on them.
*/
const container = document.getElementById('root');
const start = () => createRoot(container).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

if (container.hasChildNodes()) preloadRoute(window.location.pathname).then(start, start);
else start();
