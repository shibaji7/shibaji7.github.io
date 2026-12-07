/** @jsxImportSource preact */
import { useMemo, useState, useEffect, useRef } from 'preact/hooks';

export interface PubRow {
  slug: string; title: string; authors: string[]; year: number; venue: string;
  type: string; firstAuthor: boolean; themes: string[]; doi?: string; keywords: string[];
}
interface Props { papers: PubRow[]; themes: { id: string; short: string }[] }

const ME = /chakraborty,\s*s/i;

export default function PubExplorer({ papers, themes }: Props) {
  const [q, setQ] = useState('');
  const [theme, setTheme] = useState('');
  const [first, setFirst] = useState(false);
  const [kind, setKind] = useState('article');
  const [year, setYear] = useState<number | null>(null);
  const chartRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return papers.filter((p) => {
      if (kind && p.type !== kind) return false;
      if (theme && !p.themes.includes(theme)) return false;
      if (first && !p.firstAuthor) return false;
      if (year && p.year !== year) return false;
      const hay = `${p.title} ${p.authors.join(' ')} ${p.venue} ${p.keywords.join(' ')} ${p.year}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [q, theme, first, kind, year, papers]);

  // papers-per-year chart (all filters except year)
  const counts = useMemo(() => {
    const base = papers.filter((p) => (!kind || p.type === kind) && (!theme || p.themes.includes(theme)) && (!first || p.firstAuthor));
    const ys = papers.map((p) => p.year);
    const out: { year: number; n: number; nFirst: number }[] = [];
    for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
      const inYear = base.filter((p) => p.year === y);
      out.push({ year: y, n: inYear.length, nFirst: inYear.filter((p) => p.firstAuthor).length });
    }
    return out;
  }, [papers, kind, theme, first]);

  useEffect(() => {
    let cancelled = false;
    const draw = async () => {
      const Plot = await import('@observablehq/plot');
      if (cancelled || !chartRef.current) return;
      const el = chartRef.current;
      const w = el.clientWidth || 600;
      const css = getComputedStyle(document.documentElement);
      const accent = css.getPropertyValue('--accent').trim() || '#1f56c3';
      const soft = css.getPropertyValue('--border-strong').trim() || '#c3ccd9';
      const rows = counts.flatMap((c) => [
        { year: c.year, role: 'First author', n: c.nFirst },
        { year: c.year, role: 'Co-author', n: c.n - c.nFirst },
      ]);
      const chart = Plot.plot({
        width: w, height: w < 480 ? 150 : 170, marginLeft: 28, marginBottom: 26,
        style: { background: 'transparent', color: 'var(--muted)', fontSize: '11px' },
        x: { label: null, tickFormat: (d: number) => (w < 480 && d % 2 ? '' : String(d)), type: 'band' },
        y: { label: null, grid: true, ticks: 4 },
        color: { domain: ['First author', 'Co-author'], range: [accent, soft], legend: false },
        marks: [
          Plot.barY(rows, { x: 'year', y: 'n', fill: 'role', inset: 1.5, rx: 2, title: (d: any) => `${d.year}: ${d.n} ${d.role.toLowerCase()}`, opacity: (d: any) => (year && d.year !== year ? 0.3 : 1) }),
          Plot.ruleY([0]),
        ],
      });
      chart.querySelectorAll('rect').forEach((r) => {
        r.style.cursor = 'pointer';
        r.addEventListener('click', () => {
          const t = r.querySelector('title')?.textContent ?? '';
          const y = parseInt(t, 10);
          setYear((cur) => (cur === y ? null : y));
        });
      });
      el.replaceChildren(chart);
    };
    draw();
    const onResize = () => draw();
    window.addEventListener('resize', onResize);
    window.addEventListener('themechange', onResize);
    return () => { cancelled = true; window.removeEventListener('resize', onResize); window.removeEventListener('themechange', onResize); };
  }, [counts, year]);

  return (
    <div>
      <div class="pub-controls">
        <input type="search" placeholder="Search titles, authors, journals, keywords" value={q} onInput={(e) => setQ((e.target as HTMLInputElement).value)} aria-label="Search publications" />
        <select value={theme} onChange={(e) => setTheme((e.target as HTMLSelectElement).value)} aria-label="Theme">
          <option value="">All themes</option>
          {themes.map((t) => <option value={t.id}>{t.short}</option>)}
        </select>
        <select value={kind} onChange={(e) => setKind((e.target as HTMLSelectElement).value)} aria-label="Type">
          <option value="article">Journal articles</option>
          <option value="">All types</option>
        </select>
        <label class="toggle"><input type="checkbox" checked={first} onChange={(e) => setFirst((e.target as HTMLInputElement).checked)} /> First author</label>
      </div>
      <div class="pub-chart-wrap">
        <div class="li-meta" style="justify-content:space-between">
          <span><span class="dot" style="background:var(--accent)" /> First author <span class="dot" style="background:var(--border-strong);margin-left:10px" /> Co-author</span>
          <span>{year ? <button class="linkish" onClick={() => setYear(null)}>Showing {year} · clear</button> : 'Click a bar to filter by year'}</span>
        </div>
        <div ref={chartRef} class="pub-chart" aria-label="Papers per year" />
      </div>
      <p class="small muted" aria-live="polite">{filtered.length} of {papers.filter((p) => !kind || p.type === kind).length} shown</p>
      <div class="list">
        {filtered.map((p) => (
          <a class="list-item" href={`/papers/${p.slug}.html`} key={p.slug}>
            <div class="li-title">{p.title}</div>
            <div class="li-meta"><span class="authors">{(p.authors.length > 6 ? [...p.authors.slice(0, 6), 'et al.'] : p.authors).map((a, i) => <>{i > 0 && ', '}<span class={ME.test(a) ? 'me' : undefined}>{a}</span></>)}</span></div>
            <div class="li-meta"><span class="chip plain">{p.venue} · {p.year}</span>{p.firstAuthor && <span class="chip">First author</span>}</div>
          </a>
        ))}
        {filtered.length === 0 && <p class="muted" style="padding:16px 0">No papers match. Try fewer words or clear a filter.</p>}
      </div>
    </div>
  );
}
