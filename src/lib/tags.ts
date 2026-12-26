// Colour for an essay tag: the tone of the research theme it belongs to (see src/content/themes/*.json),
// so a tag has the same colour as its theme card on /research.html. Matching ignores case.
// Tags that fit no single theme (e.g. "space weather") stay neutral.
const TONES: Record<string, string[]> = {
  amber: ['flare', 'flares', 'solar flares', 'hf radio', 'hf', 'radio blackout', 'swf', 'absorption', 'd-region', 'xrap', 'raidpy'],
  violet: ['eclipse', 'eclipses', 'solar eclipse'],
  blue: ['tid', 'tids', 'gravity waves', 'superdarn', 'ionosphere', 'hfpytrace', 'skymamba', 'ray tracing'],
  red: ['gic', 'cables', 'submarine cables', 'scubas', 'storm', 'geomagnetic storm', 'geopulse'],
  teal: ['cme', 'sun', 'coronal holes', 'solar features', 'pychips'],
  green: ['python', 'open source', 'geospatial', 'history', 'data', 'data science', 'machine learning', 'ml'],
};

const LOOKUP = new Map(Object.entries(TONES).flatMap(([tone, tags]) => tags.map((t) => [t, tone] as const)));

/** CSS class for a tag chip: `tone-<colour>`, or `plain` for a tag outside the themes. */
export function tagClass(tag: string): string {
  const tone = LOOKUP.get(tag.trim().toLowerCase());
  return tone ? `tone tone-${tone}` : 'plain';
}
