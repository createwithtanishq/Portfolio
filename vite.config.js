import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import staticHeads from './scripts/static-heads.js';
import cssIntegrity from './scripts/css-integrity.js';

/*
  Build setup: Tailwind, React, and a step that writes a real HTML head for every route,
  so a shared link to any page previews with its own title, description and image.
*/
export default defineConfig({
  plugins: [tailwindcss(), react(), staticHeads(), cssIntegrity()],
});
