// Contact form: validation, bot check, delivery. Used by src/pages/api/contact.ts.
//
// Modes (from the environment, read on the server at request time):
//   test (default): input is validated and the Turnstile check runs if a secret is set; nothing is
//                   sent and nothing is kept. The response says mode "test".
//   live          : CONTACT_MODE=live, CONTACT_TO, CONTACT_FROM and a provider key must all be set.
//                   Provider: Resend (RESEND_API_KEY) or Postmark (POSTMARK_TOKEN).
// Optional: TURNSTILE_SECRET (bot check), NTFY_URL (push "new message" with the topic only).
// Messages are never written to disk or logs; the log line holds the topic and message length.

export const TOPICS = ['Research collaboration', 'Model runs and data', 'Talks and reviews', 'Students', 'Other'] as const;

export type Env = Record<string, string | undefined>;
export type Fields = { name: string; email: string; affiliation: string; topic: string; message: string; website: string; token: string };
export type Result = { ok: true; mode: 'test' | 'live'; delivered: boolean } | { ok: false; status: number; error: string; field?: string };

const LIMITS = { name: 120, email: 200, affiliation: 200, message: 5000 };
const EMAIL = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[A-Za-z]{2,}$/;

export function readFields(f: FormData | Record<string, unknown>): Fields {
  const get = (k: string) => {
    const v = f instanceof FormData ? f.get(k) : (f as Record<string, unknown>)[k];
    return typeof v === 'string' ? v.trim() : '';
  };
  return {
    name: get('name'), email: get('email'), affiliation: get('affiliation'), topic: get('topic'),
    message: get('message').replace(/\r\n/g, '\n'), website: get('website'), token: get('cf-turnstile-response'),
  };
}

export function validate(x: Fields): Result | null {
  const bad = (field: string, error: string): Result => ({ ok: false, status: 422, field, error });
  if (!x.name) return bad('name', 'Please give your name.');
  if (x.name.length > LIMITS.name) return bad('name', `Name: at most ${LIMITS.name} characters.`);
  if (!EMAIL.test(x.email) || x.email.length > LIMITS.email) return bad('email', 'Please give an email address I can reply to.');
  if (x.affiliation.length > LIMITS.affiliation) return bad('affiliation', `Affiliation: at most ${LIMITS.affiliation} characters.`);
  if (!(TOPICS as readonly string[]).includes(x.topic)) return bad('topic', 'Please choose a topic.');
  if (x.message.length < 20) return bad('message', 'Please write a little more (at least 20 characters).');
  if (x.message.length > LIMITS.message) return bad('message', `Message: at most ${LIMITS.message} characters.`);
  return null;
}

export const mode = (env: Env): 'test' | 'live' => (env.CONTACT_MODE === 'live' ? 'live' : 'test');

/** Per-address limit, in memory (one website process). */
export function makeLimiter(max = 5, windowMs = 3600_000) {
  const hits = new Map<string, number[]>();
  return (ip: string, now = Date.now()) => {
    const h = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
    if (h.length >= max) { hits.set(ip, h); return false; }
    h.push(now); hits.set(ip, h);
    if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
    return true;
  };
}

type Fetch = typeof fetch;

export async function turnstileOk(token: string, ip: string, env: Env, f: Fetch = fetch): Promise<boolean> {
  if (!env.TURNSTILE_SECRET) return mode(env) === 'test'; // live mode requires the check
  if (!token) return false;
  try {
    const r = await f('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(8000),
    });
    return Boolean(((await r.json()) as { success?: boolean }).success);
  } catch {
    return false;
  }
}

export function compose(x: Fields) {
  const subject = `[Website] ${x.topic}: ${x.name}`.slice(0, 150);
  const text = [
    `From: ${x.name} <${x.email}>`,
    x.affiliation ? `Affiliation: ${x.affiliation}` : null,
    `Topic: ${x.topic}`,
    '',
    x.message,
    '',
    '-- Sent from the contact form on shibajichakraborty.science. Reply to answer the sender.',
  ].filter((l) => l !== null).join('\n');
  return { subject, text };
}

export async function deliver(x: Fields, env: Env, f: Fetch = fetch): Promise<void> {
  const { subject, text } = compose(x);
  const to = env.CONTACT_TO!, from = env.CONTACT_FROM!;
  let r: Response;
  if (env.RESEND_API_KEY) {
    r = await f('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [to], reply_to: x.email, subject, text }),
      signal: AbortSignal.timeout(10_000),
    });
  } else if (env.POSTMARK_TOKEN) {
    r = await f('https://api.postmarkapp.com/email', {
      method: 'POST',
      headers: { 'X-Postmark-Server-Token': env.POSTMARK_TOKEN, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ From: from, To: to, ReplyTo: x.email, Subject: subject, TextBody: text, MessageStream: 'outbound' }),
      signal: AbortSignal.timeout(10_000),
    });
  } else {
    throw new Error('no email provider configured');
  }
  if (!r.ok) throw new Error(`email provider answered HTTP ${r.status}`);
}

export async function notify(x: Fields, env: Env, f: Fetch = fetch): Promise<void> {
  if (!env.NTFY_URL) return;
  try {
    await f(env.NTFY_URL, { method: 'POST', headers: { Title: 'New contact message' }, body: `Topic: ${x.topic}`, signal: AbortSignal.timeout(5000) });
  } catch { /* a missed push must not fail the form */ }
}

export function liveReady(env: Env): string | null {
  if (!env.CONTACT_TO || !env.CONTACT_FROM) return 'CONTACT_TO and CONTACT_FROM';
  if (!env.RESEND_API_KEY && !env.POSTMARK_TOKEN) return 'RESEND_API_KEY or POSTMARK_TOKEN';
  if (!env.TURNSTILE_SECRET) return 'TURNSTILE_SECRET';
  return null;
}

/** The whole request, minus HTTP plumbing. */
export async function handle(x: Fields, ip: string, env: Env, allow: (ip: string) => boolean, f: Fetch = fetch): Promise<Result> {
  if (x.website) return { ok: true, mode: mode(env), delivered: false }; // honeypot filled: a bot; look successful, do nothing
  const invalid = validate(x);
  if (invalid) return invalid;
  if (!allow(ip)) return { ok: false, status: 429, error: 'Too many messages from this address. Please try again in an hour.' };
  const missing = mode(env) === 'live' ? liveReady(env) : null;
  if (missing) {
    console.error(`[contact] live mode but ${missing} not set`);
    return { ok: false, status: 503, error: 'The form is not set up yet. Please use the links on this page instead.' };
  }
  if (!(await turnstileOk(x.token, ip, env, f))) return { ok: false, status: 403, error: 'The bot check did not pass. Please reload the page and try again.' };
  if (mode(env) === 'test') {
    console.log(`[contact] test mode: topic="${x.topic}" message_chars=${x.message.length} (not sent)`);
    return { ok: true, mode: 'test', delivered: false };
  }
  try {
    await deliver(x, env, f);
  } catch (e) {
    console.error(`[contact] delivery failed: ${(e as Error).message}`);
    return { ok: false, status: 502, error: 'The message could not be sent just now. Please try again later.' };
  }
  await notify(x, env, f);
  console.log(`[contact] sent: topic="${x.topic}" message_chars=${x.message.length}`);
  return { ok: true, mode: 'live', delivered: true };
}
