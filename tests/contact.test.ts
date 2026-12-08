// node --test tests/   (Node 24 runs TypeScript directly)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compose, handle, liveReady, makeLimiter, readFields, validate } from '../src/lib/contact.ts';

const good = { name: 'Ada Lovelace', email: 'ada@example.org', affiliation: 'Analytical Engines', topic: 'Model runs and data', message: 'Could you run SCUBAS for the May 2024 storm on a cable of ours?', website: '', token: 'tok' };
const allowAll = () => true;
const quiet = <T>(fn: () => Promise<T>) => { const l = console.log, e = console.error; console.log = console.error = () => {}; return fn().finally(() => { console.log = l; console.error = e; }); };

type Call = { url: string; init: RequestInit };
const fakeFetch = (answers: Record<string, unknown>, calls: Call[] = []) => (async (url: string, init: RequestInit) => {
  calls.push({ url, init });
  const host = new URL(url).host;
  const a = answers[host] ?? {};
  return new Response(JSON.stringify(a), { status: (a as { status?: number }).status ?? 200 });
}) as unknown as typeof fetch;

test('readFields trims and maps the Turnstile field', () => {
  const f = new FormData();
  f.set('name', '  Ada '); f.set('cf-turnstile-response', 'abc'); f.set('message', 'a\r\nb');
  const x = readFields(f);
  assert.equal(x.name, 'Ada'); assert.equal(x.token, 'abc'); assert.equal(x.message, 'a\nb'); assert.equal(x.email, '');
});

test('validate accepts a good message and names the bad field', () => {
  assert.equal(validate(good), null);
  for (const [k, v] of [['name', ''], ['email', 'not-an-email'], ['topic', 'Spam'], ['message', 'too short'], ['message', 'x'.repeat(5001)], ['name', 'n'.repeat(121)]]) {
    const r = validate({ ...good, [k]: v });
    assert.ok(r && !r.ok && r.field === k, `${k}=${String(v).slice(0, 10)}`);
  }
});

test('honeypot: looks successful, sends nothing', async () => {
  const calls: Call[] = [];
  const r = await handle({ ...good, website: 'http://spam' }, '1.2.3.4', { CONTACT_MODE: 'live' }, allowAll, fakeFetch({}, calls));
  assert.equal(r.ok, true); assert.equal(calls.length, 0);
});

test('test mode: validated, not sent, no network', async () => {
  const calls: Call[] = [];
  const r = await quiet(() => handle(good, '1.2.3.4', {}, allowAll, fakeFetch({}, calls)));
  assert.deepEqual(r, { ok: true, mode: 'test', delivered: false }); assert.equal(calls.length, 0);
});

test('test mode with a Turnstile secret still runs the bot check', async () => {
  const r = await quiet(() => handle(good, '1.2.3.4', { TURNSTILE_SECRET: 's' }, allowAll, fakeFetch({ 'challenges.cloudflare.com': { success: false } })));
  assert.equal(r.ok, false); assert.equal((r as { status: number }).status, 403);
});

test('rate limit: sixth message in an hour is refused', async () => {
  const allow = makeLimiter(5, 3600_000);
  for (let i = 0; i < 5; i++) assert.equal(allow('9.9.9.9', 1000 + i), true);
  assert.equal(allow('9.9.9.9', 2000), false);
  assert.equal(allow('8.8.8.8', 2000), true);
  assert.equal(allow('9.9.9.9', 1000 + 3600_000), true);
});

test('live mode refuses to run half-configured', async () => {
  assert.equal(liveReady({}), 'CONTACT_TO and CONTACT_FROM');
  const r = await quiet(() => handle(good, '1.2.3.4', { CONTACT_MODE: 'live', CONTACT_TO: 'a@b.org', CONTACT_FROM: 'c@d.org' }, allowAll, fakeFetch({})));
  assert.equal((r as { status: number }).status, 503);
});

const LIVE = { CONTACT_MODE: 'live', CONTACT_TO: 'inbox@example.org', CONTACT_FROM: 'Website <no-reply@example.org>', TURNSTILE_SECRET: 's', NTFY_URL: 'https://ntfy.example.org/topic' };

test('live via Resend: Turnstile, email with reply-to, push without personal data', async () => {
  const calls: Call[] = [];
  const r = await quiet(() => handle(good, '1.2.3.4', { ...LIVE, RESEND_API_KEY: 're_x' }, allowAll, fakeFetch({ 'challenges.cloudflare.com': { success: true } }, calls)));
  assert.deepEqual(r, { ok: true, mode: 'live', delivered: true });
  assert.deepEqual(calls.map((c) => new URL(c.url).host), ['challenges.cloudflare.com', 'api.resend.com', 'ntfy.example.org']);
  const mail = JSON.parse(String(calls[1].init.body));
  assert.equal(mail.reply_to, good.email); assert.deepEqual(mail.to, [LIVE.CONTACT_TO]); assert.match(mail.text, /SCUBAS for the May 2024 storm/);
  assert.equal((calls[1].init.headers as Record<string, string>).Authorization, 'Bearer re_x');
  assert.equal(calls[2].init.body, 'Topic: Model runs and data');
  assert.doesNotMatch(String(calls[2].init.body), /ada|Ada/);
});

test('live via Postmark', async () => {
  const calls: Call[] = [];
  const r = await quiet(() => handle(good, '1.2.3.4', { ...LIVE, NTFY_URL: '', POSTMARK_TOKEN: 'pm' }, allowAll, fakeFetch({ 'challenges.cloudflare.com': { success: true } }, calls)));
  assert.equal(r.ok, true);
  const mail = JSON.parse(String(calls[1].init.body));
  assert.equal(new URL(calls[1].url).host, 'api.postmarkapp.com'); assert.equal(mail.ReplyTo, good.email); assert.equal(mail.MessageStream, 'outbound');
});

test('provider error becomes a 502 with no message content in the answer', async () => {
  const r = await quiet(() => handle(good, '1.2.3.4', { ...LIVE, RESEND_API_KEY: 're_x' }, allowAll, fakeFetch({ 'challenges.cloudflare.com': { success: true }, 'api.resend.com': { status: 500 } })));
  assert.equal((r as { status: number }).status, 502); assert.doesNotMatch(JSON.stringify(r), /SCUBAS/);
});

test('compose: subject and body', () => {
  const { subject, text } = compose(good);
  assert.equal(subject, '[Website] Model runs and data: Ada Lovelace');
  assert.match(text, /^From: Ada Lovelace <ada@example.org>\nAffiliation: Analytical Engines\nTopic: Model runs and data\n\n/);
});
