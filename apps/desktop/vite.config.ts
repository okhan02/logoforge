import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/**
 * Vite configuration for LogoForge Desktop Studio.
 * Uses React and Tailwind CSS v4, and clears out the default `clearScreen`
 * so Tauri / terminal logs remain easy to read.
 */
export default defineConfig({
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    exclude: ['@logoforge/logo-engine'],
  },
  clearScreen: false,
  server: {
    port: 5173,
    strictPort: true,
  },
});
