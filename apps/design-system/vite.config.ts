import { fileURLToPath } from 'node:url';

import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite-plus';

export default defineConfig(({ mode }) => ({
  plugins: [tailwindcss()],
  // next/link reads build-time flags when Storybook runs without Next.js.
  define: { 'process.env': JSON.stringify({ NODE_ENV: mode }) },
  resolve: {
    alias: { '@': fileURLToPath(new URL('../web/src', import.meta.url)) },
    dedupe: ['react', 'react-dom'],
  },
}));
