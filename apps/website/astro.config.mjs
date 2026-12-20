import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

/**
 * LogoForge Website — Astro Static Configuration.
 *
 * Configured for GitHub Pages (`https://okhan02.github.io/logoforge/`)
 * with zero external runtime dependencies and Tailwind CSS v4.
 */
export default defineConfig({
  output: 'static',
  site: 'https://okhan02.github.io',
  base: process.env.SITE_BASE ?? '/logoforge',
  vite: {
    plugins: [tailwindcss()],
    server: {
      fs: {
        // Allow importing workspace packages (`packages/logo-engine`) from the monorepo root.
        allow: ['../..'],
      },
    },
  },
});
