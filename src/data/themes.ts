// Research themes. Text is ported from the old research/project pages (projects/R01–R05, Da01–Da04).
// Papers are matched by DOI (from the old "Key publications" lists) and then by a keyword pattern.
import type { Paper } from '../lib/bib';

export interface Theme {
  id: string;
  title: string;
  short: string;
  icon: string;          // tabler icon name (inline SVG lookup in Icon.astro)
  tone: 'amber' | 'violet' | 'blue' | 'red' | 'teal' | 'green';
  tools: string;         // short line under the card title
  summary: string;
  body: string;          // HTML, ported prose
  figures: { src: string; caption: string }[];
  dois: string[];
  pattern: RegExp;
  software: string[];    // ids from software.ts
  explorers?: string[];  // ids from src/content/explorers
  oldPages: string[];    // old projects/*.html ids that redirect here
}

// Entries live in src/content/themes/<id>.json (editable in the web admin at /keystatic).
// `pattern` is stored as a string plus flags and compiled here.
type ThemeFile = Omit<Theme, 'pattern'> & { order: number; pattern: string; patternFlags?: string };
const files = import.meta.glob<ThemeFile>('../content/themes/*.json', { eager: true, import: 'default' });
export const THEMES: Theme[] = Object.values(files).sort((a, b) => a.order - b.order)
  .map(({ order, pattern, patternFlags, ...x }) => ({ ...x, pattern: new RegExp(pattern, patternFlags ?? 'i') }));

export function themesFor(p: Paper): Theme[] {
  const hay = `${p.title} ${p.keywords.join(' ')}`;
  return THEMES.filter((t) =>
    (p.doi && t.dois.some((d) => d.toLowerCase() === p.doi!.toLowerCase())) || t.pattern.test(hay));
}

export function papersFor(t: Theme, papers: Paper[]): Paper[] {
  return papers.filter((p) => themesFor(p).some((x) => x.id === t.id));
}

export const OLD_PAGE_TARGET: Record<string, string> = Object.fromEntries(
  THEMES.flatMap((t) => t.oldPages.map((o) => [o, `/research/${t.id}.html`])),
);
