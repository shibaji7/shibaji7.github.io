"""Figures and start data for /software/skymamba.html and /explore/ray-paths.html.

Everything is computed with the public release of skymamba (PyPI 0.1.0):

    pip install "skymamba[models,plots,plots3d]==0.1.0"
    python tools/explorers/ray_paths.py section|globe|hops|sweep|layer|ripple     # one figure (all: run each)
    python tools/explorers/ray_paths.py start --api http://127.0.0.1:8000        # first view of the explorer, from the API

`globe`, `hops` and `sweep` run skymamba's own examples (tag v0.1.0 of github.com/shibaji7/skymamba, folder given with --examples).
"""

import argparse
import datetime as dt
import importlib.util
import json
import re
import urllib.request
from pathlib import Path

import numpy as np

SITE = Path(__file__).resolve().parents[2]
IMG = SITE / "public/assets/img/skymamba"
SCENES = SITE / "public/assets/scenes"
DATA = SITE / "public/data/ray-paths"
BLUE, ORANGE, MUTED = "#1b6fb8", "#c2570c", "#6b7a8f"


def tidy(ax):
    ax.spines[["top", "right"]].set_visible(False)
    ax.grid(axis="y", color="#e4e9f0", lw=0.6)
    ax.set_axisbelow(True)


def section():
    """2-D: rays through the PyIRI ionosphere of 8 April 2024, 18:00 UT."""
    from skymamba import plots
    from skymamba.ionosphere.models.iri import iri_medium
    from skymamba.raytrace.ray2d import trace_plane

    when = dt.datetime(2024, 4, 8, 18)
    medium = iri_medium([when], np.arange(24.0, 57.0, 2.0), np.arange(-106.0, -63.0, 2.0), np.arange(64.0, 601.0, 4.0), f107=150.0)
    rays = trace_plane(medium, 14e6, np.arange(4.0, 61.0, 3.0), 60.0, tx_lat_deg=32.0, tx_lon_deg=-100.0)
    print([(str(q.status), round(q.meta["apex_km"])) for q in rays])
    plane = plots.SectionPlane(lat_deg=32.0, lon_deg=-100.0, azimuth_deg=60.0, range_km=2500.0, top_km=500.0)
    with plots.style("page"):
        ax = plots.plot_section(plane, medium, rays=rays)
        ax.figure.savefig(IMG / "rays_iri_2d.png", dpi=200)


