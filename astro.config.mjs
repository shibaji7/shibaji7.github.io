import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import node from '@astrojs/node';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';

// One place for the public base URL (custom domain; shibaji7.github.io redirects here).
export const SITE_URL = process.env.SITE_URL || 'https://shibajichakraborty.science';

// Two build targets from one code base:
//   default            -> Node server (hybrid): pages are pre-built unless they set
//                         `export const prerender = false`; those render per request.
//                         Output: dist/client (static files) + dist/server/entry.mjs.
//   STATIC_MIRROR=1    -> plain static site in dist/ (GitHub Pages backup mirror):
//                         every route is pre-built, no server.
const STATIC_MIRROR = process.env.STATIC_MIRROR === '1';

const prerenderEverything = {
  name: 'static-mirror',
  hooks: { 'astro:route:setup': ({ route }) => { route.prerender = true; } },
};

export default defineConfig({
  site: SITE_URL,
  // Keep the old URLs: /publications.html, /blog/<slug>.html, ...
  build: { format: 'file' },
  trailingSlash: 'ignore',
  integrations: [
    // Site components are Preact; React is only for the Keystatic admin UI (server build only).
    preact({ include: ['**/src/components/**'] }),
    sitemap({ filter: (page) => !page.includes('/keystatic') && !page.includes('/api/') }),
    ...(STATIC_MIRROR ? [prerenderEverything] : [react({ include: ['**/node_modules/@keystatic/**'] }), keystatic()]),
  ],
  ...(STATIC_MIRROR ? {} : { adapter: node({ mode: 'standalone' }) }),
  // Behind Caddy the request host comes from Host / X-Forwarded-*; Astro trusts them only for these
  // names. Needed for the contact form's same-origin check and for Astro.url on server pages.
  security: {
    allowedDomains: [
      { hostname: new URL(SITE_URL).hostname, protocol: 'https' },
      { hostname: 'localhost', protocol: 'http' },
    ],
  },
});
