import { defineConfig } from 'vite';
// Relative base, so the build works at a domain root or under /inbetween/.
export default defineConfig({ base: './', build: { chunkSizeWarningLimit: 900 } });
