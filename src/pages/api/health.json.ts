import type { APIRoute } from 'astro';

// Rendered per request on the server (used by the container health check and uptime monitor).
// In the static mirror build it is pre-built once and reports mode "static".
export const prerender = false;

export const GET: APIRoute = () =>
  new Response(JSON.stringify({
    status: 'ok',
    mode: process.env.STATIC_MIRROR === '1' ? 'static' : 'server',
    version: process.env.GIT_SHA || 'dev',
    time: new Date().toISOString(),
  }), { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
