// Minimal BibTeX reader for assets/pdf/papers.bib (al-folio style).
// Build-time only. Handles nested braces, quoted values, @string macros and common LaTeX escapes.
import fs from 'node:fs';
import path from 'node:path';

export const BIB_PATH = path.resolve('assets/pdf/papers.bib');
// Papers added in the web admin (/keystatic): one JSON file each, { "label", "bibtex" }.
export const INBOX_DIR = path.resolve('src/content/papers-inbox');

export interface Paper {
  key: string;        // original bib key
  slug: string;       // URL-safe id used for /papers/<slug>.html
  type: string;       // article | inproceedings | phdthesis ...
  title: string;
  authors: string[];  // "Chakraborty, S." style, as written
  year: number;
  venue: string;
  volume?: string;
  issue?: string;
  pages?: string;
  doi?: string;
  url?: string;
  pdf?: string;
  abstract?: string;
  keywords: string[];
  selected: boolean;
  note?: string;
  firstAuthor: boolean; // Chakraborty is first author
  raw: string;          // original entry text, for "copy BibTeX"
}

const ME = /chakraborty,\s*s/i;

function delatex(s: string): string {
  return s
    .replace(/\\&/g, '&')
    .replace(/\\%/g, '%')
    .replace(/\\_/g, '_')
    .replace(/\\textemdash\b|---/g, '—')
    .replace(/\\textendash\b|--/g, '–')
    .replace(/\{\\["'`^~=.]\s*\{?([A-Za-z])\}?\}/g, (_m, c) => c)
    .replace(/\\["'`^~=.]\{?([A-Za-z])\}?/g, (_m, c) => c)
    .replace(/\$([^$]*)\$/g, '$1')
    .replace(/\\[a-zA-Z]+\s*/g, '')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function readValue(src: string, i: number): [string, number] {
  // returns [value, index after value]
  while (/\s/.test(src[i])) i++;
  if (src[i] === '{') {
    let depth = 0, j = i;
    for (; j < src.length; j++) {
      if (src[j] === '{') depth++;
      else if (src[j] === '}') { depth--; if (depth === 0) break; }
    }
    return [src.slice(i + 1, j), j + 1];
  }
  if (src[i] === '"') {
    let j = i + 1, depth = 0;
    for (; j < src.length; j++) {
      if (src[j] === '{') depth++;
      else if (src[j] === '}') depth--;
      else if (src[j] === '"' && depth === 0) break;
    }
    return [src.slice(i + 1, j), j + 1];
  }
  let j = i;
  while (j < src.length && /[^,}\s]/.test(src[j])) j++;
  return [src.slice(i, j), j];
}

function slugify(key: string, doi?: string): string {
  const base = (doi ? doi.replace(/^10\.\d+\//, '') : key).toLowerCase();
  return base.replace(/https?:\/\/(dx\.)?doi\.org\//, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function parseBib(text: string): Paper[] {
  const strings: Record<string, string> = {};
  const papers: Paper[] = [];
  const re = /@(\w+)\s*\{/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const type = m[1].toLowerCase();
    const start = m.index;
    let i = re.lastIndex;
    // find the matching close brace of the entry
    let depth = 1, j = i;
    for (; j < text.length && depth > 0; j++) {
      if (text[j] === '{') depth++;
      else if (text[j] === '}') depth--;
    }
    const body = text.slice(i, j - 1);
    const raw = text.slice(start, j);
    re.lastIndex = j;
    if (type === 'string') {
      const mm = body.match(/^\s*(\w+)\s*=\s*/);
      if (mm) strings[mm[1].toLowerCase()] = readValue(body, mm[0].length)[0];
      continue;
    }
    if (type === 'comment' || type === 'preamble') continue;
    const comma = body.indexOf(',');
    const key = body.slice(0, comma).trim();
    const fields: Record<string, string> = {};
    let k = comma + 1;
    while (k < body.length) {
      const fm = /\s*([A-Za-z_][\w-]*)\s*=\s*/y;
      fm.lastIndex = k;
      const f = fm.exec(body);
      if (!f) break;
      let [v, next] = readValue(body, fm.lastIndex);
      if (strings[v.toLowerCase()] !== undefined) v = strings[v.toLowerCase()];
      fields[f[1].toLowerCase()] = v.trim();
      k = next;
      while (k < body.length && /[\s,]/.test(body[k])) k++;
    }
    const authors = (fields.author || '').split(/\s+and\s+/i).map((a) => delatex(a.replace(/~/g, ' '))).filter(Boolean);
    const doi = fields.doi?.replace(/^https?:\/\/(dx\.)?doi\.org\//, '').trim() || undefined;
    papers.push({
      key,
      slug: fields.slug || slugify(key, doi)  /* slug = {…} keeps an old page address */,
      type,
      title: delatex(fields.title || key),
      authors,
      year: parseInt(fields.year || '0', 10),
      venue: delatex(fields.journal || fields.booktitle || fields.school || fields.publisher || ''),
      volume: fields.volume,
      issue: /^\d{1,3}$/.test(fields.number || '') ? fields.number : undefined,
      pages: fields.pages ? delatex(fields.pages) : undefined,
      doi,
      url: fields.url || fields.html || (doi ? `https://doi.org/${doi}` : undefined),
      pdf: fields.pdf,
      abstract: fields.abstract ? delatex(fields.abstract) : undefined,
      keywords: (fields.keywords || '').split(/[,;]/).map((s) => delatex(s)).filter(Boolean),
      selected: /true/i.test(fields.selected || ''),
      note: fields.note ? delatex(fields.note) : undefined,
      firstAuthor: authors.length > 0 && ME.test(authors[0]),
      raw: raw.replace(/\n\s*(slug|preview|bibtex_show|selected|dimensions|abbr)\s*=\s*\{[^}]*\},?/gi, ''),
    });
  }
  // de-duplicate slugs
  const seen = new Map<string, number>();
  for (const p of papers) {
    const n = seen.get(p.slug) || 0;
    seen.set(p.slug, n + 1);
    if (n) p.slug = `${p.slug}-${n + 1}`;
  }
  return papers.sort((a, b) => b.year - a.year || a.title.localeCompare(b.title));
}

let cache: Paper[] | null = null;
export function loadPapers(): Paper[] {
  if (!cache) {
    // Inbox entries are appended after papers.bib; a DOI already in papers.bib wins.
    let text = fs.readFileSync(BIB_PATH, 'utf8');
    if (fs.existsSync(INBOX_DIR)) {
      const known = new Set(parseBib(text).map((p) => p.doi?.toLowerCase()).filter(Boolean));
      for (const f of fs.readdirSync(INBOX_DIR).filter((f) => f.endsWith('.json')).sort()) {
        const bib = String(JSON.parse(fs.readFileSync(path.join(INBOX_DIR, f), 'utf8')).bibtex || '');
        const doi = parseBib(bib)[0]?.doi?.toLowerCase();
        if (bib.trim() && !(doi && known.has(doi))) text += '\n' + bib;
      }
    }
    cache = parseBib(text);
  }
  return cache;
}

/** Peer-reviewed journal articles (what the site counts as "papers"). */
export function journalArticles(ps = loadPapers()) {
  return ps.filter((p) => p.type === 'article');
}

/** Short author list with Chakraborty highlighted by the caller. */
export function shortAuthors(p: Paper, max = 6): string[] {
  return p.authors.length > max ? [...p.authors.slice(0, max), 'et al.'] : p.authors;
}

export function isMe(a: string) { return ME.test(a); }
