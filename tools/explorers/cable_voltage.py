"""Export data for the submarine cable voltage explorer (/explore/cable-voltage.html).

Runs Shibaji's SCUBAS model on its own published case study: the TAT-8 trans-Atlantic cable during
the March 1989 geomagnetic storm (examples/network_1989.py in the SCUBAS repo, which this script
imports so the cable sections, Earth models and magnetometer files are exactly SCUBAS's own).

    conda activate scistudio
    python tools/explorers/cable_voltage.py [path/to/SCUBAS]

Output: public/data/cable-voltage/tat8_1989.json
"""

from __future__ import annotations

import importlib.util
import json
import os
import subprocess
import sys
from pathlib import Path

os.environ.setdefault("MPLBACKEND", "Agg")

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public" / "data" / "cable-voltage"
SCUBAS = Path(sys.argv[1] if len(sys.argv) > 1 else "~/Research/CodeBase/SCUBAS").expanduser()

T0, T1 = pd.Timestamp("1989-03-13 00:00"), pd.Timestamp("1989-03-14 12:00")  # window of SCUBAS's own figures
STEP = 2  # export every 2nd minute
BASELINE_DAY = ("1989-03-12 00:00", "1989-03-12 23:59")  # B baseline: median of the day before
STATIONS = {  # observatory coordinates (IAGA), operators
    "FRD": {"name": "Fredericksburg, USA", "lat": 38.21, "lon": -77.37, "operator": "USGS"},
    "STJ": {"name": "St. John's, Canada", "lat": 47.60, "lon": -52.68, "operator": "NRCan"},
    "HAD": {"name": "Hartland, UK", "lat": 50.99, "lon": -4.48, "operator": "BGS"},
}


def load_example():
    spec = importlib.util.spec_from_file_location("network_1989", SCUBAS / "examples" / "network_1989.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def r(a, nd=1):
    return [round(float(v), nd) for v in a]


def main() -> None:
    sys.path.insert(0, str(SCUBAS))  # use the checkout we read the example from
    import scubas
    from scubas.cables import Cable

    ex = load_example()
    defs = ex.SECTION_DEFINITIONS
    sections = [ex.build_section(c) for c in defs]
    p = Cable(sections, components=["X", "Y"]).tot_params
    w = p.loc[T0:T1].iloc[::STEP]
    print("full-run extremes (SCUBAS sign):", {k: (round(p[k].min(), 1), round(p[k].max(), 1)) for k in ("Vt(v)", "V(v)")})

    secs = []
    for i, (c, s) in enumerate(zip(defs, sections)):
        site = c["profile"]
        water = next((L.thickness for L in site.layers if L.name.lower().startswith("seawater")), 0)
        secs.append({
            "id": c["sec_id"], "kind": site.name, "station": c["station"],
            "length_km": round(float(s.length), 1), "seawater_m": float(water),
            "from": c["edge_locations"]["initial"], "to": c["edge_locations"]["final"],
            "ex_mv_km": r(w[f"E.X.{i:02d}"]), "ey_mv_km": r(w[f"E.Y.{i:02d}"]),
            "v": r(-w[f"V(v).{i:02d}"]),
        })

    stations = {}
    for code, meta in STATIONS.items():
        f = SCUBAS / "examples" / "datasets" / "1989" / f"{code}.csv"
        b = pd.read_csv(f, parse_dates=["Date"]).set_index("Date")
        base = b.loc[BASELINE_DAY[0]:BASELINE_DAY[1], ["X", "Y"]].median()
        bw = b.reindex(w.index)
        stations[code] = {**meta, "dx_nt": r(bw["X"] - base["X"]), "dy_nt": r(bw["Y"] - base["Y"])}

    commit = subprocess.run(["git", "-C", str(SCUBAS), "rev-parse", "--short", "HEAD"], capture_output=True, text=True).stdout.strip()
    out = {
        "event": "Geomagnetic storm of 13–14 March 1989, TAT-8 trans-Atlantic cable (Tuckerton, New Jersey to Widemouth Bay, UK)",
        "times": [t.strftime("%Y-%m-%dT%H:%MZ") for t in w.index],
        "v_cable": r(-w["Vt(v)"]), "v_sections_sum": r(-w["V(v)"]),
        "u_west": r(-w["U0"]), "u_east": r(-w["U1"]),
        "sections": secs, "stations": stations,
        "provenance": {
            "code": f"SCUBAS {scubas.__version__} (commit {commit}), github.com/shibaji7/SCUBAS",
            "function": "examples/network_1989.py: TransmissionLine(...).compile_oml(...).compute_eqv_pi_circuit(['X','Y']) per section → Cable(sections).tot_params",
            "sign": "Voltages are shown with the sign used in SCUBAS's own TAT-8 figure (−V)",
            "data": "1-minute magnetometer data from FRD (USGS), STJ (NRCan) and HAD (BGS), via INTERMAGNET / World Data Centre, shipped with SCUBAS in examples/datasets/1989",
            "baseline": "Magnetic field shown as change from the median of 12 March 1989",
            "earth": "Layered Ocean-Earth conductivity models per section from the Space Weather 1989 study profiles in scubas.datasets.PROFILES",
            "script": "tools/explorers/cable_voltage.py (website repo)",
        },
    }
    OUT.mkdir(parents=True, exist_ok=True)
    f = OUT / "tat8_1989.json"
    f.write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False))
    vc = np.array(out["v_cable"])
    k = int(np.argmax(np.abs(vc)))
    print(f"{len(w)} frames, {len(secs)} sections -> {f} ({f.stat().st_size / 1e3:.0f} kB)")
    print(f"cable voltage in window: min {vc.min():.0f} V, max {vc.max():.0f} V, largest |V| {vc[k]:.0f} V at {out['times'][k]}")
    for s in secs:
        print(s["id"], s["kind"], s["station"], s["length_km"], "km", s["seawater_m"], "m water, |E| max",
              round(max(np.hypot(s["ex_mv_km"], s["ey_mv_km"])), 1), "mV/km")


if __name__ == "__main__":
    main()
