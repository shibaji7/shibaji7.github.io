/** @jsxImportSource preact */
// HF rays from the skymamba API: 2-D fan of rays, and the 1-D ionogram straight up.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';

const API = import.meta.env.PUBLIC_RAY_API ?? 'https://api.shibajichakraborty.science';

interface Ray { elevation_deg: number; status: string; ground_range_km: number | null; turning_height_km: number | null; group_path_km: number | null; range_km: number[]; alt_km: number[] }
interface Rays2d { freq_mhz: number; azimuth_deg: number; rays: Ray[]; nearest_landing_km: number | null; section: { range_km: number[]; alt_km: number[]; plasma_freq_mhz: (number | null)[][] }; warnings: string[]; provenance: Record<string, string> }
interface ModeData { virtual_height_km: (number | null)[]; true_height_km: (number | null)[]; critical: { mhz: number; height_km: number }[] }
interface Vertical { freq_mhz: number[]; modes: { o: ModeData; x: ModeData }; profile: { alt_km: number[]; plasma_freq_mhz: (number | null)[] }; warnings: string[]; provenance: Record<string, string> }

const PLACES: [string, number, number, number][] = [
  ['Texas, USA', 32, -100, 60], ['Daytona Beach, USA', 29.2, -81, 45], ['Puerto Rico', 18.3, -66.7, 10], ['London, UK', 51.5, 0, 180],
  ['Nairobi, Kenya', -1.3, 36.8, 0], ['Kolkata, India', 22.6, 88.4, 300], ['Tokyo, Japan', 35.7, 139.7, 240], ['Hobart, Australia', -42.9, 147.3, 330],
];
const O = '#0072B2', X = '#D55E00';
const VMAX = 12; // MHz, top of the density colours
const LO = [240, 245, 253], HI = [11, 58, 125];
const shade = (v: number) => { const t = Math.max(0, Math.min(1, v / VMAX)); return LO.map((a, i) => Math.round(a + (HI[i] - a) * t)); };
const FATE: Record<string, string> = { ground: 'lands', penetrated: 'escapes to space', max_length: 'still up after 3500 km', left_grid: 'leaves the map', failed: 'not computed' };
const km = (v: number | null) => (v == null ? '–' : `${Math.round(v).toLocaleString('en-US')} km`);

function Range({ label, unit, value, min, max, step, set }: { label: string; unit: string; value: number; min: number; max: number; step: number; set: (v: number) => void }) {
  return (
    <label class="rp-ctl"><span>{label} <b>{value}{unit}</b></span>
      <input type="range" min={min} max={max} step={step} value={value} onInput={(e) => set(+(e.target as HTMLInputElement).value)} />
    </label>
  );
}

