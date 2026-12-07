// Compare the browser sun-position code (src/lib/solar.ts) with XRAP's NOAA SZA.
// Usage: node tools/explorers/check_solar.mjs < xrap_sza.json   (from the python one-liner in the commit)
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../../src/lib/solar.ts', import.meta.url), 'utf8')
  .replace(/export /g, '').replace(/: \[number, number\]/g, '').replace(/\(d: Date\)/, '(d)')
  .replace(/\(lat: number, lon: number, ss\)/, '(lat, lon, ss)').replace(/: number/g, '');
const { subsolar, szaFrom } = new Function(src + '; return { subsolar, szaFrom };')();
const rows = JSON.parse(readFileSync(0, 'utf8'));
let worst = 0;
for (const r of rows) { const d = Math.abs(szaFrom(r.lat, r.lon, subsolar(new Date(r.t))) - r.sza); if (d > worst) worst = d; }
console.log(`${rows.length} points, max |SZA difference| = ${worst.toFixed(3)} deg`);