def example(folder: Path, name: str):
    spec = importlib.util.spec_from_file_location(name, folder / f"{name}.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.main(IMG)
    page = IMG / f"{name}.html"
    if page.exists():
        html = page.read_text()
        html = html.replace("<head>", f'<head><title>skymamba: {name.replace("_", " ")}</title><meta name="robots" content="noindex"><style>body{margin:0;overflow:hidden}</style>', 1)
        (SCENES / page.name).write_text(html)
        page.unlink()


def layer():
    """A thin level layer: a ray reflects or passes; the wave does both. Exact solution for level layers."""
    import matplotlib.pyplot as plt

    from skymamba import plots
    from skymamba.fullwave.layers1d import reflection_transmission
    from skymamba.ionosphere.structures.sporadic_e import SporadicELayer

    freqs = np.linspace(4e6, 6.5e6, 126)
    with plots.style("page"):
        fig, ax = plt.subplots(figsize=(7.2, 3.5), layout="constrained")
        ax.step([4, 5, 5, 6.5], [100, 100, 0, 0], color=MUTED, lw=1.4, ls=(0, (4, 2)), label="ray")
        for scale, color in ((0.2, BLUE), (0.05, ORANGE)):
            es = SporadicELayer(lat_deg=40.0, lon_deg=-80.0, foEs_hz=5e6, thickness_km=scale)
            z = np.linspace(105.0 - 8 * scale, 105.0 + 8 * scale, 1601)
            power = 100 * reflection_transmission(1e3 * z, es.state(40.0, -80.0, z).added_ne_m3, freqs, incidence_deg=0.0).reflected_power
            ax.plot(freqs / 1e6, power, color=color, lw=2, label=f"wave, layer {1e3 * scale:.0f} m thick")
            print(scale, {f: round(float(np.interp(f * 1e6, freqs, power)), 2) for f in (4.5, 4.8, 5.0, 5.2, 5.5, 6.0)})
        ax.legend(frameon=False, loc="upper right")
        ax.set(xlabel="Frequency (MHz)", ylabel="Reflected power (%)", xlim=(4, 6.5), ylim=(0, 104))
        tidy(ax)
        fig.savefig(IMG / "thin_layer_full_wave.png", dpi=200)


def ripple():
    """Where 6 MHz rays land under a level and under a rippled sporadic-E layer."""
    import matplotlib.pyplot as plt

    from skymamba import plots
    from skymamba.ionosphere.analytic import ChapmanLayer, PerturbedMedium
    from skymamba.ionosphere.structures.sporadic_e import SporadicELayer
    from skymamba.raytrace.ray2d import trace_plane
    from skymamba.tools.geo import distance_km

    night = ChapmanLayer(peak_ne_m3=3e11, peak_km=320.0, scale_km=50.0)
    place = {"lat_deg": 0.0, "lon_deg": 0.0}
    elevation = np.round(np.arange(25.0, 35.01, 0.05), 3)
    with plots.style("page"):
        fig, ax = plt.subplots(figsize=(7.2, 3.5), layout="constrained")
        for name, color, extra in (
            ("rippled layer", ORANGE, {"billow_amplitude_km": 0.5, "billow_wavelength_km": 10.0, "billow_azimuth_deg": 90.0}),
            ("level layer", BLUE, {}),
        ):
            medium = PerturbedMedium(night, [SporadicELayer(**place, foEs_hz=5e6, **extra)])
            rays = trace_plane(medium, 6e6, elevation, 90.0, tx_lat_deg=0.0, tx_lon_deg=0.0)
            km = np.array([float(distance_km(0, 0, q.lat_deg[-1], q.lon_deg[-1])) if q.landed else np.nan for q in rays])
            ax.plot(elevation, km, ".", ms=4.5, color=color, label=name)
            print(name, np.nanmin(km).round(), np.nanmax(km).round(), int(np.isnan(km).sum()), dict(zip(elevation[100:104], km[100:104].round())))
        ax.set(xlabel="Elevation at launch (degrees)", ylabel="Lands at (km)", xlim=(25, 35))
        ax.legend(frameon=False, markerscale=2)
        tidy(ax)
        fig.savefig(IMG / "ripple_landing.png", dpi=200)


def start(api: str):
    """The explorer opens with these answers of the API and asks for new ones when a control moves."""
    q = "lat=32&lon=-100&time=2024-04-08T18:00Z&f107=150&model=iri"
    out = {}
    for key, path in (("rays2d", f"rays2d?freq=14&azimuth=60&elev_min=4&elev_max=60&elev_step=2&{q}"), ("vertical", f"vertical?fmin=1.8&fmax=14&df=0.1&{q}")):
        with urllib.request.urlopen(f"{api}/skymamba/v1/{path}") as f:
            out[key] = json.load(f)
        out[key]["provenance"]["service"] = re.sub(r"dev$", "(start data)", out[key]["provenance"]["service"])
    DATA.mkdir(parents=True, exist_ok=True)
    (DATA / "start.json").write_text(json.dumps(out, separators=(",", ":")))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("what", choices=["section", "globe", "hops", "sweep", "layer", "ripple", "start"])
    p.add_argument("--examples", type=Path)
    p.add_argument("--api", default="http://127.0.0.1:8000")
    a = p.parse_args()
    for d in (IMG, SCENES):
        d.mkdir(parents=True, exist_ok=True)
    names = {"globe": "rays_over_the_earth", "hops": "fan_of_hops_in_3d", "sweep": "beam_sweep_in_3d"}
    if a.what in names:
        example(a.examples, names[a.what])
    elif a.what == "start":
        start(a.api)
    else:
        globals()[a.what]()