function Section({ d, sel, setSel }: { d: Rays2d; sel: number; setSel: (i: number) => void }) {
  const W = 760, H = 380, L = 46, R = 8, T = 8, B = 52, XM = 3000, ZM = 600;
  const x = (v: number) => L + (v / XM) * (W - L - R), y = (z: number) => T + (1 - z / ZM) * (H - T - B);
  const bg = useMemo(() => {
    const { range_km: rk, alt_km: ak, plasma_freq_mhz: f } = d.section, c = document.createElement('canvas');
    const nx = rk.filter((v) => v <= XM).length; c.width = nx; c.height = ak.length;
    const g = c.getContext('2d')!, im = g.createImageData(nx, ak.length);
    for (let i = 0; i < nx; i++) for (let k = 0; k < ak.length; k++) {
      const p = 4 * ((ak.length - 1 - k) * nx + i), [r, gg, b] = shade(f[i][k] ?? 0);
      im.data.set([r, gg, b, 255], p);
    }
    g.putImageData(im, 0, 0);
    return c.toDataURL();
  }, [d.section]);
  const pick = (e: PointerEvent) => {
    const b = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
    const px = ((e.clientX - b.left) / b.width) * W, py = ((e.clientY - b.top) / b.height) * H;
    let best = sel, dist = 1e9;
    d.rays.forEach((q, i) => q.range_km.forEach((v, k) => { const s = Math.hypot(x(v) - px, y(q.alt_km[k]) - py); if (s < dist) { dist = s; best = i; } }));
    if (dist < 40) setSel(best);
  };
  const line = (q: Ray) => q.range_km.map((v, k) => `${x(v).toFixed(1)},${y(q.alt_km[k]).toFixed(1)}`).join(' ');
  const order = d.rays.map((_, i) => i).filter((i) => i !== sel).concat(sel);
  const z0 = d.section.alt_km[0], z1 = d.section.alt_km[d.section.alt_km.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} class="rp-plot" role="img" aria-label={`Rays at ${d.freq_mhz} MHz: height against distance along the ground`} onPointerMove={pick} onPointerDown={pick}>
      <defs><clipPath id="rp-clip"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath></defs>
      <rect x={L} y={T} width={W - L - R} height={H - T - B} fill={`rgb(${LO.join(',')})`} />
      <image href={bg} x={L} y={y(z1)} width={W - L - R} height={y(z0) - y(z1)} preserveAspectRatio="none" />
      <g clip-path="url(#rp-clip)">
        {order.map((i) => { const q = d.rays[i], on = i === sel, down = q.status === 'ground'; return (
          <g>
            <polyline points={line(q)} fill="none" stroke="#fff" stroke-width={on ? 6 : 3} opacity={on ? 1 : 0.7} />
            <polyline points={line(q)} fill="none" stroke={down ? '#111a26' : '#c2570c'} stroke-width={on ? 3.4 : 1.4} stroke-dasharray={down ? undefined : '7 4'} />
          </g>); })}
      </g>
      {d.rays.map((q) => q.ground_range_km != null && q.ground_range_km <= XM && <path d={`M${x(q.ground_range_km)},${y(0)} l-4,-8 h8 z`} fill="#111a26" stroke="#fff" stroke-width=".8" />)}
      {[0, 500, 1000, 1500, 2000, 2500, 3000].map((v) => <text x={x(v)} y={H - 31} text-anchor={v === 3000 ? 'end' : 'middle'}>{v}</text>)}
      <text x={(L + W - R) / 2} y={H - 6} text-anchor="middle">Distance along the ground (km)</text>
      {[0, 200, 400, 600].map((v) => <text x={L - 6} y={y(v) + (v === 600 ? 10 : 4)} text-anchor="end">{v}</text>)}
      <text class="rp-z" transform={`translate(11 ${(T + H - B) / 2}) rotate(-90)`} text-anchor="middle">Height (km)</text>
    </svg>
  );
}

