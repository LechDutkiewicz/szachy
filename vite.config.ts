import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' so the build works under any GitHub Pages path (e.g. /szachy/)
export default defineConfig({
  base: './',
  plugins: [react()],
  worker: { format: 'es' },
});
