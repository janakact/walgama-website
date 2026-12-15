import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://walgamaayurveda.com',
  integrations: [sitemap()],
  // fetch a page as soon as a visitor hovers or taps towards a link, so the next page opens instantly
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  vite: {
    plugins: [tailwindcss()],
  },
});