function Ionogram({ d }: { d: Vertical }) {
  const W = 760, H = 380, L = 46, R = 10, T = 8, B = 52, ZM = 700, PW = 170, GAP = 26;
  const f0 = 1, f1 = Math.max(...d.freq_mhz);
  const lx = L + PW + GAP;
  const x = (f: number) => lx + ((f - f0) / (f1 - f0)) * (W - lx - R), y = (z: number) => T + (1 - z / ZM) * (H - T - B);
  const xp = (f: number) => L + (f / 14) * PW;
  const [at, setAt] = useState<number | null>(null);
  const move = (e: PointerEvent) => {
    const b = (e.currentTarget as SVGSVGElement).getBoundingClientRect(), f = f0 + ((((e.clientX - b.left) / b.width) * W - lx) / (W - lx - R)) * (f1 - f0);
    if (f < f0) return setAt(null);
    let k = 0; d.freq_mhz.forEach((v, i) => { if (Math.abs(v - f) < Math.abs(d.freq_mhz[k] - f)) k = i; }); setAt(k);
  };
  const ticks: number[] = []; for (let v = 2; v <= f1; v += 2) ticks.push(v);
  const say = (m: ModeData) => (at == null ? '' : km(m.virtual_height_km[at]));
  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} class="rp-plot" role="img" aria-label="Plasma frequency against height, and virtual height against frequency for the O and X waves" onPointerMove={move} onPointerDown={move} onPointerLeave={() => setAt(null)}>
        <rect x={L} y={T} width={PW} height={H - T - B} fill="#f6f8fc" /><rect x={lx} y={T} width={W - lx - R} height={H - T - B} fill="#f6f8fc" />
        {[0, 200, 400, 600].map((v) => <g><line x1={L} x2={L + PW} y1={y(v)} y2={y(v)} stroke="#dde3ec" /><line x1={lx} x2={W - R} y1={y(v)} y2={y(v)} stroke="#dde3ec" /><text x={L - 6} y={y(v) + 4} text-anchor="end">{v}</text></g>)}
        <polyline fill="none" stroke="#111a26" stroke-width="2" points={d.profile.alt_km.map((z, i) => `${xp(d.profile.plasma_freq_mhz[i] ?? 0).toFixed(1)},${y(z).toFixed(1)}`).join(' ')} />
        {(['o', 'x'] as const).map((m) => d.freq_mhz.map((f, i) => { const h = d.modes[m].virtual_height_km[i]; return h != null && h <= ZM && (m === 'o' ? <circle cx={x(f)} cy={y(h)} r="2.6" fill={O} /> : <rect x={x(f) - 2.3} y={y(h) - 2.3} width="4.6" height="4.6" fill={X} />); }))}
        {at != null && <line x1={x(d.freq_mhz[at])} x2={x(d.freq_mhz[at])} y1={T} y2={H - B} stroke="#111a26" stroke-dasharray="3 3" />}
        {[0, 4, 8, 12].map((v) => <text x={xp(v)} y={H - 31} text-anchor="middle">{v}</text>)}
        {ticks.map((v) => <text x={x(v)} y={H - 31} text-anchor="middle">{v}</text>)}
        <text x={L + PW / 2} y={H - 6} text-anchor="middle">Plasma freq. (MHz)</text>
        <text x={(lx + W - R) / 2} y={H - 6} text-anchor="middle">Frequency sent up (MHz)</text>
        <text class="rp-z" transform={`translate(11 ${(T + H - B) / 2}) rotate(-90)`} text-anchor="middle">Height (km)</text>
      </svg>
      <div class="fx-legend small">
        <span><i class="rp-dot" style={{ background: O }} />O wave</span><span><i class="rp-dot sq" style={{ background: X }} />X wave</span>
        <span class="muted fx-hint">{at == null ? 'Left: the ionosphere. Right: how high each echo seems to come from.' : `${d.freq_mhz[at]} MHz: O ${say(d.modes.o)}, X ${say(d.modes.x)}`}</span>
      </div>
    </>
  );
}

