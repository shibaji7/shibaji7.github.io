"""Export data for the D-region profile explorer (/explore/d-region.html).

Runs Shibaji's raidpy SWF pipeline (Chakraborty et al. 2021, Radio Science) for the event in its
own example, examples/swf_nvis_ott_20150311.py: the GOES X2.1 flare of 2015-03-11 seen by the
Ottawa (OTT) riometer, 45.4°N 75.5°W, 30 MHz, 16:00-19:00 UT, F10.7 = 148 / 134.

compute_swf() returns only column-integrated absorption, so this script records the altitude
profiles it computes internally (electron density, the four collision frequencies, and the
absorption coefficient for each dispersion formulation) by wrapping the functions compute_swf
calls. Nothing is recomputed outside raidpy.

    conda activate scistudio
    python tools/explorers/d_region.py

Output: public/data/d-region/profiles.json
"""

from __future__ import annotations

import json
from datetime import datetime, timedelta
from pathlib import Path

import numpy as np

import raidpy
import raidpy.swf as swf
from raidpy import Config, NVISPath, compute_swf
from raidpy.goes.fetcher import fetch_xrs

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public" / "data" / "d-region"

EVENT = datetime(2015, 3, 11, 16, 0)
HOURS, DT_MIN = 3.0, 1.0
LAT, LON = 45.4, -75.5
FREQ_HZ = 30.0e6
F107D, F107A = 148.0, 134.0
KEEP_EVERY = 2  # export every 2nd minute
FORMS = ["ah_sn", "ah_cc", "ah_mb", "sw_me"]  # order of integrate_path calls inside compute_swf


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    cfg = Config()

    rec = {"ne": [], "nu": [], "kappa": []}
    orig_col, orig_int = swf.compute_collision, swf.integrate_path

    def col_wrap(*a, **k):
        c = orig_col(*a, **k)
        rec["ne"].append(np.asarray(k["ne"], float).copy())
        rec["nu"].append({n: np.asarray(getattr(c, n), float).copy() for n in ("nu_ft", "nu_sn", "nu_av_cc", "nu_av_mb")})
        return c

    def int_wrap(kappa_dB_m, mu, ds_m, freq_hz):
        rec["kappa"].append(np.asarray(kappa_dB_m, float).copy() * 1e3)  # dB/km
        return orig_int(kappa_dB_m, mu, ds_m, freq_hz)

    goes = fetch_xrs(EVENT, EVENT + timedelta(hours=HOURS), config=cfg)
    swf.compute_collision, swf.integrate_path = col_wrap, int_wrap
    try:
        path = NVISPath(lat=LAT, lon=LON, freq_hz=FREQ_HZ)
        res = compute_swf(date=EVENT, path=path, goes_dataset=goes, f107d=F107D, f107a=F107A,
                          duration_hours=HOURS, dt_min=DT_MIN, config=cfg)
    finally:
        swf.compute_collision, swf.integrate_path = orig_col, orig_int

    nt = len(res.time)
    assert len(rec["ne"]) == nt and len(rec["kappa"]) == 4 * nt, (len(rec["ne"]), len(rec["kappa"]), nt)
    alts = np.asarray(path.alts_km, float)
    keep = np.arange(0, nt, KEEP_EVERY)

    # GOES long-band flux on the output time grid
    gt = goes["time"].values
    xvar = "xrsb_W_m2" if "xrsb_W_m2" in goes else "xrsb"
    gx = goes[xvar].values.astype(float)
    tsec = (res.time - res.time[0]) / np.timedelta64(1, "s")
    gsec = (gt - res.time[0]) / np.timedelta64(1, "s")
    flux = np.interp(tsec, gsec, gx)

    def lg(a):
        return [round(float(v), 3) for v in np.log10(np.maximum(a, 1e-30))]

    kap = np.array(rec["kappa"]).reshape(nt, 4, -1)
    out = {
        "event": "X2.2 solar flare, 2015-03-11 (peak 16:22 UT), above the Ottawa riometer (OTT) 45.4°N 75.5°W",
        "freq_mhz": FREQ_HZ / 1e6,
        "alts_km": alts.tolist(),
        "times": [str(np.datetime_as_string(res.time[i], unit="m")) + "Z" for i in keep],
        "flux_wm2": [float(f"{flux[i]:.4e}") for i in keep],
        "log10_ne_m3": [lg(rec["ne"][i]) for i in keep],
        "log10_nu_s1": {n: [lg(rec["nu"][i][n]) for i in keep] for n in ("nu_ft", "nu_sn", "nu_av_cc", "nu_av_mb")},
        "kappa_db_km": {f: [[round(float(v), 4) for v in kap[i, j]] for i in keep] for j, f in enumerate(FORMS)},
        "beta_db": {f: [round(float(getattr(res, f"beta_{f}")[i]), 3) for i in keep] for f in FORMS},
        "provenance": {
            "code": "raidpy (Shibaji Chakraborty; not yet public)",
            "version": getattr(raidpy, "__version__", "unknown"),
            "function": "raidpy.compute_swf(NVISPath(lat=45.4, lon=-75.5, freq_hz=30e6), f107d=148, f107a=134, 3 h, 1-min steps)",
            "chain": "GOES XRS + EUVAC → Chapman production → GPI 4-species chemistry → collision frequencies (FT, SN, CC, MB) → Appleton–Hartree / Sen–Wyller absorption",
            "background": "IRI-2020 (PyIRI), NRLMSIS 2.0, IGRF-13. The installed PyIRI has no temperature output, so raidpy used Te = Ti = Tn (its documented fallback; valid below ~100 km)",
            "data": "GOES-15 XRS 0.1–0.8 nm via raidpy's fetcher, science-quality (true) irradiance; NOAA flare class = 0.7 × flux",
            "reference": "Chakraborty et al. (2021), Radio Science, doi:10.1029/2021RS007285",
            "script": "tools/explorers/d_region.py (website repo)",
        },
    }
    (OUT / "profiles.json").write_text(json.dumps(out, separators=(",", ":")))
    print(f"{len(keep)} frames x {len(alts)} heights -> {OUT / 'profiles.json'} "
          f"({(OUT / 'profiles.json').stat().st_size / 1e3:.0f} kB)")
    print("peak beta (dB):", {f: round(float(getattr(res, f'beta_{f}').max()), 2) for f in FORMS})


if __name__ == "__main__":
    main()
