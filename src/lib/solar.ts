// Sun position from the NOAA general solar-position formulas (fractional-year series for
// declination and equation of time). Accuracy ~0.1-0.2 deg, checked against XRAP's
// xrap.sza.solar_zenith_angle(method='noaa') in tools/explorers/check_solar.mjs.
const D2R = Math.PI / 180;

export function subsolar(d: Date): [number, number] {
  const y0 = Date.UTC(d.getUTCFullYear(), 0, 1), days = (d.getTime() - y0) / 864e5;
  const g = (2 * Math.PI / 365) * days;
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const eot = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g)); // minutes
  const utMin = d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60;
  let lon = -(utMin + eot - 720) / 4; lon = ((lon + 540) % 360) - 180;
  return [decl / D2R, lon];
}

/** Solar zenith angle (deg) at lat/lon given the subsolar point. */
export function szaFrom(lat: number, lon: number, ss: [number, number]): number {
  const c = Math.sin(lat * D2R) * Math.sin(ss[0] * D2R) + Math.cos(lat * D2R) * Math.cos(ss[0] * D2R) * Math.cos((lon - ss[1]) * D2R);
  return Math.acos(Math.max(-1, Math.min(1, c))) / D2R;
}
