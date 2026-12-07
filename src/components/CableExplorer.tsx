/** @jsxImportSource preact */
import { useEffect, useMemo, useState } from 'preact/hooks';
import { useTimeline, blend, lerp } from '../lib/useTimeline';

const ptsCache = new WeakMap<number[], { key: string; pts: string }>();

interface Section {
  id: string; kind: string; station: string; length_km: number; seawater_m: number;
  from: { lat: number; lon: number }; to: { lat: number; lon: number };
  ex_mv_km: number[]; ey_mv_km: number[]; v: number[];
}
interface Station { name: string; lat: number; lon: number; operator: string; dx_nt: number[]; dy_nt: number[] }
interface Data {
  event: string; times: string[]; v_cable: number[]; v_sections_sum: number[]; u_west: number[]; u_east: number[];
  sections: Section[]; stations: Record<string, Station>; provenance: Record<string, string>;
}

const C = { a: '#1f56c3', b: '#bb3754', c: '#0f7a68', d: '#d98a1a' };
const label = (iso: string) => `${+iso.slice(8, 10)} Mar ${iso.slice(11, 16)}`;
const fmtV = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(Math.round(v))} V`;

// diverging colour for section voltage: blue (negative) → grey → red (positive)
function divColor(v: number, vmax: number) {
  const t = Math.max(-1, Math.min(1, v / vmax));
  const g = [150, 150, 150], hi = t > 0 ? [187, 55, 84] : [31, 86, 195];
  const k = Math.abs(t);
  return `rgb(${g.map((x, i) => Math.round(x + (hi[i] - x) * k)).join(',')})`;
}

function TimeChart({ title, unit, times, ti, series, onSeek, height = 170 }: {
  title: string; unit: string; times: string[]; ti: number; /* fractional */ height?: number; onSeek: (k: number) => void;
  series: { y: number[]; color: string; width?: number; label: string }[];
}) {
  const W = 600, H = height, mL = 60, mR = 10, mT = 10, mB = 26, T = times.length;
  const all = series.flatMap((s) => s.y);
  let lo = Math.min(0, ...all), hi = Math.max(0, ...all);
  const pad = (hi - lo) * 0.06 || 1; lo -= pad; hi += pad;
  const step = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find((s) => (hi - lo) / s <= 5) ?? 1000;
  const yt: number[] = []; for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) yt.push(v);
  const X = (k: number) => mL + (k / (T - 1)) * (W - mL - mR);
  const Y = (v: number) => mT + (1 - (v - lo) / (hi - lo)) * (H - mT - mB);
  const xt = times.map((t, k) => [k, t] as const).filter(([, t]) => t.slice(14, 16) === '00' && +t.slice(11, 13) % 6 === 0);
  const seek = (e: MouseEvent) => {
    const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    onSeek(Math.round(Math.max(0, Math.min(1, (x - mL) / (W - mL - mR))) * (T - 1)));
  };
  return (
    <figure class="card fx-chart cv-chart">
      <figcaption class="small cv-cap"><b>{title}</b> <span class="muted">{unit}</span>
        <span class="cv-keys">{series.map((s) => <span><i style={{ background: s.color }} />{s.label}</span>)}</span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} onClick={seek as any} role="img" aria-label={`${title} versus time`}>
        {yt.map((v) => <g><line x1={mL} x2={W - mR} y1={Y(v)} y2={Y(v)} class="grid" stroke-width={v === 0 ? 1.4 : 1} /><text x={mL - 6} y={Y(v) + 4} text-anchor="end">{v}</text></g>)}
        {xt.map(([k, t]) => <text x={X(k)} y={H - 6} text-anchor="middle">{+t.slice(11, 13) === 0 ? `${+t.slice(8, 10)} Mar` : t.slice(11, 13) + 'h'}</text>)}
        {series.map((s) => {
          const key = `${lo},${hi},${H}`; let c = ptsCache.get(s.y);
          if (!c || c.key !== key) { c = { key, pts: s.y.map((v, k) => `${X(k).toFixed(1)},${Y(v).toFixed(1)}`).join(' ') }; ptsCache.set(s.y, c); }
          return <polyline points={c.pts} fill="none" stroke={s.color} stroke-width={s.width ?? 1.4} />;
        })}
        <line x1={X(ti)} x2={X(ti)} y1={mT} y2={H - mB} class="cursor" />
      </svg>
    </figure>
  );
}

export default function CableExplorer() {
  const [d, setD] = useState<Data | null>(null);
  const [coast, setCoast] = useState<number[][][]>([]);
  const { tf, setTf, ti, playing, setPlaying } = useTimeline(d?.times.length ?? 0, 40);
  const setTi = (k: number) => setTf(k);
  const [sel, setSel] = useState(1);
  const [err, setErr] = useState('');

  useEffect(() => {
    Promise.all([fetch('/data/cable-voltage/tat8_1989.json').then((r) => r.json()), fetch('/data/flare-absorption/coast.json').then((r) => r.json())])
      .then(([j, c]: [Data, number[][][]]) => {
        setD(j); setCoast(c);
        const a = j.v_cable.map(Math.abs), k = a.indexOf(Math.max(...a));
        const sv = j.sections.map((x) => Math.abs(x.v[k]));
        setTi(k); setSel(sv.indexOf(Math.max(...sv)));
      }).catch(() => setErr('Could not load the data file.'));
  }, []);

  const vmax = useMemo(() => d ? Math.max(...d.sections.flatMap((s) => s.v.map(Math.abs))) : 1, [d]);
  if (err) return <p class="muted">{err}</p>;
  if (!d) return <div class="fx-skeleton" aria-busy="true">Loading data…</div>;

  const T = d.times.length, s = d.sections[sel], st = d.stations[s.station];
  const peak = (() => { const a = d.v_cable.map(Math.abs); return a.indexOf(Math.max(...a)); })();
  const seek = (k: number) => { setPlaying(false); setTi(k); };
  const totalKm = d.sections.reduce((a, x) => a + x.length_km, 0);
  const [i0, i1, u] = blend(tf, T);
  const vAt = (x: Section) => lerp(x.v[i0], x.v[i1], u); // map and bars blend between frames

  // map: equirectangular, North Atlantic
  const lon0 = -80, lon1 = 0, lat0 = 33, lat1 = 56;
  const MW = 600, MH = Math.round((MW * (lat1 - lat0)) / ((lon1 - lon0) * Math.cos((44 * Math.PI) / 180)));  // equal scale at 44°N
  const P = (lon: number, lat: number) => [((lon - lon0) / (lon1 - lon0)) * MW, (1 - (lat - lat0) / (lat1 - lat0)) * MH];
  const inBox = (pt: number[]) => pt[0] > lon0 - 5 && pt[0] < lon1 + 5 && pt[1] > lat0 - 5 && pt[1] < lat1 + 5;

  // section contribution bars
  const BW = 600, BH = 150, bL = 60, bB = 24, bT = 8;
  const bw = (BW - bL - 8) / d.sections.length;
  const BY = (v: number) => bT + (1 - (v + vmax) / (2 * vmax)) * (BH - bT - bB);

  return (
    <div class="fx">
      <div class="card fx-stage">
        <div class="fx-readout">
          <div><span class="muted small">Time</span><b>{label(d.times[ti])} UT</b></div>
          <div><span class="muted small">Cable voltage</span><b>{fmtV(d.v_cable[ti])}</b></div>
          <div><span class="muted small">Section {s.id}</span><b>{fmtV(s.v[ti])}</b></div>
          <div><span class="muted small">E-field in {s.id}</span><b>{Math.round(Math.hypot(s.ex_mv_km[ti], s.ey_mv_km[ti]))} mV/km</b></div>
        </div>

        <svg viewBox={`0 0 ${MW} ${MH}`} class="fx-map cv-map" role="img" aria-label="Map of the TAT-8 cable route, coloured by the voltage induced in each section">
          <rect width={MW} height={MH} class="cv-sea" />
          {coast.filter((l) => l.some(inBox)).map((l) => (
            <polyline points={l.map(([lo, la]) => P(lo, la).map((v) => v.toFixed(1)).join(',')).join(' ')} class="cv-coast" />
          ))}
          {d.sections.map((x, i) => {
            const [x0, y0] = P(x.from.lon, x.from.lat), [x1, y1] = P(x.to.lon, x.to.lat);
            return (
              <g class="cv-sec" onClick={() => setSel(i)}>
                <line x1={x0} y1={y0} x2={x1} y2={y1} stroke="transparent" stroke-width="18" />
                {i === sel && <line x1={x0} y1={y0} x2={x1} y2={y1} class="cv-halo" stroke-width="11" />}
                <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={divColor(vAt(x), vmax)} stroke-width="5.5" stroke-linecap="round" />
              </g>
            );
          })}
          {Object.entries(d.stations).map(([code, m]) => {
            const [x, y] = P(m.lon, m.lat);
            const on = code === s.station;
            return (
              <g class={on ? 'cv-stn on' : 'cv-stn'}>
                <path d={`M${x},${y - 7} L${x + 6},${y + 4} L${x - 6},${y + 4} Z`} />
                <text x={x} y={y - 11} text-anchor="middle">{code}</text>
              </g>
            );
          })}
          {(() => { const [x0, y0] = P(d.sections[sel].from.lon, d.sections[sel].from.lat), [x1, y1] = P(d.sections[sel].to.lon, d.sections[sel].to.lat);
            return <text x={(x0 + x1) / 2} y={(y0 + y1) / 2 + 22} text-anchor="middle" class="cv-seclabel">{s.id}</text>; })()}
        </svg>
        <div class="fx-legend small">
          <span class="muted">Section voltage</span>
          <span>−{Math.round(vmax)} V</span>
          <span class="bar" style={{ background: `linear-gradient(90deg, ${divColor(-vmax, vmax)}, ${divColor(0, vmax)}, ${divColor(vmax, vmax)})` }} />
          <span>+{Math.round(vmax)} V</span>
          <span class="muted fx-hint">▲ magnetometer. Tap a section to select it.</span>
        </div>

        <div class="fx-play">
          <button class="icon-btn" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause' : 'Play'}>{playing ? '❚❚' : '▶'}</button>
          <input type="range" min={0} max={T - 1} step="any" value={tf} onInput={(e) => { setPlaying(false); setTf(+(e.target as HTMLInputElement).value); }} aria-label="Time" />
          <button class="linkish small" onClick={() => seek(peak)}>Largest voltage</button>
        </div>
      </div>

      <div class="fx-controls" style="margin-top:16px">
        <div class="seg seg-wrap cv-secs" role="group" aria-label="Cable section">
          {d.sections.map((x, i) => (
            <button class={i === sel ? 'on' : ''} onClick={() => setSel(i)}>{x.id}</button>
          ))}
        </div>
      </div>
      <p class="small muted" style="margin:0 0 4px">
        <b style="color:var(--text)">{s.id}</b>: {s.kind.toLowerCase()}, {s.length_km.toLocaleString('en-US', { maximumFractionDigits: 0 })} km, seawater {s.seawater_m.toLocaleString('en-US')} m deep. Magnetic field from {st.name} ({s.station}, {st.operator}).
      </p>

      <div class="cv-grid">
        <TimeChart title="Cable voltage" unit="V" times={d.times} ti={tf} onSeek={seek} height={190}
          series={[
            { y: d.v_cable, color: 'var(--text)', width: 2, label: 'end to end' },
            { y: d.u_west, color: C.a, label: 'west end' },
            { y: d.u_east, color: C.b, label: 'east end' },
          ]} />
        <figure class="card fx-chart cv-chart">
          <figcaption class="small cv-cap"><b>Voltage by section</b> <span class="muted">V, at {label(d.times[ti])} UT</span></figcaption>
          <svg viewBox={`0 0 ${BW} ${BH}`} role="img" aria-label="Voltage induced in each cable section at the selected time">
            <line x1={bL} x2={BW - 8} y1={BY(0)} y2={BY(0)} class="grid" stroke-width="1.4" />
            {[-vmax, vmax].map((v) => <text x={bL - 6} y={BY(v) + 4} text-anchor="end">{Math.round(v)}</text>)}
            {d.sections.map((x, i) => {
              const v = vAt(x), y = BY(Math.max(0, v)), h = Math.abs(BY(v) - BY(0));
              return (
                <g class="cv-bar" onClick={() => setSel(i)}>
                  <rect x={bL + i * bw} y={bT} width={bw} height={BH - bT - bB} fill="transparent" />
                  <rect x={bL + i * bw + bw * 0.18} y={y} width={bw * 0.64} height={Math.max(h, 0.5)} fill={divColor(v, vmax)} stroke={i === sel ? 'var(--text)' : 'none'} stroke-width="1.5" />
                  <text x={bL + i * bw + bw / 2} y={BH - 6} text-anchor="middle" font-weight={i === sel ? 700 : 400}>{x.id}</text>
                </g>
              );
            })}
          </svg>
        </figure>
        <TimeChart title={`Magnetic field change at ${s.station}`} unit="nT" times={d.times} ti={tf} onSeek={seek}
          series={[{ y: st.dx_nt, color: C.c, label: 'north (X)' }, { y: st.dy_nt, color: C.d, label: 'east (Y)' }]} />
        <TimeChart title={`Electric field along ${s.id}`} unit="mV/km" times={d.times} ti={tf} onSeek={seek}
          series={[{ y: s.ex_mv_km, color: C.c, label: 'north (Ex)' }, { y: s.ey_mv_km, color: C.d, label: 'east (Ey)' }]} />
      </div>
      <p class="small muted">Times are UT, 13 March 00:00 to 14 March 12:00, 1989. Click any chart to jump. The cable is {Math.round(totalKm).toLocaleString('en-US')} km long in the model, split into {d.sections.length} sections.</p>

      <details class="card fx-prov" open>
        <summary><b>Data and code</b></summary>
        <ul class="small">
          <li><b>Event:</b> {d.event}</li>
          <li><b>Model:</b> {d.provenance.code}</li>
          <li><b>Run:</b> <code>{d.provenance.function}</code></li>
          <li><b>Earth model:</b> {d.provenance.earth}</li>
          <li><b>Input data:</b> {d.provenance.data}. {d.provenance.baseline}.</li>
          <li><b>Sign:</b> {d.provenance.sign}.</li>
          <li><b>References:</b> Chakraborty et al. (2022), Frontiers in Physics, <a href="https://doi.org/10.3389/fphy.2022.1022475">doi:10.3389/fphy.2022.1022475</a>; Chakraborty et al. (2026), Space Weather, <a href="https://doi.org/10.1029/2025SW004843">doi:10.1029/2025SW004843</a></li>
          <li><b>Regenerate:</b> <code>python {d.provenance.script.split(' ')[0]}</code></li>
        </ul>
      </details>
    </div>
  );
}
