/** @jsxImportSource preact */
import { useEffect, useState } from 'preact/hooks';
import { flareClass } from './LiveSun';

// Small home-page indicator: current GOES X-ray class, linking to the live panel.
export default function LiveChip() {
  const [v, setV] = useState<{ cls: string; t: string } | null>(null);
  useEffect(() => {
    const load = () => fetch('https://services.swpc.noaa.gov/json/goes/primary/xrays-6-hour.json', { cache: 'no-store' })
      .then((r) => r.json()).then((rows: { time_tag: string; observed_flux: number; energy: string }[]) => {
        const long = rows.filter((r) => r.energy === '0.1-0.8nm' && r.observed_flux > 0);
        const l = long[long.length - 1];
        if (l) setV({ cls: flareClass(l.observed_flux), t: l.time_tag.slice(11, 16) });
      }).catch(() => {});
    load(); const id = setInterval(load, 60_000); return () => clearInterval(id);
  }, []);
  return (
    <a class="live-chip" href="/explore/live.html">
      <i />{v ? <>Sun now: <b>{v.cls}</b> <span class="muted">· GOES X-rays, {v.t} UT</span></> : <>The Sun right now</>} →
    </a>
  );
}
