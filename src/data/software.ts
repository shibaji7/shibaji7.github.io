// Public software only (clearance = "public" in the SciComm project registry, with a public repository).
// Links were checked to resolve before being added here.
export interface Software {
  id: string;
  name: string;
  tagline: string;
  description: string;
  repo: string;
  docs?: string;
  pypi?: string;
  role: string;           // author / lead developer / contributor
  tags: string[];
  dois: string[];         // papers that describe or use it
  themes: string[];       // theme ids
  note?: string;          // HTML, shown as a notice at the top of the page
  figure?: { src: string; caption: string };
}


// Entries live in src/content/software/<id>.json (editable in the web admin at /keystatic).
const files = import.meta.glob<Software & { order: number }>('../content/software/*.json', { eager: true, import: 'default' });
export const SOFTWARE: Software[] = Object.values(files).sort((a, b) => a.order - b.order).map(({ order, ...x }) => ({
  ...x,
  docs: x.docs || undefined, pypi: x.pypi || undefined,
  figure: x.figure?.src ? x.figure : undefined,
}));
