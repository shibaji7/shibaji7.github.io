// Explorer catalogue. Status flips to 'live' as each explorer is ported with real data.
export interface Explorer {
  id: string; title: string; summary: string; href: string; icon: string;
  tone: 'amber' | 'violet' | 'blue' | 'red' | 'teal' | 'green';
  status: 'live' | 'planned'; source: string; image?: string;
}


// Entries live in src/content/explorers/<id>.json (editable in the web admin at /keystatic).
const files = import.meta.glob<Explorer & { order: number }>('../content/explorers/*.json', { eager: true, import: 'default' });
export const EXPLORERS: Explorer[] = Object.values(files).sort((a, b) => a.order - b.order).map(({ order, ...x }) => ({ ...x, image: x.image || undefined }));
