import type { APIRoute } from 'astro';

// /stats.js: loads Umami (cookie-free, self-hosted analytics) when the server has it configured,
// otherwise an empty script. Reading the settings per request keeps the pre-built pages free of
// any analytics id, and analytics off until UMAMI_URL and UMAMI_WEBSITE_ID are set.
// The static mirror does not include this script at all (see layouts/Base.astro).
export const prerender = false;

export const GET: APIRoute = () => {
  const url = process.env.UMAMI_URL?.replace(/\/$/, '');
  const id = process.env.UMAMI_WEBSITE_ID;
  const ok = url && id && /^https?:\/\/[\w.:-]+$/.test(url) && /^[0-9a-f-]{36}$/i.test(id);
  const body = ok
    ? `(function(){var s=document.createElement('script');s.defer=true;s.src=${JSON.stringify(url + '/script.js')};` +
      `s.setAttribute('data-website-id',${JSON.stringify(id)});s.setAttribute('data-do-not-track','true');document.head.appendChild(s);})();\n`
    : '/* analytics off */\n';
  return new Response(body, { headers: { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'public, max-age=300' } });
};
