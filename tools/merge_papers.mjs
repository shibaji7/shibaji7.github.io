// Move papers added in the web admin (src/content/papers-inbox/*.json) into assets/pdf/papers.bib.
// Skips entries whose DOI is already in papers.bib. Usage: node tools/merge_papers.mjs
import fs from 'node:fs';
import path from 'node:path';
const BIB = 'assets/pdf/papers.bib', DIR = 'src/content/papers-inbox';
const doiOf = (t) => (t.match(/\bdoi\s*=\s*[{"]\s*(?:https?:\/\/(?:dx\.)?doi\.org\/)?([^}"]+)[}"]/i)?.[1] || '').trim().toLowerCase();
let bib = fs.readFileSync(BIB, 'utf8');
const known = new Set([...bib.matchAll(/\bdoi\s*=\s*[{"]\s*(?:https?:\/\/(?:dx\.)?doi\.org\/)?([^}"]+)[}"]/gi)].map((m) => m[1].trim().toLowerCase()));
let added = 0, skipped = 0;
for (const f of fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => f.endsWith('.json')) : []) {
  const p = path.join(DIR, f);
  const entry = String(JSON.parse(fs.readFileSync(p, 'utf8')).bibtex || '').trim();
  const doi = doiOf(entry);
  if (entry && !(doi && known.has(doi))) { bib = bib.replace(/\s*$/, '\n\n') + entry + '\n'; known.add(doi); added++; } else skipped++;
  fs.unlinkSync(p);
}
fs.writeFileSync(BIB, bib);
console.log(`merged ${added} paper(s) into ${BIB}; ${skipped} skipped (duplicate DOI or empty)`);
