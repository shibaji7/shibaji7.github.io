import type { APIRoute } from 'astro';

// /stats.js: loads Cloudflare Web Analytics (cookie-free; the numbers are in the Cloudflare dashboard)
// when CF_BEACON_TOKEN is set, otherwise an empty script.
//   server version: read per request, so the token can change without a rebuild
//   static mirror:  every route is pre-built, so the token comes from the build environment
//                   (GitHub Actions variable CF_BEACON_TOKEN, see .github/workflows/deploy.yml)
export const prerender = false;

export const GET: APIRoute = () => {
  const token = process.env.CF_BEACON_TOKEN?.trim();
  const ok = token && /^[0-9A-Za-z]{16,64}$/.test(token);
  const body = ok
    ? `(function(){var s=document.createElement('script');s.defer=true;` +
      `s.src='https://static.cloudflareinsights.com/beacon.min.js';` +
      `s.setAttribute('data-cf-beacon',${JSON.stringify(JSON.stringify({ token }))});document.head.appendChild(s);})();\n`
    : '/* analytics off */\n';
  return new Response(body, { headers: { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'public, max-age=300' } });
};
