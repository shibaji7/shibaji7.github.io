import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';

// One place for the public base URL. Change it when the custom domain goes live.
export const SITE_URL = process.env.SITE_URL || 'https://shibaji7.github.io';

export default defineConfig({
  site: SITE_URL,
  // Keep the old URLs: /publications.html, /blog/<slug>.html, ...
  build: { format: 'file' },
  trailingSlash: 'ignore',
  integrations: [preact(), sitemap()],
});
