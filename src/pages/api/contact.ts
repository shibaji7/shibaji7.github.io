import type { APIRoute } from 'astro';
import { handle, makeLimiter, readFields } from '../../lib/contact';

// POST /api/contact: the contact form. Rendered per request on the server; see src/lib/contact.ts
// for modes and settings. Works with JavaScript (JSON answer) and without (redirect back).
export const prerender = false;

const allow = makeLimiter(5, 3600_000);

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || clientAddress || 'unknown';
  const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ ok: false, error: 'Send the form as form data.' }, { status: 400 });
  }
  const r = await handle(readFields(form), ip, process.env, allow);
  if (wantsJson) return Response.json(r, { status: r.ok ? 200 : r.status, headers: { 'cache-control': 'no-store' } });
  const to = r.ok ? `/contact.html?sent=${r.mode}#form` : `/contact.html?error=${encodeURIComponent(r.error)}#form`;
  return new Response(null, { status: 303, headers: { location: to } });
};

export const GET: APIRoute = () => Response.json({ error: 'Use the form at /contact.html' }, { status: 405, headers: { allow: 'POST' } });
