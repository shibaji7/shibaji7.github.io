import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import node from '@astrojs/node';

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
  integrations: [preact(), sitemap(), ...(STATIC_MIRROR ? [prerenderEverything] : [])],
  ...(STATIC_MIRROR ? {} : { adapter: node({ mode: 'standalone' }) }),
});
