// Server-side calls to the research APIs (github.com/shibaji7/research-api).
//
// On the server the website reaches each service directly inside the Docker network
// (API_XRAP=http://xrap:8000 etc., set in research-api/compose.yml); anywhere else it uses the
// public address. The static GitHub Pages mirror never calls the API: pages that need it say so.

export const PUBLIC_API = 'https://api.shibajichakraborty.science';
export const STATIC = process.env.STATIC_MIRROR === '1';

type Ok<T> = { ok: true; data: T };
type Err = { ok: false; status: number; detail: string };

export async function api<T = any>(service: string, path: string, params: Record<string, string | number> = {}, timeoutMs = 20_000): Promise<Ok<T> | Err> {
  if (STATIC) return { ok: false, status: 0, detail: 'static mirror' };
  const base = process.env[`API_${service.toUpperCase()}`] || process.env.API_URL || PUBLIC_API;
  const qs = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])).toString();
  const url = `${base}/${service}/v1/${path}${qs ? '?' + qs : ''}`;
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(timeoutMs), headers: { accept: 'application/json' } });
    const body = await r.json().catch(() => ({}));
    if (!r.ok) {
      const d = body?.detail;
      const detail = typeof d === 'string' ? d : Array.isArray(d) ? d.map((x: any) => x.msg).join('; ') : `HTTP ${r.status}`;
      return { ok: false, status: r.status, detail };
    }
    return { ok: true, data: body as T };
  } catch (e) {
    return { ok: false, status: 0, detail: `The API could not be reached (${(e as Error).name}).` };
  }
}

export const flareClass = (f: number | null | undefined) => {
  if (!f || !(f > 0)) return '–';
  const [l, b] = f >= 1e-4 ? ['X', 1e-4] : f >= 1e-5 ? ['M', 1e-5] : f >= 1e-6 ? ['C', 1e-6] : f >= 1e-7 ? ['B', 1e-7] : ['A', 1e-8];
  return `${l}${(f / (b as number)).toFixed(1)}`;
};
