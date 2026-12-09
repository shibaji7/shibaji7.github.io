/** @jsxImportSource preact */
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { subsolar, szaFrom } from '../lib/solar';

const SWPC = 'https://services.swpc.noaa.gov/json/goes/primary/';
const RANGES = [{ id: '6-hour', label: '6 h' }, { id: '1-day', label: '24 h' }, { id: '3-day', label: '3 days' }];
const FREQS = [5, 10, 20, 30];
const REFRESH_MS = 60_000;

interface Row { time_tag: string; satellite: number; observed_flux: number; energy: string }
interface Flare { begin_time: string; max_time: string; end_time: string | null; max_class: string; satellite: number }
interface Tables { chi_deg: number[]; g_db_per_wm2: number[]; freq_mhz: number[]; f_factor: number[]; provenance: Record<string, string> }

export const flareClass = (f: number) => {
  if (!(f > 0)) return '–';
  const c = f >= 1e-4 ? ['X', 1e-4] : f >= 1e-5 ? ['M', 1e-5] : f >= 1e-6 ? ['C', 1e-6] : f >= 1e-7 ? ['B', 1e-7] : ['A', 1e-8];
  return `${c[0]}${(Math.floor((f / (c[1] as number)) * 10 + 1e-9) / 10).toFixed(1)}`; // NOAA truncates
};
const STOPS: [number, number[]][] = [[0, [40, 11, 84]], [0.25, [101, 21, 110]], [0.5, [187, 55, 84]], [0.75, [249, 142, 9]], [1, [252, 255, 164]]];
function ramp(t: number) {
  t = Math.max(0, Math.min(1, t));
  for (let i = 1; i < STOPS.length; i++) if (t <= STOPS[i][0]) {
    const [t0, a] = STOPS[i - 1], [t1, b] = STOPS[i], u = (t - t0) / (t1 - t0);
    return a.map((v, k) => Math.round(v + u * (b[k] - v)));
  }
  return STOPS[4][1];
}
const interp = (xs: number[], ys: number[], x: number) => {
  if (x <= xs[0]) return ys[0];
  if (x >= xs[xs.length - 1]) return ys[ys.length - 1];
  const dx = xs[1] - xs[0], k = Math.floor((x - xs[0]) / dx), u = (x - xs[k]) / dx;
  return ys[k] + (ys[k + 1] - ys[k]) * u;
};
const hhmm = (d: Date) => d.toISOString().slice(11, 16);
const ago = (ms: number) => { const m = Math.round(ms / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : `${Math.round(m / 60)} h ago`; };

export default function LiveSun() {
  const [range, setRange] = useState('1-day');
  const [rows, setRows] = useState<Row[] | null>(null);
  const [flares, setFlares] = useState<Flare[]>([]);
  const [tables, setTables] = useState<Tables | null>(null);
  const [coast, setCoast] = useState<number[][][]>([]);
  const [freq, setFreq] = useState(10);
  const [now, setNow] = useState(Date.now());
  const [err, setErr] = useState('');
  const [hover, setHover] = useState<number | null>(null);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const m = matchMedia('(max-width: 640px)'), f = () => setNarrow(m.matches);
    f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f);
  }, []);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    Promise.all([fetch('/data/live/xrap_tables.json').then((r) => r.json()), fetch('/data/flare-absorption/coast.json').then((r) => r.json())])
      .then(([t, c]) => { setTables(t); setCoast(c); }).catch(() => {});
  }, []);

  useEffect(() => {
    let alive = true;
    const load = () => {
      if (document.hidden) return;
      Promise.all([fetch(`${SWPC}xrays-${range}.json`, { cache: 'no-store' }).then((r) => r.json()),
                   fetch(`${SWPC}xray-flares-7-day.json`, { cache: 'no-store' }).then((r) => r.json())])
        .then(([x, f]: [Row[], Flare[]]) => { if (alive) { setRows(x); setFlares(f); setErr(''); setNow(Date.now()); } })
        .catch(() => alive && setErr('Could not reach the NOAA SWPC data feed. It will retry in a minute.'));
    };
    load();
    const id = setInterval(load, REFRESH_MS);
    const vis = () => { if (!document.hidden) load(); };
    document.addEventListener('visibilitychange', vis);
    return () => { alive = false; clearInterval(id); document.removeEventListener('visibilitychange', vis); };
  }, [range]);
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 15_000); return () => clearInterval(id); }, []);

  const series = useMemo(() => {
    if (!rows) return null;
    const pick = (band: string) => rows.filter((r) => r.energy === band && r.observed_flux > 0).map((r) => [Date.parse(r.time_tag), r.observed_flux] as [number, number]);
    return { long: pick('0.1-0.8nm'), short: pick('0.05-0.4nm'), sat: rows.length ? rows[rows.length - 1].satellite : 0 };
  }, [rows]);

  const last = series?.long[series.long.length - 1];
  const flux = last?.[1] ?? 0, tLast = last ? new Date(last[0]) : new Date();
  const ss = useMemo(() => subsolar(tLast), [last?.[0]]);
  const A = (chi: number) => tables ? flux * interp(tables.chi_deg, tables.g_db_per_wm2, chi) * interp(tables.freq_mhz, tables.f_factor, freq) : 0;
  // One colour scale for every frequency (top = an X1 flare with the Sun overhead, at 10 MHz), so switching
  // frequency changes the map: lower frequencies absorb more. Scaling by the selected frequency would cancel out.
  const x1Ref = tables ? 1e-4 * tables.g_db_per_wm2[0] * interp(tables.freq_mhz, tables.f_factor, 10) : 1;

  // ── live absorption map ──
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv || !tables || !last) return;
    const draw = () => {
      const w = cv.clientWidth, h = Math.round(w / 2), dpr = window.devicePixelRatio || 1;
      cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + 'px';
      const ctx = cv.getContext('2d')!; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const css = getComputedStyle(document.documentElement);
      ctx.fillStyle = css.getPropertyValue('--surface-2').trim() || '#eef1f6'; ctx.fillRect(0, 0, w, h);
      const NW = 360, NH = 180, img = new ImageData(NW, NH);
      for (let y = 0; y < NH; y++) {
        const lat = 90 - (y + 0.5) * (180 / NH);
        for (let x = 0; x < NW; x++) {
          const lon = -180 + (x + 0.5) * (360 / NW), db = A(szaFrom(lat, lon, ss));
          if (db <= 0) continue;
          const t = Math.sqrt(Math.min(db, x1Ref) / x1Ref), p = (y * NW + x) * 4, [r, g, b] = ramp(t);
          img.data[p] = r; img.data[p + 1] = g; img.data[p + 2] = b; img.data[p + 3] = Math.round(235 * Math.min(1, t / 0.15));
        }
      }
      const off = document.createElement('canvas'); off.width = NW; off.height = NH;
      off.getContext('2d')!.putImageData(img, 0, 0);
      ctx.imageSmoothingEnabled = true; ctx.drawImage(off, 0, 0, w, h);
      const X = (lon: number) => ((lon + 180) / 360) * w, Y = (lat: number) => ((90 - lat) / 180) * h;
      ctx.strokeStyle = css.getPropertyValue('--text-2').trim() || '#44546a'; ctx.globalAlpha = 0.7; ctx.lineWidth = 0.8;
      for (const line of coast) {
        ctx.beginPath();
        line.forEach(([lo, la], k) => { if (k > 0 && Math.abs(lo - line[k - 1][0]) > 180) ctx.moveTo(X(lo), Y(la)); else (k ? ctx.lineTo : ctx.moveTo).call(ctx, X(lo), Y(la)); });
        ctx.stroke();
      }
      ctx.globalAlpha = 1; ctx.strokeStyle = '#f2b24c'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(X(ss[1]), Y(ss[0]), 6, 0, Math.PI * 2); ctx.stroke();
    };
    draw();
    window.addEventListener('resize', draw); window.addEventListener('themechange', draw);
    return () => { window.removeEventListener('resize', draw); window.removeEventListener('themechange', draw); };
  }, [tables, coast, flux, freq, ss[0], ss[1]]);

  if (!series) return err ? <p class="muted">{err}</p> : <div class="fx-skeleton" aria-busy="true">Fetching live GOES data from NOAA…</div>;

  // ── flux chart ──
  const W = 600, H = narrow ? 420 : 230, mL = narrow ? 70 : 48, mR = 30, mT = 10, mB = 26;
  const t0 = series.long[0]?.[0] ?? 0, t1 = series.long[series.long.length - 1]?.[0] ?? 1;
  const all = [...series.long, ...series.short].map((p) => Math.log10(p[1]));
  const lmin = Math.max(-9, Math.floor(Math.min(...all))), lmax = Math.max(-4, Math.ceil(Math.max(...all)));
  const X = (t: number) => mL + ((t - t0) / (t1 - t0 || 1)) * (W - mL - mR);
  const Y = (v: number) => mT + (1 - (Math.log10(Math.max(v, 10 ** lmin)) - lmin) / (lmax - lmin)) * (H - mT - mB);
  const pts = (s: [number, number][]) => s.map(([t, v]) => `${X(t).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
  const spanH = (t1 - t0) / 36e5, stepH = spanH <= 7 ? 1 : spanH <= 25 ? 3 : 12;
  const xt: number[] = []; for (let t = Math.ceil(t0 / (stepH * 36e5)) * stepH * 36e5; t <= t1; t += stepH * 36e5) xt.push(t);
  const classes = [['A', -8], ['B', -7], ['C', -6], ['M', -5], ['X', -4]].filter(([, e]) => (e as number) >= lmin && (e as number) < lmax);
  const hv = hover != null ? series.long[hover] : null;
  const onMove = (e: PointerEvent) => {
    const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
    const t = t0 + (((e.clientX - r.left) / r.width) * W - mL) / (W - mL - mR) * (t1 - t0);
    let k = 0, best = Infinity; series.long.forEach(([tt], i) => { const d = Math.abs(tt - t); if (d < best) { best = d; k = i; } });
    setHover(k);
  };

  const recent = [...flares].sort((a, b) => b.max_time.localeCompare(a.max_time)).slice(0, 8);
  const biggest = flares.reduce<Flare | null>((m, f) => (!m || rank(f.max_class) > rank(m.max_class) ? f : m), null);
  const subDb = A(0);
  const stale = now - (last?.[0] ?? now) > 10 * 60_000;

  return (
    <div class="fx">
      <div class="card fx-stage">
        <div class="fx-readout">
          <div><span class="muted small">GOES-{series.sat} X-ray class now</span><b class="live-class">{flareClass(flux)}</b></div>
          <div><span class="muted small">Latest data</span><b>{hhmm(tLast)} UT</b><span class={stale ? 'small live-stale' : 'small muted'}>{ago(now - tLast.getTime())}</span></div>
          <div><span class="muted small">Largest flare, past 7 days</span><b>{biggest ? biggest.max_class : '–'}</b>{biggest && <span class="small muted">{biggest.max_time.slice(5, 10).replace('-', '/')} {biggest.max_time.slice(11, 16)} UT</span>}</div>
          <div><span class="muted small">{freq} MHz absorption, Sun overhead</span><b>{subDb < 0.05 ? '< 0.1' : subDb.toFixed(1)} dB</b><span class="small muted">XRAP estimate</span></div>
        </div>
        {err && <p class="small live-stale" style="margin:0 0 8px">{err}</p>}
        <div class="fx-controls" style="margin-bottom:6px">
          <div class="seg" role="group" aria-label="Time range">
            {RANGES.map((r) => <button class={r.id === range ? 'on' : ''} onClick={() => { setRange(r.id); setHover(null); }}>{r.label}</button>)}
          </div>
          <span class="small muted live-dot"><i />Live · refreshes every minute</span>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} class="dr-ts live-ts" onPointerMove={onMove as any} onPointerLeave={() => setHover(null)} role="img" aria-label="GOES X-ray flux, live">
          {Array.from({ length: lmax - lmin + 1 }, (_, k) => lmin + k).map((e) => (
            <g><line x1={mL} x2={W - mR} y1={Y(10 ** e)} y2={Y(10 ** e)} class="grid" /><text x={mL - 6} y={Y(10 ** e) + 4} text-anchor="end">1e{e}</text></g>
          ))}
          {classes.map(([c, e]) => <text x={W - mR + 8} y={(Y(10 ** (e as number)) + Y(10 ** ((e as number) + 1))) / 2 + 4} class="live-band">{c}</text>)}
          {xt.map((t) => <text x={X(t)} y={H - 7} text-anchor="middle">{hhmm(new Date(t))}</text>)}
          <polyline points={pts(series.short)} fill="none" stroke="#7b5ea7" stroke-width="1.1" opacity="0.8" />
          <polyline points={pts(series.long)} fill="none" stroke="var(--accent)" stroke-width="1.8" />
          {hv && <g><line x1={X(hv[0])} x2={X(hv[0])} y1={mT} y2={H - mB} class="cursor" /><circle cx={X(hv[0])} cy={Y(hv[1])} r="3.5" fill="var(--accent)" /></g>}
        </svg>
        <p class="small muted" style="margin:4px 0 0">
          {hv ? <><b style="color:var(--text)">{hhmm(new Date(hv[0]))} UT: {flareClass(hv[1])}</b> ({hv[1].toExponential(2)} W m⁻²). </> : null}
          Blue: 0.1–0.8 nm (sets the flare class). Purple: 0.05–0.4 nm. Log scale, UT. Data: NOAA SWPC, GOES primary satellite.
        </p>
      </div>

      <div class="grid grid-2" style="margin-top:16px;align-items:start">
        <figure class="card fx-chart" style="margin:0">
          <figcaption class="small cv-cap"><b>HF absorption now (XRAP)</b> <span class="muted">one-way, vertical, at {hhmm(tLast)} UT</span></figcaption>
          <div class="fx-controls" style="margin:8px 0">
            <div class="seg" role="group" aria-label="Frequency">{FREQS.map((f) => <button class={f === freq ? 'on' : ''} onClick={() => setFreq(f)}>{f} MHz</button>)}</div>
          </div>
          <canvas ref={canvasRef} class="fx-map" aria-label={`Map of estimated ${freq} MHz absorption now`} />
          <div class="fx-legend small"><span class="muted">0</span>
            <span class="bar" style={{ background: `linear-gradient(90deg, ${[0, .25, .5, .75, 1].map((t) => `rgb(${ramp(t).join(',')})`).join(',')})` }} />
            <span class="muted">{x1Ref.toFixed(1)} dB (an X1 flare, Sun overhead, at 10 MHz)</span></div>
          <p class="small muted" style="margin:6px 0 0">Square-root colour scale, the same for every frequency, so a quiet Sun shows a faint map and lower frequencies show more absorption. ◯ = subsolar point.</p>
        </figure>
        <div class="card" style="padding:14px">
          <b class="small">Recent flares</b> <span class="small muted">NOAA SWPC event list, past 7 days</span>
          {recent.length === 0 ? <p class="small muted">No flares listed.</p> : (
            <table class="live-flares small"><thead><tr><th>Peak (UT)</th><th>Class</th><th>Start–end</th></tr></thead>
              <tbody>{recent.map((f) => (
                <tr><td>{f.max_time.slice(5, 10).replace('-', '/')} {f.max_time.slice(11, 16)}</td><td><b class={'cls-' + f.max_class[0]}>{f.max_class}</b></td>
                  <td class="muted">{f.begin_time.slice(11, 16)}–{f.end_time ? f.end_time.slice(11, 16) : 'ongoing'}</td></tr>
              ))}</tbody></table>
          )}
        </div>
      </div>

      <details class="card fx-prov">
        <summary><b>Data and code</b></summary>
        <ul class="small">
          <li><b>Live data:</b> NOAA SWPC GOES X-ray feeds (<code>xrays-*.json</code>, <code>xray-flares-7-day.json</code>), fetched by your browser every minute. The flare class uses the 0.1–0.8 nm <code>observed_flux</code>, which SWPC reports on the flare-class scale. Operational, not science-quality, data.</li>
          <li><b>Model:</b> {tables?.provenance.code}. {tables?.provenance.form}. {tables?.provenance.check}.</li>
          <li><b>Sun position:</b> NOAA general solar-position formulas in the browser; within 0.35° of XRAP's <code>solar_zenith_angle(method='noaa')</code>.</li>
          <li><b>Caveat:</b> a model estimate from the current X-ray flux, not a measurement. XRAP was fit to 30 MHz riometers in Canada; other frequencies and latitudes rely on scaling laws. Polar-cap (proton) absorption is not included.</li>
          <li><b>Reference:</b> {tables?.provenance.reference}</li>
          <li><b>Regenerate the model tables:</b> <code>python tools/explorers/xrap_tables.py</code></li>
        </ul>
      </details>
    </div>
  );
}

function rank(c: string) { const o = 'ABCMX'.indexOf(c[0]); return o * 1000 + parseFloat(c.slice(1)) * 10; }
