import { useEffect, useState } from 'preact/hooks';

/** Continuous playback over T frames. `tf` is a fractional frame index (for smooth drawing and
 *  in-between blending); `ti` is the nearest real frame (for readouts, which always show model output). */
export function useTimeline(T: number, framesPerSec: number) {
  const [tf, setTf] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing || T < 2) return;
    let raf = 0, last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      setTf((t) => { const n = t + dt * framesPerSec; return n > T - 1 ? 0 : n; });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, T, framesPerSec]);
  const ti = Math.max(0, Math.min(T - 1, Math.round(tf)));
  return { tf, setTf, ti, playing, setPlaying };
}

/** Frame pair and weight for blending at fractional index tf. */
export function blend(tf: number, T: number): [number, number, number] {
  const i0 = Math.max(0, Math.min(T - 1, Math.floor(tf)));
  const i1 = Math.min(T - 1, i0 + 1);
  return [i0, i1, Math.max(0, Math.min(1, tf - i0))];
}

export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const lerpArr = (a: number[], b: number[], u: number) => (u === 0 ? a : a.map((v, k) => v + (b[k] - v) * u));
