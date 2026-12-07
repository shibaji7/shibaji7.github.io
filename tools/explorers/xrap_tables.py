"""Export XRAP lookup tables for the live panel (/explore/live.html).

XRAP's one-way absorption is linear in the GOES 0.1-0.8 nm flux (flux_exponent = 1):

    A(f, chi, flux) = flux * G(chi) * F(f)

with G(chi) = reference_absorption(chi, 1 W m-2) (30 MHz, Chapman grazing factor) and
F(f) = scale_frequency(1, 30, f) (f^-1.5 law, saturating below 5 MHz). This script evaluates
both with XRAP itself so the browser only multiplies by the live flux. It also checks the
factorisation against xrap.absorption() directly.

    conda activate scistudio
    python tools/explorers/xrap_tables.py

Output: public/data/live/xrap_tables.json
"""

from __future__ import annotations

import json
import subprocess
from pathlib import Path

import numpy as np

import xrap
from xrap.absorption import absorption, load_coefficients, reference_absorption, scale_frequency

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public" / "data" / "live"
CHI = np.round(np.arange(0.0, 100.0 + 1e-9, 0.05), 2)  # deg; XRAP is zero past the terminator (~99.6)
FREQS = np.round(np.arange(2.0, 30.0 + 1e-9, 0.5), 1)  # MHz


def main() -> None:
    c = load_coefficients("xrap")
    G = reference_absorption(CHI, 1.0)  # dB per (W m-2) at 30 MHz
    F = scale_frequency(1.0, c["f0_mhz"], FREQS, n=c["freq_exponent"], f_sat_mhz=c["freq_saturation_mhz"])

    # check the factorisation against the public entry point on a grid of inputs
    rng = np.random.default_rng(1)
    ci = rng.integers(0, len(CHI), 400); fi = rng.integers(0, len(FREQS), 400)
    flux = 10 ** rng.uniform(-7, -3, 400)
    ref = absorption(FREQS[fi], CHI[ci], flux, model="xrap")
    fac = flux * G[ci] * F[fi]
    err = float(np.max(np.abs(ref - fac) / np.maximum(ref, 1e-12)))
    assert err < 1e-9, err

    repo = Path(xrap.__file__).resolve().parents[2]
    commit = subprocess.run(["git", "-C", str(repo), "rev-parse", "--short", "HEAD"], capture_output=True, text=True).stdout.strip()
    out = {
        "chi_deg": CHI.tolist(), "g_db_per_wm2": [round(float(v), 4) for v in G],
        "freq_mhz": FREQS.tolist(), "f_factor": [float(f"{v:.6g}") for v in F],
        "provenance": {
            "code": f"XRAP {getattr(xrap, '__version__', '')} (commit {commit}), github.com/shibaji7/XRAP",
            "form": "A(f, chi, flux) = flux * G(chi) * F(f); G = xrap.absorption.reference_absorption(chi, 1) "
                    "(30 MHz, Chapman grazing), F = scale_frequency(1, 30, f) (f^-1.5, saturating below 5 MHz)",
            "check": f"matches xrap.absorption(model='xrap') to {err:.1e} relative on 400 random inputs",
            "reference": "Fiori, Chakraborty & Nikitina (2022), JASTP, doi:10.1016/j.jastp.2022.105843",
            "script": "tools/explorers/xrap_tables.py (website repo)",
        },
    }
    OUT.mkdir(parents=True, exist_ok=True)
    f = OUT / "xrap_tables.json"
    f.write_text(json.dumps(out, separators=(",", ":")))
    print(f"-> {f} ({f.stat().st_size / 1e3:.0f} kB); factorisation error {err:.1e}")
    for chi, fr, fl in [(0, 30, 1e-4), (30, 10, 1e-4), (60, 5, 1e-5), (95, 10, 1e-4)]:
        print(f"check: chi={chi} f={fr} flux={fl:g} -> XRAP {float(absorption(fr, chi, fl)):.3f} dB")


if __name__ == "__main__":
    main()
