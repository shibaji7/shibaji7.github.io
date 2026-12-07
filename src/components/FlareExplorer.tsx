/** @jsxImportSource preact */
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { useTimeline, blend } from '../lib/useTimeline';

interface Meta {
  event: string; times: string[]; flux_wm2: number[]; peak_index: number;
  lats: number[]; lons: number[]; models: string[]; freqs_mhz: number[];
  files: Record<string, string>; sqrt_k: number; db_cap: number; peak_db: Record<string, number>;
  subsolar: { lat: number[]; lon: number[] };
  provenance: Record<string, string>;
}

const BASE = '/data/flare-absorption/';
// Sequential colour ramp (dark-purple -> orange -> pale yellow), readable on light and dark pages.
const STOPS: [number, [number, number, number]][] = [
  [0.0, [40, 11, 84]], [0.25, [101, 21, 110]], [0.5, [187, 55, 84]], [0.75, [249, 142, 9]], [1.0, [252, 255, 164]],
];
function ramp(t: number): [number, number, number] {
  t = Math.max(0, Math.min(1, t));
  for (let i = 1; i < STOPS.length; i++) {
    if (t <= STOPS[i][0]) {
      const [t0, c0] = STOPS[i - 1], [t1, c1] = STOPS[i];
      const u = (t - t0) / (t1 - t0);
      return [0, 1, 2].map((k) => Math.round(c0[k] + u * (c1[k] - c0[k]))) as [number, number, number];
    }
  }
  return STOPS[STOPS.length - 1][1];
}
const flareClass = (f: number) => {
  const cls = f >= 1e-4 ? ['X', 1e-4] : f >= 1e-5 ? ['M', 1e-5] : f >= 1e-6 ? ['C', 1e-6] : f >= 1e-7 ? ['B', 1e-7] : ['A', 1e-8];
  return `${cls[0]}${(Math.floor((f / (cls[1] as number)) * 10 + 1e-9) / 10).toFixed(1)}`; // NOAA truncates, X9.36 -> X9.3
};
const hhmm = (iso: string) => iso.slice(11, 16);
// Subsolar point from the NOAA general solar-position formulas (declination, equation of time); ~0.1° accuracy.
function subsolar(d: Date): [number, number] {
  const y0 = Date.UTC(d.getUTCFullYear(), 0, 1), days = (d.getTime() - y0) / 864e5;
  const g = (2 * Math.PI / 365) * days;
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const eot = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g)); // minutes
  const utMin = d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60;
  let lon = -(utMin + eot - 720) / 4; lon = ((lon + 540) % 360) - 180;
  return [(decl * 180) / Math.PI, lon];
}
const ll = (lat: number, lon: number) => `${Math.abs(lat)}°${lat >= 0 ? 'N' : 'S'} ${Math.abs(lon)}°${lon >= 0 ? 'E' : 'W'}`;
const niceMax = (v: number) => { const steps = [1, 2, 3, 5, 10, 20, 30, 50, 60, 100, 150, 200]; return steps.find((s) => s >= v) ?? Math.ceil(v); };

