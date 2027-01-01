/** @jsxImportSource preact */
import { useEffect, useState } from 'preact/hooks';
import { useTimeline } from '../lib/useTimeline';

interface Station { id: string; name: string; lat: number; lon: number; source: 'paper' | 'giro'; code?: string; f1: number[][]; f2: number[][]; obsc: number[]; max_ground: number }
interface Data { t0: string; n: number; alt_km: number; stations: Station[]; path: number[][]; provenance: Record<string, string> }

const C1 = '#d98a1a', C2 = '#3f7ae0'; // F1 circles, F2 squares
const clock = (m: number) => `${String(16 + Math.floor(m / 60)).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`;
const density = (f: number) => `${(1.24e4 * f * f / 1e5).toFixed(1)} × 10⁵ cm⁻³`; // n = 1.24×10⁴ f² (f in MHz)
const near = (a: number[][], t: number, tol: number) => a.reduce<number[] | null>((b, p) => (Math.abs(p[0] - t) <= tol && (!b || Math.abs(p[0] - t) < Math.abs(b[0] - t)) ? p : b), null);

export default function EclipseExplorer() {
  const [d, setD] = useState<Data | null>(null);
  const [coast, setCoast] = useState<number[][][]>([]);
  const [sel, setSel] = useState(0);
  const [err, setErr] = useState('');
  const { tf, setTf, ti, playing, setPlaying } = useTimeline(d?.n ?? 0, 18);
  useEffect(() => {
    Promise.all(['/data/eclipse-2017/eclipse_2017.json', '/data/flare-absorption/coast.json'].map((u) => fetch(u).then((r) => r.json())))
      .then(([j, c]) => { setD(j); setCoast(c); setTf(106); }).catch(() => setErr('Could not load the data file.'));
  }, []);
  if (err) return <p class="muted">{err}</p>;
  if (!d) return <div class="fx-skeleton" aria-busy="true">Loading data…</div>;

  const s = d.stations[sel], tol = s.source === 'paper' ? 1.5 : 8;
  const a1 = near(s.f1, ti, tol), a2 = near(s.f2, ti, tol);
  const seek = (k: number) => { setPlaying(false); setTf(Math.max(0, Math.min(d.n - 1, k))); };
  const peak = s.obsc.indexOf(Math.max(...s.obsc));

  // map (equirectangular, equal scale at 38°N)
  const [lo0, lo1, la0, la1] = [-127, -66, 24.5, 50], MW = 600, MH = Math.round((MW * (la1 - la0)) / ((lo1 - lo0) * Math.cos((38 * Math.PI) / 180)));
  const P = (lo: number, la: number) => [((lo - lo0) / (lo1 - lo0)) * MW, (1 - (la - la0) / (la1 - la0)) * MH];
  const k = d.path.findIndex((p) => p[0] > tf);
  const sh = k > 0 ? (() => { const [a, b] = [d.path[k - 1], d.path[k]], u = (tf - a[0]) / (b[0] - a[0]); return P(a[2] + (b[2] - a[2]) * u, a[1] + (b[1] - a[1]) * u); })() : null;

  // charts
  const CW = 720, mL = 50, mR = 12, X = (t: number) => mL + (t / (d.n - 1)) * (CW - mL - mR);
  const H1 = 140, H2 = 280, Y1 = (v: number) => 20 + (1 - v) * (H1 - 30), Y2 = (v: number) => 20 + (1 - (v - 2) / 4) * (H2 - 50);
  const pick = (e: MouseEvent) => { const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect(); seek(Math.round((((e.clientX - r.left) / r.width) * CW - mL) / (CW - mL - mR) * (d.n - 1))); };
  const pts = s.obsc.map((v, i) => `${X(i).toFixed(1)},${Y1(v).toFixed(1)}`).join(' ');

  return (
    <div class="fx">
      <div class="fx-controls"><div class="seg seg-wrap" role="group" aria-label="Ionosonde">
        {d.stations.map((x, i) => <button class={i === sel ? 'on' : ''} aria-pressed={i === sel} onClick={() => setSel(i)}>{x.name.split(',')[0]} · {Math.round(x.max_ground * 100)}%</button>)}
      </div></div>
      <div class="card fx-stage">
        <div class="fx-readout">
          <div><span class="muted small">Time</span><b>{clock(ti)} UT</b></div>
          <div><span class="muted small">Sun covered at {d.alt_km} km</span><b>{Math.round(s.obsc[ti] * 100)}%</b></div>
          <div><span class="muted small">F1 layer peak</span><b>{a1 ? `${a1[1].toFixed(1)} MHz` : 'no value'}</b>{a1 && <span class="muted small">{density(a1[1])}</span>}</div>
          <div><span class="muted small">F2 layer peak</span><b>{a2 ? `${a2[1].toFixed(1)} MHz` : 'no value'}</b>{a2 && <span class="muted small">{density(a2[1])}</span>}</div>
        </div>
        <svg viewBox={`0 0 ${MW} ${MH}`} class="fx-map cv-map" role="img" aria-label="Map of the United States with the centre line of the eclipse, the Moon's shadow at the selected time, and five ionosondes">
          <rect width={MW} height={MH} class="cv-sea" />
          {coast.filter((l) => l.some(([a, b]) => a > lo0 - 5 && a < lo1 + 5 && b > la0 - 5 && b < la1 + 5)).map((l) => <polyline points={l.map(([a, b]) => P(a, b).map((v) => v.toFixed(1)).join(',')).join(' ')} class="cv-coast" />)}
          <polyline points={d.path.map((p) => P(p[2], p[1]).map((v) => v.toFixed(1)).join(',')).join(' ')} class="ec-path" />
          {sh && <circle cx={sh[0]} cy={sh[1]} r="9" class="ec-shadow" />}
          {d.stations.map((x, i) => { const [a, b] = P(x.lon, x.lat); return (
            <g class={i === sel ? 'cv-stn on' : 'cv-stn'} style="cursor:pointer" onClick={() => setSel(i)}>
              <circle cx={a} cy={b} r="18" fill="transparent" />
              <circle cx={a} cy={b} r={i === sel ? 7 : 5} class="ec-stn" />
              <text x={a} y={x.id === 'boulder' || x.id === 'millstone' ? b + 28 : b - 12} text-anchor={x.id === 'millstone' ? 'end' : 'middle'}>{x.name.split(',')[0]}</text>
            </g>); })}
        </svg>
        <p class="small muted" style="margin:8px 0 0">Dashed line: centre of the path of totality. Black disc: where the shadow's centre is now (enlarged). Tap a station to select it.</p>
        <div class="fx-play">
          <button class="icon-btn" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause' : 'Play'}>{playing ? '❚❚' : '▶'}</button>
          <input type="range" min={0} max={d.n - 1} step="any" value={tf} onInput={(e) => { setPlaying(false); setTf(+(e.target as HTMLInputElement).value); }} aria-label="Time" aria-valuetext={`${clock(ti)} UT`} />
          <button class="linkish small" onClick={() => seek(peak)}>Deepest eclipse</button>
        </div>
      </div>

      <figure class="card fx-chart cv-chart" style="margin-top:14px">
        <figcaption class="small cv-cap"><b>Share of the Sun covered</b> <span class="muted">%, {s.name}, {d.alt_km} km up</span></figcaption>
        <svg viewBox={`0 0 ${CW} ${H1}`} onClick={pick as any} role="img" aria-label={`Share of the Sun covered at ${s.name}, largest at ${clock(peak)} UT`}>
          {[0, .5, 1].map((v) => <g><line x1={mL} x2={CW - mR} y1={Y1(v)} y2={Y1(v)} class="grid" /><text x={mL - 6} y={Y1(v) + 4} text-anchor="end">{v * 100}</text></g>)}
          <polygon points={`${X(0)},${Y1(0)} ${pts} ${X(d.n - 1)},${Y1(0)}`} class="ec-area" />
          <line x1={X(tf)} x2={X(tf)} y1={10} y2={H1 - 10} class="cursor" />
        </svg>
        <div class="small cv-cap" style="margin-top:10px"><b>Highest frequency each layer reflects</b> <span class="muted">MHz, straight up</span>
          <span class="cv-keys"><span><i style={`background:${C1};width:9px;height:9px;border-radius:9px`} />F1 layer (lower)</span><span><i style={`background:${C2};width:9px;height:9px;border-radius:0`} />F2 layer (upper)</span></span></div>
        <svg viewBox={`0 0 ${CW} ${H2}`} onClick={pick as any} role="img" aria-label={`Measured F1 and F2 critical frequencies at ${s.name}`}>
          {[2, 3, 4, 5, 6].map((v) => <g><line x1={mL} x2={CW - mR} y1={Y2(v)} y2={Y2(v)} class="grid" /><text x={mL - 6} y={Y2(v) + 4} text-anchor="end">{v}</text></g>)}
          {[0, 60, 120, 180, 240].map((t) => <text x={X(t)} y={H2 - 8} text-anchor={t ? 'middle' : 'start'}>{clock(t)}</text>)}
          <line x1={X(peak)} x2={X(peak)} y1={10} y2={H2 - 30} class="ec-peak" />
          {s.f2.map(([t, v]) => <rect x={X(t) - 3} y={Y2(v) - 3} width="6" height="6" fill={C2} />)}
          {s.f1.map(([t, v]) => <circle cx={X(t)} cy={Y2(v)} r="3.2" fill={C1} />)}
          <line x1={X(tf)} x2={X(tf)} y1={10} y2={H2 - 30} class="cursor" />
        </svg>
      </figure>
      <p class="small muted">Times are UT on 21 August 2017. Solid vertical line: deepest eclipse; dashed line: selected time. Tap a chart to jump. {s.source === 'paper'
        ? 'Every 2 minutes, scaled by hand for Chakraborty et al. (2025). A gap in the F2 points means no F2 value could be read.'
        : `Automatic scaling from station ${s.code}, confidence 50 or more, not checked by hand. Scatter and gaps are partly scaling errors.`}</p>

      <details class="card fx-prov" open>
        <summary><b>Data and code</b></summary>
        <ul class="small">
          <li><b>Lusk and Boulder:</b> critical frequencies from the ionosondes used in Chakraborty et al. (2025), <a href="https://doi.org/10.1029/2024EA004007">doi:10.1029/2024EA004007</a>. Files: <a href="https://github.com/shibaji7/SolarEclipse">{d.provenance.paper_code}</a></li>
          <li><b>Alpena (AL945), Austin (AU930), Millstone Hill (MHJ45):</b> Global Ionospheric Radio Observatory (GIRO), Lowell DIDBase, <a href="https://giro.uml.edu/">giro.uml.edu</a>, with thanks to the station operators. <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>; so are the values copied in this page's data file.</li>
          <li><b>Sun covered:</b> share of the disc area, from Sun and Moon positions in {d.provenance.geometry}, at {d.alt_km} km altitude. Station buttons give the largest share seen from the ground.</li>
          <li><b>Density:</b> peak electron density = 1.24 × 10⁴ f² cm⁻³, with f in MHz.</li>
          <li><b>Support:</b> NSF award 2412294.</li>
          <li><b>Regenerate:</b> <code>python tools/explorers/eclipse_2017.py</code></li>
        </ul>
      </details>
    </div>
  );
}
