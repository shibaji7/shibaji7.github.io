/** @jsxImportSource preact */
import { useEffect, useMemo, useState } from 'preact/hooks';
import { useTimeline, blend, lerpArr } from '../lib/useTimeline';

interface Data {
  event: string; freq_mhz: number; alts_km: number[]; times: string[]; flux_wm2: number[];
  log10_ne_m3: number[][]; log10_nu_s1: Record<string, number[][]>;
  kappa_db_km: Record<string, number[][]>; beta_db: Record<string, number[]>;
  provenance: Record<string, string>;
}

const FORMS: { id: string; label: string; nu: string; color: string }[] = [
  { id: 'ah_sn', label: 'AH + Schunk–Nagy', nu: 'nu_sn', color: '#1f56c3' },
  { id: 'ah_cc', label: 'AH + Chapman–Cowling', nu: 'nu_av_cc', color: '#bb3754' },
  { id: 'ah_mb', label: 'AH + Maxwell–Boltzmann', nu: 'nu_av_mb', color: '#0f7a68' },
  { id: 'sw_me', label: 'Sen–Wyller + monoenergetic', nu: 'nu_ft', color: '#d98a1a' },
];
const hhmm = (iso: string) => iso.slice(11, 16);
const flareClass = (fTrue: number) => {
  const f = 0.7 * fTrue; // flare-class scale
  const [c, b] = f >= 1e-4 ? ['X', 1e-4] : f >= 1e-5 ? ['M', 1e-5] : f >= 1e-6 ? ['C', 1e-6] : ['B', 1e-7];
  return `${c}${(Math.floor((f / (b as number)) * 10 + 1e-9) / 10).toFixed(1)}`;
};

