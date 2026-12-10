// Publication lists for the CV pages, from assets/pdf/papers.bib.
import { loadPapers, journalArticles, type Paper } from './bib';

/** Journal articles numbered J1 (oldest) … Jn (newest); returned newest first. */
export function numberedArticles(): { n: number; p: Paper }[] {
  const arts = journalArticles(loadPapers());          // newest first
  return arts.map((p, i) => ({ n: arts.length - i, p }));
}

/** Papers for the given DOIs, in the given order (unknown DOIs are skipped). */
export function selectedPapers(dois: string[]): Paper[] {
  const all = loadPapers();
  return dois
    .map((d) => all.find((p) => p.doi?.toLowerCase() === d.toLowerCase()))
    .filter((p): p is Paper => !!p);
}
