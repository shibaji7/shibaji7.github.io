import { getCollection, type CollectionEntry } from 'astro:content';
import { loadPapers, journalArticles, type Paper } from './bib';
import { SOFTWARE } from '../data/software';

export type Post = CollectionEntry<'writing'>;

export async function getPosts(): Promise<Post[]> {
  const all = await getCollection('writing', (e) => !e.data.draft);
  return all.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export interface NewsItem { date: Date; kind: string; title: string; text: string; href: string; image?: string }

/** Newest posts and updates together, for the home page. */
export async function getNews(n = 3): Promise<NewsItem[]> {
  const posts = (await getPosts()).map((p) => ({ date: p.data.date, kind: 'Post', title: p.data.title, text: p.data.dek, href: `/blog/${p.id}.html`, image: p.data.image }));
  const updates = (await getCollection('updates', (e) => !e.data.hide)).map((u) => ({ ...u.data }));
  return [...posts, ...updates].sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, n);
}

export function readMinutes(body = ''): number {
  const words = body.replace(/<[^>]+>/g, ' ').match(/\w+/g)?.length ?? 0;
  return Math.max(1, Math.ceil(words / 220));
}

export function fmtDate(d: Date, style: 'long' | 'month' = 'long') {
  return d.toLocaleDateString('en-US', style === 'long'
    ? { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }
    : { year: 'numeric', month: 'short', timeZone: 'UTC' });
}

export function stats() {
  const papers = loadPapers();
  return {
    papers: journalArticles(papers).length,
    firstAuthor: journalArticles(papers).filter((p) => p.firstAuthor).length,
    tools: SOFTWARE.length,
  };
}

export function paperByDoi(doi: string): Paper | undefined {
  return loadPapers().find((p) => p.doi?.toLowerCase() === doi.toLowerCase());
}