// Generic small SVG panel: x values per series, shared altitude axis on y.
function Profile({ title, unit, alts, series, xlog, xmin, xmax }: {
  title: string; unit: string; alts: number[]; xlog?: boolean; xmin: number; xmax: number;
  series: { x: number[]; color: string; dash?: string; width?: number; label?: string }[];
}) {
  const W = 260, H = 300, mL = 38, mR = 10, mT = 8, mB = 34;
  const a0 = alts[0], a1 = alts[alts.length - 1];
  const X = (v: number) => mL + ((v - xmin) / (xmax - xmin)) * (W - mL - mR);
  const Y = (a: number) => mT + (1 - (a - a0) / (a1 - a0)) * (H - mT - mB);
  const xt: number[] = [];
  if (xlog) for (let e = Math.ceil(xmin); e <= Math.floor(xmax); e++) xt.push(e);
  else for (let k = 0; k <= 4; k++) xt.push(xmin + (k * (xmax - xmin)) / 4);
  return (
    <figure class="card dr-panel">
      <figcaption class="small"><b>{title}</b> <span class="muted">{unit}</span></figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title} versus altitude`}>
        {[60, 70, 80, 90, 100, 110, 120].filter((a) => a >= a0 && a <= a1).map((a) => (
          <g><line x1={mL} x2={W - mR} y1={Y(a)} y2={Y(a)} class="grid" /><text x={mL - 5} y={Y(a) + 4} text-anchor="end">{a}</text></g>
        ))}
        {xt.map((v) => <text x={X(v)} y={H - mB + 15} text-anchor="middle">{xlog ? `1e${v}` : +v.toFixed(v < 1 ? 2 : 1)}</text>)}
        <text x={(W + mL) / 2} y={H - 4} text-anchor="middle" class="axis-label">{unit}</text>
        {series.map((s) => (
          <polyline points={s.x.map((v, k) => `${X(Math.max(xmin, Math.min(xmax, v)))},${Y(alts[k])}`).join(' ')}
            fill="none" stroke={s.color} stroke-width={s.width ?? 1.8} stroke-dasharray={s.dash} />
        ))}
      </svg>
    </figure>
  );
}

export default function DRegionExplorer() {
  const [d, setD] = useState<Data | null>(null);
  const { tf, setTf, ti, playing, setPlaying } = useTimeline(d?.times.length ?? 0, 6);
  const setTi = (k: number) => setTf(k);
  const [form, setForm] = useState('ah_sn');
  const [err, setErr] = useState('');

  useEffect(() => {
    fetch('/data/d-region/profiles.json').then((r) => r.json()).then((j: Data) => {
      setD(j); setTi(j.flux_wm2.indexOf(Math.max(...j.flux_wm2)));
    }).catch(() => setErr('Could not load the data file.'));
  }, []);

  const ranges = useMemo(() => {
    if (!d) return null;
    const flat = (a: number[][]) => a.flat();
    const ne = flat(d.log10_ne_m3), nu = Object.values(d.log10_nu_s1).flatMap(flat);
    const kmax = Math.max(...Object.values(d.kappa_db_km).flatMap(flat));
    return {
      ne: [Math.floor(Math.min(...ne)), Math.ceil(Math.max(...ne))],
      nu: [Math.floor(Math.min(...nu)), Math.ceil(Math.max(...nu))],
      k: [0, Math.ceil(kmax * 100) / 100],
    };
  }, [d]);

  if (err) return <p class="muted">{err}</p>;
  if (!d || !ranges) return <div class="fx-skeleton" aria-busy="true">Loading data…</div>;

  const T = d.times.length;
  const f = FORMS.find((x) => x.id === form)!;
  const peak = d.flux_wm2.indexOf(Math.max(...d.flux_wm2));
  const [i0, i1, u] = blend(tf, T);
  const at = (a: number[][]) => lerpArr(a[i0], a[i1], u); // profiles blended between 2-min frames

  // time-series panel (flux + beta)
  const W = 600, H = 200, mL = 50, mR = 80, mT = 12, mB = 32;
  const xs = (k: number) => mL + (k / (T - 1)) * (W - mL - mR);
  const lf = d.flux_wm2.map(Math.log10), lmin = Math.floor(Math.min(...lf)), lmax = Math.ceil(Math.max(...lf));
  const yf = (v: number) => mT + (1 - (Math.log10(v) - lmin) / (lmax - lmin)) * (H - mT - mB);
  const bmax = Math.ceil(Math.max(...Object.values(d.beta_db).flat()) * 2) / 2;
  const yb = (v: number) => mT + (1 - v / bmax) * (H - mT - mB);
  const ticks = d.times.map((t, k) => [k, t] as const).filter(([, t]) => t.slice(14, 16) === '00' || t.slice(14, 16) === '30');
  const seek = (e: MouseEvent) => {
    const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    setPlaying(false); setTi(Math.round(Math.max(0, Math.min(1, (x - mL) / (W - mL - mR))) * (T - 1)));
  };

  return (
    <div class="fx">
      <div class="fx-controls">
        <div class="seg seg-wrap" role="group" aria-label="Dispersion and collision formulation">
          {FORMS.map((x) => (
            <button class={x.id === form ? 'on' : ''} onClick={() => setForm(x.id)}>
              <span class="sw" style={{ background: x.color }} />{x.label}
            </button>
          ))}
        </div>
      </div>

      <div class="card fx-stage">
        <div class="fx-readout">
          <div><span class="muted small">Time</span><b>{hhmm(d.times[ti])} UT</b></div>
          <div><span class="muted small">GOES class</span><b>{flareClass(d.flux_wm2[ti])}</b></div>
          <div><span class="muted small">Column absorption</span><b>{d.beta_db[form][ti].toFixed(2)} dB</b></div>
          <div><span class="muted small">Frequency</span><b>{d.freq_mhz} MHz, vertical</b></div>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} class="dr-ts" onClick={seek as any} role="img" aria-label="X-ray flux and column absorption versus time">
          {Array.from({ length: lmax - lmin + 1 }, (_, k) => lmin + k).map((e) => (
            <g><line x1={mL} x2={W - mR} y1={yf(10 ** e)} y2={yf(10 ** e)} class="grid" /><text x={mL - 6} y={yf(10 ** e) + 4} text-anchor="end">1e{e}</text></g>
          ))}
          {[0, bmax / 2, bmax].map((v) => <text x={W - mR + 6} y={yb(v) + 4}>{v} dB</text>)}
          {ticks.map(([k, t]) => <text x={xs(k)} y={H - 8} text-anchor="middle">{hhmm(t)}</text>)}
          <polyline points={d.flux_wm2.map((v, k) => `${xs(k)},${yf(v)}`).join(' ')} fill="none" class="flux" />
          {FORMS.map((x) => (
            <polyline points={d.beta_db[x.id].map((v, k) => `${xs(k)},${yb(v)}`).join(' ')} fill="none"
              stroke={x.color} stroke-width={x.id === form ? 2.4 : 1.1} opacity={x.id === form ? 1 : 0.55} />
          ))}
          <line x1={xs(tf)} x2={xs(tf)} y1={mT} y2={H - mB} class="cursor" />
        </svg>
        <p class="small muted" style="margin:4px 0 0">Grey: GOES X-ray flux (left axis, W m⁻², log). Coloured: 30 MHz column absorption for each formulation (right axis). Click to jump.</p>
        <div class="fx-play">
          <button class="icon-btn" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause' : 'Play'}>{playing ? '❚❚' : '▶'}</button>
          <input type="range" min={0} max={T - 1} step="any" value={tf} onInput={(e) => { setPlaying(false); setTf(+(e.target as HTMLInputElement).value); }} aria-label="Time" />
          <button class="linkish small" onClick={() => { setPlaying(false); setTi(peak); }}>Flare peak</button>
        </div>
      </div>

      <div class="dr-panels">
        <Profile title="Electron density" unit="m⁻³ (log)" alts={d.alts_km} xlog xmin={ranges.ne[0]} xmax={ranges.ne[1]}
          series={[
            { x: d.log10_ne_m3[0], color: 'var(--muted)', dash: '4 3', width: 1.4 },
            { x: at(d.log10_ne_m3), color: f.color, width: 2.2 },
          ]} />
        <Profile title="Collision frequency" unit="s⁻¹ (log)" alts={d.alts_km} xlog xmin={ranges.nu[0]} xmax={ranges.nu[1]}
          series={FORMS.map((x) => ({ x: at(d.log10_nu_s1[x.nu]), color: x.color, width: x.id === form ? 2.4 : 1.1 }))} />
        <Profile title="Absorption rate" unit="dB/km" alts={d.alts_km} xmin={0} xmax={ranges.k[1]}
          series={[
            { x: d.kappa_db_km[form][0], color: 'var(--muted)', dash: '4 3', width: 1.4 },
            ...FORMS.filter((x) => x.id !== form).map((x) => ({ x: at(d.kappa_db_km[x.id]), color: x.color, width: 1, dash: '2 3' })),
            { x: at(d.kappa_db_km[form]), color: f.color, width: 2.4 },
          ]} />
      </div>
      <p class="small muted">Altitude in km on the vertical axes. Dashed grey = {hhmm(d.times[0])} UT, before the flare. Solid = selected time and formulation.</p>

      <details class="card fx-prov" open>
        <summary><b>Data and code</b></summary>
        <ul class="small">
          <li><b>Event:</b> {d.event}</li>
          <li><b>Model:</b> {d.provenance.code}, version {d.provenance.version}; <code>{d.provenance.function}</code></li>
          <li><b>Chain:</b> {d.provenance.chain}</li>
          <li><b>Background:</b> {d.provenance.background}</li>
          <li><b>Input data:</b> {d.provenance.data}</li>
          <li><b>Reference:</b> {d.provenance.reference}</li>
          <li><b>Regenerate:</b> <code>python {d.provenance.script.split(' ')[0]}</code></li>
        </ul>
      </details>
    </div>
  );
}
