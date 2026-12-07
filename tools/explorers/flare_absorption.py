"""Export data for the flare -> HF absorption explorer (/explore/flare-absorption.html).

Runs Shibaji's XRAP code (https://github.com/shibaji7/XRAP) on real GOES-15 XRS data for the
X9.3 flare of 2017-09-06 and writes compact files the browser can draw:

    public/data/flare-absorption/meta.json             grid, times, GOES flux, provenance
    public/data/flare-absorption/<model>_<f>MHz.bin    uint8 absorption cube [time, lat, lon]
    public/data/flare-absorption/coast.json            Natural Earth 110 m coastlines (public domain)

Run (from the website root):
    conda activate scistudio
    python tools/explorers/flare_absorption.py

Encoding: byte = round(SQRT_K * sqrt(dB)), capped at 255 (~200 dB). Square-root steps keep ~0.1 dB
resolution near 1 dB and still hold the >100 dB values XRAP gives at 5 MHz. Decode: dB = (byte/SQRT_K)**2.
"""

from __future__ import annotations

import json
import subprocess
from pathlib import Path

import numpy as np
import pandas as pd

import xrap
from xrap import absorption, fetch_goes_xrs
from xrap.sza import solar_zenith_angle

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public" / "data" / "flare-absorption"

START, END = "2017-09-06T11:00", "2017-09-06T15:00"
STEP_MIN = 2                  # frame cadence (GOES data are 1-min)
DLAT, DLON = 4.0, 4.0         # grid spacing (deg), cell centres
MODELS = ("xrap", "drap2")
FREQS = (5.0, 10.0, 20.0, 30.0)
SQRT_K = 18.0               # byte = round(SQRT_K * sqrt(dB)); 255 <-> ~200 dB


def xrap_commit() -> str:
    repo = Path(xrap.__file__).resolve().parents[2]
    try:
        return subprocess.run(["git", "-C", str(repo), "rev-parse", "--short", "HEAD"],
                              capture_output=True, text=True, check=True).stdout.strip()
    except Exception:
        return "unknown"


def coastlines() -> list[list[list[float]]]:
    import cartopy.io.shapereader as shpreader

    lines = []
    for geom in shpreader.Reader(shpreader.natural_earth("110m", "physical", "coastline")).geometries():
        parts = getattr(geom, "geoms", [geom])
        for g in parts:
            xy = np.asarray(g.coords)
            if len(xy) >= 2:
                lines.append([[round(float(x), 1), round(float(y), 1)] for x, y in xy])
    return lines


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)

    ds = fetch_goes_xrs(START, END, source="sunpy", satellite=15)  # flare-class scale (X9.3 = 9.3e-4)
    flux_1m = ds["xrsb"].to_series()
    frames = pd.date_range(START, END, freq=f"{STEP_MIN}min")
    flux = flux_1m.reindex(frames, method="nearest", tolerance=pd.Timedelta("1min")).interpolate()

    lats = np.arange(-90 + DLAT / 2, 90, DLAT)
    lons = np.arange(-180 + DLON / 2, 180, DLON)
    LAT, LON = np.meshgrid(lats, lons, indexing="ij")

    # solar zenith angle for every frame and cell: [time, lat, lon]
    sza = np.stack([solar_zenith_angle(LAT, LON, t, method="noaa") for t in frames])
    phi = flux.to_numpy()[:, None, None]

    files, peaks = {}, {}
    for model in MODELS:
        for f in FREQS:
            db = absorption(f, sza, phi, model=model)
            peaks[f"{model}_{f:g}"] = round(float(np.nanmax(db)), 2)
            q = np.clip(np.rint(SQRT_K * np.sqrt(np.nan_to_num(db))), 0, 255).astype(np.uint8)
            name = f"{model}_{f:g}MHz.bin"
            (OUT / name).write_bytes(q.tobytes())
            files[f"{model}_{f:g}"] = name

    i_peak = int(np.nanargmax(flux.to_numpy()))
    lat_ss, lon_ss = [], []
    for t in frames:  # subsolar point (for the map marker): the cell with min SZA
        s = solar_zenith_angle(LAT, LON, t, method="noaa")
        k = np.unravel_index(np.nanargmin(s), s.shape)
        lat_ss.append(round(float(lats[k[0]]), 1)); lon_ss.append(round(float(lons[k[1]]), 1))

    meta = {
        "event": "X9.3 solar flare, 2017-09-06 (peak 12:02 UT)",
        "times": [t.strftime("%Y-%m-%dT%H:%MZ") for t in frames],
        "flux_wm2": [float(f"{v:.4e}") for v in flux.to_numpy()],
        "peak_index": i_peak,
        "lats": lats.round(2).tolist(), "lons": lons.round(2).tolist(),
        "models": list(MODELS), "freqs_mhz": list(FREQS),
        "files": files, "encoding": "sqrt", "sqrt_k": SQRT_K, "db_cap": round((255 / SQRT_K) ** 2, 1), "peak_db": peaks,
        "subsolar": {"lat": lat_ss, "lon": lon_ss},
        "provenance": {
            "code": "XRAP (https://github.com/shibaji7/XRAP)",
            "commit": xrap_commit(),
            "function": "xrap.absorption(freq_mhz, sza_deg, xray_wm2, model=...) — one-way vertical absorption",
            "sza": "xrap.sza.solar_zenith_angle(method='noaa')",
            "data": "GOES-15 XRS 0.1–0.8 nm, 1-min science-quality averages via SunPy, flare-class scale (x0.7)",
            "grid": f"{DLAT}° x {DLON}° cell centres, frames every {STEP_MIN} min, {START}–{END} UT",
            "script": "tools/explorers/flare_absorption.py (website repo)",
            "xrap_reference": "Fiori, Chakraborty & Nikitina (2022), JASTP, doi:10.1016/j.jastp.2022.105843",
        },
    }
    (OUT / "meta.json").write_text(json.dumps(meta, separators=(",", ":")))
    (OUT / "coast.json").write_text(json.dumps(coastlines(), separators=(",", ":")))
    size = sum(p.stat().st_size for p in OUT.iterdir())
    print(f"{len(frames)} frames, grid {len(lats)}x{len(lons)}, {len(files)} cubes, {size/1e6:.2f} MB -> {OUT}")
    print("peaks (dB):", peaks)


if __name__ == "__main__":
    main()