export default function FlareExplorer() {
  const [meta, setMeta] = useState<Meta | null>(null);
  const [coast, setCoast] = useState<number[][][]>([]);
  const [model, setModel] = useState('xrap');
  const [freq, setFreq] = useState(10);
  const [cube, setCube] = useState<Uint8Array | null>(null);
  const { tf, setTf, ti, playing, setPlaying } = useTimeline(meta?.times.length ?? 0, 8);
  const setTi = (k: number) => setTf(k);
  const [pick, setPick] = useState<[number, number]>([20, 30]); // lat, lon
  const [err, setErr] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cache = useRef(new Map<string, Uint8Array>());

  useEffect(() => {
    Promise.all([fetch(BASE + 'meta.json').then((r) => r.json()), fetch(BASE + 'coast.json').then((r) => r.json())])
      .then(([m, c]) => { setMeta(m); setCoast(c); setTi(Math.max(0, m.peak_index)); })
      .catch(() => setErr('Could not load the data files.'));
  }, []);

  const key = `${model}_${freq}`;
  useEffect(() => {
    if (!meta) return;
    const hit = cache.current.get(key);
    if (hit) { setCube(hit); return; }
    setCube(null);
    fetch(BASE + meta.files[key]).then((r) => r.arrayBuffer()).then((b) => {
      const a = new Uint8Array(b); cache.current.set(key, a); setCube(a);
    }).catch(() => setErr('Could not load the absorption data.'));
  }, [meta, key]);

  const nLat = meta?.lats.length ?? 0, nLon = meta?.lons.length ?? 0;
  const vmax = meta ? niceMax(Math.min(meta.peak_db[key] ?? 1, meta.db_cap)) : 1;
  const decode = (b: number) => (b / (meta?.sqrt_k ?? 18)) ** 2;
  const cellIdx = (lat: number, lon: number) => {
    if (!meta) return [0, 0];
    const i = meta.lats.reduce((bi, v, k) => (Math.abs(v - lat) < Math.abs(meta.lats[bi] - lat) ? k : bi), 0);
    const j = meta.lons.reduce((bj, v, k) => (Math.abs(v - lon) < Math.abs(meta.lons[bj] - lon) ? k : bj), 0);
    return [i, j];
  };
  const [pi, pj] = cellIdx(pick[0], pick[1]);
  const series = useMemo(() => {
    if (!cube || !meta) return [] as number[];
    return meta.times.map((_, t) => decode(cube[t * nLat * nLon + pi * nLon + pj]));
  }, [cube, meta, pi, pj]);
  const globalMax = useMemo(() => {
    if (!cube || !meta) return 0;
    let m = 0; const o = ti * nLat * nLon;
    for (let k = 0; k < nLat * nLon; k++) if (cube[o + k] > m) m = cube[o + k];
    return decode(m);
  }, [cube, ti, meta]);

  // ── draw map ──
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv || !meta) return;
    const draw = () => {
      const w = cv.clientWidth, h = Math.round(w / 2), dpr = window.devicePixelRatio || 1;
      cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + 'px';
      const ctx = cv.getContext('2d')!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const css = getComputedStyle(document.documentElement);
      ctx.fillStyle = css.getPropertyValue('--surface-2').trim() || '#eef1f6';
      ctx.fillRect(0, 0, w, h);
      if (cube) {
        // Display-only smoothing: bilinear between 4° grid points, linear between 2-min frames.
        const U = 4, OW = nLon * U, OH = nLat * U, N = nLat * nLon, T = meta.times.length;
        const [t0, t1, u] = blend(tf, T), o0 = t0 * N, o1 = t1 * N;
        const lut = new Float32Array(256); for (let k = 0; k < 256; k++) lut[k] = decode(k);
        const val = (i: number, j: number) => {
          const q = i * nLon + ((j % nLon) + nLon) % nLon;
          return lut[cube[o0 + q]] * (1 - u) + lut[cube[o1 + q]] * u;
        };
        const img = new ImageData(OW, OH);
        for (let y = 0; y < OH; y++) {
          const gi = Math.max(0, Math.min(nLat - 1, (nLat - 1) - ((y + 0.5) / U - 0.5))); // north up
          const i0 = Math.min(nLat - 2, Math.floor(gi)), fi = gi - i0;
          for (let x = 0; x < OW; x++) {
            const gj = (x + 0.5) / U - 0.5, j0 = Math.floor(gj), fj = gj - j0;
            const db = (val(i0, j0) * (1 - fj) + val(i0, j0 + 1) * fj) * (1 - fi) + (val(i0 + 1, j0) * (1 - fj) + val(i0 + 1, j0 + 1) * fj) * fi;
            const p = (y * OW + x) * 4;
            if (db < 0.02) continue;
            const [r, g, b] = ramp(Math.sqrt(Math.min(db, vmax) / vmax));
            img.data[p] = r; img.data[p + 1] = g; img.data[p + 2] = b; img.data[p + 3] = Math.round(235 * Math.min(1, db / 0.3));
          }
        }
        const off = document.createElement('canvas'); off.width = OW; off.height = OH;
        off.getContext('2d')!.putImageData(img, 0, 0);
        ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(off, 0, 0, w, h);
      }
      const X = (lon: number) => ((lon + 180) / 360) * w, Y = (lat: number) => ((90 - lat) / 180) * h;
      ctx.strokeStyle = css.getPropertyValue('--text-2').trim() || '#44546a';
      ctx.globalAlpha = 0.7; ctx.lineWidth = 0.8;
      for (const line of coast) {
        ctx.beginPath();
        line.forEach(([lo, la], k) => {
          if (k > 0 && Math.abs(lo - line[k - 1][0]) > 180) ctx.moveTo(X(lo), Y(la)); else (k ? ctx.lineTo : ctx.moveTo).call(ctx, X(lo), Y(la));
        });
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      // subsolar point
      const [s0, s1, su] = blend(tf, meta.times.length);
      const tms = Date.parse(meta.times[s0]) + (Date.parse(meta.times[s1]) - Date.parse(meta.times[s0])) * su;
      const [slat, slon] = subsolar(new Date(tms));
      const sx = X(slon), sy = Y(slat);
      ctx.strokeStyle = '#f2b24c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx, sy, 6, 0, Math.PI * 2); ctx.stroke();
      // picked location
      const px = X(meta.lons[pj]), py = Y(meta.lats[pi]);
      ctx.strokeStyle = css.getPropertyValue('--text').trim() || '#000'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px - 7, py); ctx.lineTo(px + 7, py); ctx.moveTo(px, py - 7); ctx.lineTo(px, py + 7); ctx.stroke();
    };
    draw();
    window.addEventListener('resize', draw); window.addEventListener('themechange', draw);
    return () => { window.removeEventListener('resize', draw); window.removeEventListener('themechange', draw); };
  }, [meta, cube, tf, coast, pi, pj, vmax]);

  const onMap = (e: MouseEvent) => {
    const cv = canvasRef.current!; const r = cv.getBoundingClientRect();
    const lon = ((e.clientX - r.left) / r.width) * 360 - 180, lat = 90 - ((e.clientY - r.top) / r.height) * 180;
    setPick([Math.round(lat), Math.round(lon)]);
  };

  if (err) return <p class="muted">{err}</p>;
  if (!meta) return <div class="fx-skeleton" aria-busy="true">Loading data…</div>;

  const T = meta.times.length;
  const f = meta.flux_wm2[ti];
  const here = series[ti] ?? 0;

  // ── small SVG line charts ──
  const W = 600, H = 170, mL = 48, mR = 24, mT = 12, mB = 30;
  const xs = (k: number) => mL + (k / (T - 1)) * (W - mL - mR);
  const ticks = meta.times.map((t, k) => [k, t] as const).filter(([, t]) => t.slice(14, 16) === '00');
  const lf = meta.flux_wm2.map((v) => Math.log10(v));
  const lmin = Math.floor(Math.min(...lf)), lmax = Math.ceil(Math.max(...lf));
  const yf = (v: number) => mT + (1 - (Math.log10(v) - lmin) / (lmax - lmin)) * (H - mT - mB);
  const sMax = niceMax(Math.max(1, ...series));
  const ys = (v: number) => mT + (1 - v / sMax) * (H - mT - mB);
  const seek = (e: MouseEvent) => {
    const svg = e.currentTarget as SVGSVGElement; const r = svg.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    setTi(Math.round(Math.max(0, Math.min(1, (x - mL) / (W - mL - mR))) * (T - 1)));
  };

  return (
    <div class="fx">
      <div class="fx-controls">
        <div class="seg" role="group" aria-label="Model">
          {meta.models.map((m) => <button class={m === model ? 'on' : ''} onClick={() => setModel(m)}>{m.toUpperCase()}</button>)}
        </div>
        <div class="seg" role="group" aria-label="Frequency">
          {meta.freqs_mhz.map((v) => <button class={v === freq ? 'on' : ''} onClick={() => setFreq(v)}>{v} MHz</button>)}
        </div>
      </div>

      <div class="fx-stage card">
        <div class="fx-readout">
          <div><span class="muted small">Time</span><b>{hhmm(meta.times[ti])} UT</b></div>
          <div><span class="muted small">GOES 0.1–0.8 nm</span><b>{flareClass(f)}</b></div>
          <div><span class="muted small">Max absorption</span><b>{globalMax.toFixed(1)} dB</b></div>
          <div><span class="muted small">At {ll(meta.lats[pi], meta.lons[pj])}</span><b>{here.toFixed(1)} dB</b></div>
        </div>
        <canvas ref={canvasRef} class="fx-map" onClick={onMap as any} aria-label={`Map of ${freq} MHz one-way absorption from the ${model.toUpperCase()} model at ${hhmm(meta.times[ti])} UT`} />
        <div class="fx-legend">
          <span class="small muted">0</span>
          <span class="bar" style={{ background: `linear-gradient(90deg, ${[0, .25, .5, .75, 1].map((t) => `rgb(${ramp(t).join(',')})`).join(',')})` }} />
          <span class="small muted">{vmax}{(meta.peak_db[key] ?? 0) > vmax ? '+' : ''} dB</span>
          <span class="small muted fx-hint">Colour scale is square-root; shading is interpolated between 4° grid points. Click the map to pick a location. ◯ = subsolar point.</span>
        </div>
        <div class="fx-play">
          <button class="icon-btn" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause' : 'Play'}>{playing ? '❚❚' : '▶'}</button>
          <input type="range" min={0} max={T - 1} step="any" value={tf} onInput={(e) => { setPlaying(false); setTf(+(e.target as HTMLInputElement).value); }} aria-label="Time" />
          <button class="linkish small" onClick={() => { setPlaying(false); setTi(meta.peak_index); }}>Flare peak</button>
        </div>
      </div>

      <div class="grid grid-2" style="margin-top:16px">
        <figure class="card fx-chart">
          <figcaption class="small"><b>GOES-15 X-ray flux</b> <span class="muted">W m⁻², log scale. Click to jump.</span></figcaption>
          <svg viewBox={`0 0 ${W} ${H}`} onClick={seek as any} role="img" aria-label="GOES X-ray flux time series">
            {Array.from({ length: lmax - lmin + 1 }, (_, k) => lmin + k).map((e) => (
              <g><line x1={mL} x2={W - mR} y1={yf(10 ** e)} y2={yf(10 ** e)} class="grid" /><text x={mL - 6} y={yf(10 ** e) + 4} text-anchor="end">1e{e}</text></g>
            ))}
            {ticks.map(([k, t]) => <text x={xs(k)} y={H - 6} text-anchor="middle">{hhmm(t)}</text>)}
            <polyline points={meta.flux_wm2.map((v, k) => `${xs(k)},${yf(v)}`).join(' ')} class="line-flux" />
            <line x1={xs(tf)} x2={xs(tf)} y1={mT} y2={H - mB} class="cursor" />
          </svg>
        </figure>
        <figure class="card fx-chart">
          <figcaption class="small"><b>{freq} MHz absorption at {ll(meta.lats[pi], meta.lons[pj])}</b> <span class="muted">dB, {model.toUpperCase()}</span></figcaption>
          <svg viewBox={`0 0 ${W} ${H}`} onClick={seek as any} role="img" aria-label="Absorption time series at the picked location">
            {[0, 0.5, 1].map((u) => (
              <g><line x1={mL} x2={W - mR} y1={ys(u * sMax)} y2={ys(u * sMax)} class="grid" /><text x={mL - 6} y={ys(u * sMax) + 4} text-anchor="end">{+(u * sMax).toFixed(1)}</text></g>
            ))}
            {ticks.map(([k, t]) => <text x={xs(k)} y={H - 6} text-anchor="middle">{hhmm(t)}</text>)}
            {series.length > 0 && <polyline points={series.map((v, k) => `${xs(k)},${ys(v)}`).join(' ')} class="line-abs" />}
            <line x1={xs(tf)} x2={xs(tf)} y1={mT} y2={H - mB} class="cursor" />
          </svg>
        </figure>
      </div>

      <details class="card fx-prov" open>
        <summary><b>Data and code</b></summary>
        <ul class="small">
          <li><b>Event:</b> {meta.event}</li>
          <li><b>Model code:</b> <a href="https://github.com/shibaji7/XRAP">{meta.provenance.code.replace(/ \(.*\)/, '')}</a> at commit <code>{meta.provenance.commit}</code>; {meta.provenance.function}</li>
          <li><b>Solar zenith angle:</b> {meta.provenance.sza}</li>
          <li><b>Input data:</b> {meta.provenance.data}</li>
          <li><b>Grid:</b> {meta.provenance.grid}</li>
          <li><b>Reference:</b> {meta.provenance.xrap_reference}</li>
          <li><b>Regenerate:</b> <code>python {meta.provenance.script.split(' ')[0]}</code></li>
          <li><b>Coastlines:</b> Natural Earth 1:110m (public domain)</li>
        </ul>
      </details>
    </div>
  );
}
