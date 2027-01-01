"""Export data for the 2017 eclipse explorer (/explore/eclipse-2017.html).

Measurements
  Lusk, Boulder: foF1 and foF2 scaled by hand from ionograms, the values used in Chakraborty et al. (2025),
      https://doi.org/10.1029/2024EA004007; files database/Ionosonde/{lusk,boulder}.sav in
      https://github.com/shibaji7/SolarEclipse
  Alpena, Austin, Millstone Hill: automatic scaling from GIRO DIDBase (CC BY-NC-SA 4.0), saved in
      tools/explorers/eclipse_2017/ from https://lgdc.uml.edu/fastchar/getbest
Obscuration: share of the Sun's disc covered by the Moon, from the Sun and Moon positions in astropy.

    conda activate scistudio
    python tools/explorers/eclipse_2017.py [path/to/SolarEclipse]
"""
import csv, datetime as dt, json, re, subprocess, sys
from pathlib import Path
import astropy, astropy.units as u, numpy as np
from astropy.coordinates import AltAz, EarthLocation, get_body, solar_system_ephemeris
from astropy.time import Time
from astropy.utils import iers
from scipy.io import readsav

iers.conf.auto_download = False; iers.conf.auto_max_age = None
ROOT = Path(__file__).resolve().parents[2]; OUT = ROOT / "public/data/eclipse-2017"
SRC = Path(sys.argv[1] if len(sys.argv) > 1 else "~/Research/code_backups/SolarEclipse").expanduser()
T0 = dt.datetime(2017, 8, 21, 16); N = 271  # 16:00 to 20:30 UT, every minute
ALT = 150  # km, near the F1 layer, as in the paper
MIN_CS = 50  # GIRO autoscaling confidence score


def obscuration(lat, lon, alt=ALT):
    """Fraction of the solar disc area covered, seen from (lat, lon, alt km)."""
    loc = EarthLocation(lat=lat * u.deg, lon=lon * u.deg, height=alt * u.km)
    t = Time([T0 + dt.timedelta(minutes=i) for i in range(N)])
    with solar_system_ephemeris.set("builtin"):
        fr = AltAz(obstime=t, location=loc)
        s, m = (get_body(b, t, loc).transform_to(fr) for b in ("sun", "moon"))
    d = s.separation(m).rad
    r = np.arcsin((695700 * u.km / s.distance).to_value("")); R = np.arcsin((1737.4 * u.km / m.distance).to_value(""))
    o = np.zeros(N); inside = d <= abs(R - r); o[inside] = np.minimum(1, (R / r) ** 2)[inside]
    p = (d < R + r) & ~inside; d, r, R = d[p], r[p], R[p]
    a = (r**2 * np.arccos((d**2 + r**2 - R**2) / (2 * d * r)) + R**2 * np.arccos((d**2 + R**2 - r**2) / (2 * d * R))
         - 0.5 * np.sqrt((-d + r + R) * (d + r - R) * (d - r + R) * (d + r + R)))
    o[p] = a / (np.pi * r**2)
    return o


def paper(name):
    s = readsav(SRC / f"database/Ionosonde/{name}.sav")
    return {k: [[int(t), round(float(v), 2)] for t, v in zip(s["timevals"], s[f]) if v > 0] for k, f in (("f1", "fof1"), ("f2", "fof2"))}


def giro(code):
    txt = (Path(__file__).parent / f"eclipse_2017/{code}.txt").read_text(); out = {"f1": [], "f2": []}
    for l in txt.splitlines():
        if not l.startswith("2017"): continue
        c = l.split(); t = (dt.datetime.fromisoformat(c[0][:19]) - T0).total_seconds() / 60
        if 0 <= t < N and int(c[1]) >= MIN_CS:
            for k, j in (("f2", 2), ("f1", 4)):
                if c[j] != "---": out[k].append([round(t, 1), round(float(c[j]), 2)])
    lat, lon = map(float, re.search(r"GEO \(\s*([\d.]+) N\s+([\d.]+) E", txt).groups())
    return out, lat, round(lon - 360, 1)


st = []
for id_, name, lat, lon in (("lusk", "Lusk, Wyoming", 42.7625, -104.4522), ("boulder", "Boulder, Colorado", 40.015, -105.2705)):
    st.append(dict(id=id_, name=name, lat=lat, lon=lon, source="paper", **paper(id_)))
for id_, name, code in (("alpena", "Alpena, Michigan", "AL945"), ("austin", "Austin, Texas", "AU930"), ("millstone", "Millstone Hill, Massachusetts", "MHJ45")):
    v, lat, lon = giro(code); st.append(dict(id=id_, name=name, lat=lat, lon=lon, source="giro", code=code, **v))
for s in st:
    g, o = obscuration(s["lat"], s["lon"], 0), obscuration(s["lat"], s["lon"])
    s["obsc"] = [round(float(x), 3) for x in o]; s["max_ground"] = round(float(g.max()), 3)
    print(f"{s['name']:32s} max {o.max():.3f} at {T0 + dt.timedelta(minutes=int(o.argmax())):%H:%M} (ground {g.max():.3f})  F1 {len(s['f1'])}  F2 {len(s['f2'])}")
path = [[(dt.datetime.fromisoformat(r["Time"]) - T0).total_seconds() / 60, float(r["Center_Latitude"]), float(r["Center_Longitude"])]
        for r in csv.DictReader(open(SRC / "dataset/August21Eclipse.csv"))
        if "17:10" <= r["Time"][-5:] <= "18:52"]  # North American part of the centre line
commit = subprocess.check_output(["git", "-C", str(SRC), "rev-parse", "--short", "HEAD"], text=True).strip()
OUT.mkdir(parents=True, exist_ok=True)
(OUT / "eclipse_2017.json").write_text(json.dumps(dict(t0="2017-08-21T16:00Z", n=N, alt_km=ALT, stations=st, path=path,
    provenance=dict(paper_code=f"shibaji7/SolarEclipse @ {commit}", geometry=f"astropy {astropy.__version__}", giro="GIRO DIDBase, CC BY-NC-SA 4.0")), separators=(",", ":")))
print((OUT / "eclipse_2017.json").stat().st_size, "bytes;", len(path), "path points")
