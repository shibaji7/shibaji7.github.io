// Sequential colour ramp shared by the absorption maps (dark purple -> orange -> pale yellow),
// readable on light and dark pages. Same stops as the explorer islands.
export const STOPS: [number, [number, number, number]][] = [
  [0.0, [40, 11, 84]], [0.25, [101, 21, 110]], [0.5, [187, 55, 84]], [0.75, [249, 142, 9]], [1.0, [252, 255, 164]],
];

export function ramp(t: number): [number, number, number] {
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

export const niceMax = (v: number) => { const steps = [1, 2, 3, 5, 10, 20, 30, 50, 60, 100, 150, 200]; return steps.find((s) => s >= v) ?? Math.ceil(v); };

export const rampCss = () => `linear-gradient(90deg, ${[0, 0.25, 0.5, 0.75, 1].map((t) => `rgb(${ramp(t).join(',')})`).join(',')})`;