export default function RayExplorer() {
  const [dim, setDim] = useState<1 | 2>(2);
  const [place, setPlace] = useState(0);
  const [freq, setFreq] = useState(14), [az, setAz] = useState(60);
  const [date, setDate] = useState('2024-04-08'), [hour, setHour] = useState(18), [f107, setF107] = useState(150);
  const [rays, setRays] = useState<Rays2d | null>(null), [vert, setVert] = useState<Vertical | null>(null);
  const [sel, setSel] = useState(8), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const seen = useRef(new Map<string, any>()), first = useRef(true);
  const [, lat, lon] = PLACES[place];

  const q = `lat=${lat}&lon=${lon}&time=${date}T${String(hour).padStart(2, '0')}:00Z&f107=${f107}&model=iri`;
  const path = dim === 2 ? `rays2d?freq=${freq}&azimuth=${az}&elev_min=4&elev_max=60&elev_step=2&${q}` : `vertical?fmin=1.8&fmax=14&df=0.1&${q}`;
  const show = (p: string, j: any) => (p.startsWith('rays2d') ? setRays(j) : setVert(j));

  useEffect(() => {
    if (first.current) { // the page opens with stored answers of the API for the values above
      first.current = false;
      fetch('/data/ray-paths/start.json').then((r) => r.json()).then((j) => {
        seen.current.set(path, j.rays2d); seen.current.set(`vertical?fmin=1.8&fmax=14&df=0.1&${q}`, j.vertical);
        setRays(j.rays2d); setVert(j.vertical);
      }).catch(() => setErr('Could not load the first view.'));
      return;
    }
    const hit = seen.current.get(path);
    if (hit) { show(path, hit); setErr(''); setBusy(false); return; }
    const ctl = new AbortController();
    setBusy(true);
    const wait = setTimeout(async () => {
      try {
        const r = await fetch(`${API}/skymamba/v1/${path}`, { signal: ctl.signal });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(typeof j.detail === 'string' ? j.detail : `The service answered ${r.status}.`);
        seen.current.set(path, j); show(path, j); setErr('');
      } catch (e: any) {
        if (e.name === 'AbortError') return;
        setErr(e instanceof TypeError ? 'The service cannot be reached just now.' : e.message);
      }
      setBusy(false);
    }, 500);
    return () => { clearTimeout(wait); ctl.abort(); };
  }, [path]);

  const d = dim === 2 ? rays : vert;
  if (!d) return <div class="fx-skeleton" aria-busy="true">{err || 'Loading data…'}</div>;
  const ray = rays && rays.rays[Math.min(sel, rays.rays.length - 1)];
  const up = rays?.rays.filter((r) => r.status === 'penetrated').map((r) => r.elevation_deg) ?? [];
  const last = (m: ModeData) => m.critical[m.critical.length - 1];
  const p = d.provenance;

  return (
    <div class="fx">
      <div class="fx-controls">
        <div class="seg" role="group" aria-label="Dimensions">
          <button class={dim === 2 ? 'on' : ''} aria-pressed={dim === 2} onClick={() => setDim(2)}>2-D: a fan of rays</button>
          <button class={dim === 1 ? 'on' : ''} aria-pressed={dim === 1} onClick={() => setDim(1)}>1-D: straight up</button>
        </div>
      </div>
      <div class="card fx-stage">
        <div class="rp-ctls">
          <label class="rp-ctl"><span>Transmitter</span>
            <select value={place} onChange={(e) => { const i = +(e.target as HTMLSelectElement).value; setPlace(i); setAz(PLACES[i][3]); }}>{PLACES.map((v, i) => <option value={i}>{v[0]}</option>)}</select>
          </label>
          <label class="rp-ctl"><span>Date</span><input type="date" min="1960-01-01" max="2029-12-31" value={date} onChange={(e) => { const v = (e.target as HTMLInputElement).value; if (v) setDate(v); }} /></label>
          <Range label="Time" unit=":00 UT" min={0} max={23} step={1} value={hour} set={setHour} />
          <Range label="Solar activity, F10.7" unit="" min={70} max={250} step={10} value={f107} set={setF107} />
          {dim === 2 && <Range label="Frequency" unit=" MHz" min={3} max={30} step={0.5} value={freq} set={setFreq} />}
          {dim === 2 && <Range label="Direction" unit="° from north" min={0} max={355} step={5} value={az} set={setAz} />}
        </div>

        {dim === 2 && ray && rays && (
          <div class="fx-readout">
            <div><span class="muted small">Ray at {ray.elevation_deg}°</span><b>{FATE[ray.status] ?? ray.status}</b></div>
            <div><span class="muted small">Lands at</span><b>{km(ray.ground_range_km)}</b></div>
            <div><span class="muted small">Turns at</span><b>{km(ray.turning_height_km)}</b></div>
            <div><span class="muted small">Nearest landing of the fan</span><b>{km(rays.nearest_landing_km)}</b></div>
          </div>
        )}
        {dim === 1 && vert && (
          <div class="fx-readout">
            <div><span class="muted small">Highest O echo, foF2</span><b>{last(vert.modes.o) ? `${last(vert.modes.o).mhz.toFixed(1)} MHz` : '–'}</b></div>
            <div><span class="muted small">at a height of</span><b>{km(last(vert.modes.o)?.height_km ?? null)}</b></div>
            <div><span class="muted small">Highest X echo, fxF2</span><b>{last(vert.modes.x) ? `${last(vert.modes.x).mhz.toFixed(1)} MHz` : '–'}</b></div>
            <div><span class="muted small">Magnetic field</span><b>IGRF-14</b></div>
          </div>
        )}

        <div class={`rp-stage ${busy ? 'busy' : ''}`} aria-busy={busy}>
          {dim === 2 && rays ? <Section d={rays} sel={Math.min(sel, rays.rays.length - 1)} setSel={setSel} /> : vert && <Ionogram d={vert} />}
          {busy && <span class="badge rp-busy"><i></i>Tracing…</span>}
        </div>
        {dim === 2 && (
          <div class="fx-legend small">
            <span class="muted">Plasma frequency</span><span>0</span>
            <span class="bar" style={{ background: `linear-gradient(90deg, rgb(${LO.join(',')}), rgb(${HI.join(',')}))` }} /><span>{VMAX} MHz</span>
            <span>▼ lands</span><span style="color:var(--text)"><span style="color:#c2570c;font-weight:700">╌╌</span> does not come down</span>
            <span class="muted fx-hint">Point at a ray or tap it. The Earth is drawn flat.</span>
          </div>
        )}
        {err && <p class="small" role="alert" style="margin:10px 0 0"><b>No new result.</b> {err} The picture shows the last one.</p>}
        {!err && dim === 2 && d.warnings.length > 0 && <p class="small muted" style="margin:10px 0 0"><b>skymamba warns:</b> {d.warnings.map((w) => w.replace(/^\w+: /, '')).join('; ')}. A plane cannot show that push; that is one reason to trace in three dimensions.</p>}
      </div>

      {dim === 2 && rays && (
        <p class="small muted" style="margin:12px 0 0">{up.length ? `At ${rays.freq_mhz} MHz the first ray to escape leaves at ${Math.min(...up)}°.` : `Every ray up to 60° comes back at ${rays.freq_mhz} MHz or is still under way.`} Lower the frequency and steeper rays return.</p>
      )}
      {dim === 2 && rays && (
        <details class="card fx-prov"><summary><b>The rays as a table</b></summary>
          <div style="overflow-x:auto"><table class="data-table"><thead><tr><th>Elevation</th><th>What happens</th><th>Lands at</th><th>Turns at</th><th>Group path</th></tr></thead>
            <tbody>{rays.rays.map((r) => <tr><td>{r.elevation_deg}°</td><td>{FATE[r.status] ?? r.status}</td><td>{km(r.ground_range_km)}</td><td>{km(r.turning_height_km)}</td><td>{km(r.group_path_km)}</td></tr>)}</tbody></table></div>
        </details>
      )}
      <details class="card fx-prov" open>
        <summary><b>Data and code</b></summary>
        <ul class="small">
          <li><b>Code:</b> <a href={p.repository}>skymamba {p.version}</a>, <code>{p.function}</code></li>
          <li><b>Ionosphere:</b> {p.data_source}. IRI gives the monthly median for a level of solar activity, not the state of that day.</li>
          <li><b>The same numbers:</b> <a href={`https://api.shibajichakraborty.science/skymamba/v1/${path}`}><code>/skymamba/v1/{path.split('?')[0]}</code></a>, described in the <a href="https://api.shibajichakraborty.science/skymamba/docs">API docs</a></li>
          <li><b>Cite:</b> {p.cite}</li>
        </ul>
      </details>
    </div>
  );
}
