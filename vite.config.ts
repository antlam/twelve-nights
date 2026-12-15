import { defineConfig } from 'vite';

// Relative paths, so the built site works from a domain's root or a subfolder
// (like GitHub Pages' /twelve-nights/).
export default defineConfig({ base: './' });
