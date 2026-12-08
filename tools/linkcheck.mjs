// Check internal links and #anchors in the built site (dist/). Usage: node tools/linkcheck.mjs dist [--external]
// External mode: HEAD/GET each external URL once; doi.org 403/202 count as OK (publishers block scripts).
import fs from 'node:fs';
import path from 'node:path';

// Default root: dist/client for the server build, dist for the static mirror build.
const arg = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : '';
const root = path.resolve(arg || (fs.existsSync('dist/client') ? 'dist/client' : 'dist'));
const external = process.argv.includes('--external');
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? (f !== 'pagefind' && walk(p)) : p.endsWith('.html') && files.push(p); } })(root);

const ids = new Map();
const getIds = (file) => {
  if (!ids.has(file)) ids.set(file, new Set([...fs.readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  return ids.get(file);
};
const resolve = (from, href) => {
  const [p] = href.split(/[?#]/);
  let target = p.startsWith('/') ? path.join(root, p) : path.join(path.dirname(from), p);
  if (p === '' ) target = from;
  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) target = path.join(target, 'index.html');
  if (!fs.existsSync(target) && fs.existsSync(target + '.html')) target += '.html';
  return target;
};

// Pages rendered on request in the server build (`export const prerender = false`) have no file in
// dist/client; a link to one counts as found when its source page exists.
const onDemand = new Set();
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) { walk(p); continue; }
    if (!/\.(astro|ts)$/.test(f) || f.includes('[')) continue;
    if (!/export const prerender = false/.test(fs.readFileSync(p, 'utf8'))) continue;
    const route = '/' + path.relative('src/pages', p).replace(/\.(astro|ts)$/, '').replace(/\\/g, '/');
    onDemand.add(/\.[a-z]+$/.test(route) ? route : route + '.html'); // stats.js.ts -> /stats.js, contact.astro -> /contact.html
  }
})('src/pages');

let bad = 0; const ext = new Map();
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const href = m[1].replace(/&amp;/g, '&');
    if (/^(mailto:|tel:|javascript:|data:)/.test(href)) continue;
    if (/^https?:\/\//.test(href)) { if (!ext.has(href)) ext.set(href, path.relative(root, f)); continue; }
    if (href.startsWith('//')) continue;
    const t = resolve(f, href);
    if (!fs.existsSync(t) && onDemand.has('/' + path.relative(root, t).replace(/\\/g, '/'))) continue;
    if (!fs.existsSync(t)) { console.log(`MISSING  ${path.relative(root, f)} -> ${href}`); bad++; continue; }
    const hash = href.split('#')[1];
    if (hash && t.endsWith('.html') && !getIds(t).has(decodeURIComponent(hash))) { console.log(`NO-ANCHOR ${path.relative(root, f)} -> ${href}`); bad++; }
  }
}
if (external) {
  for (const [url, from] of ext) {
    if (/fonts\.(googleapis|gstatic)\.com|shibaji7\.github\.io|shibajichakraborty\.science/.test(url)) continue; // own site: covered by the internal check
    let code = 0;
    try { const r = await fetch(url, { method: 'GET', redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0 (linkcheck)' }, signal: AbortSignal.timeout(15000) }); code = r.status; } catch { code = -1; }
    const ok = (code >= 200 && code < 400) || code === 202;
    // 403/429 = publisher blocks scripts (Wiley, Elsevier, ...): report, but do not fail
    if (!ok && [403, 429, 999].includes(code)) console.log(`BLOCKED  ${code} ${url} (check by hand)`);
    else if (!ok) { console.log(`EXTERNAL ${code} ${url} (from ${from})`); bad++; }
  }
}
console.log(`${files.length} pages checked, ${ext.size} external links${external ? ' checked' : ' skipped (use --external)'}, ${bad} problem(s)`);
process.exit(bad ? 1 : 0);
