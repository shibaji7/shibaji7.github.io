"""Peak-time delay of 30 MHz riometer absorption behind the GOES-15 X-ray peaks, X2.1 flare of 11 March 2015.

Public inputs, all in one folder (argv[1]):
  g15.nc     https://www.ncei.noaa.gov/data/goes-space-environment-monitor/access/science/xrs/goes15/
             gxrs-l2-irrad_science/2015/03/sci_gxrs-l2-irrad_g15_d20150311_v0-1-0.nc   (2 s)
  norstar_k2_rio-<stn>_20150311_v03.txt
             http://data.phys.ucalgary.ca/sort_by_project/GO-Canada/GO-Rio/txt/2015/03/11/   (5 s)
Two timings per site; delays may come out negative or positive (nothing is filtered on sign):
 1. peak: maximum of a polynomial fitted around the smoothed maximum. Value and 1-sigma are the median and half the
    16-84% range of 800 repeats of the whole procedure, each with resampled noise (30 s blocks) and a random choice of
    smoothing (30-90 s), window (+/- 90-150 s; GOES 45-90 s) and polynomial order (3 or 4). GOES and riometer
    uncertainties are combined. A known-answer test (delayed soft X-ray curve plus the site's own wiggles) gives a second
    error; the larger of the two is the one quoted (sigma_final). Sites with sigma > 60 s are flagged used = false.
 2. curve: the shift of the X-ray curve that best correlates with the absorption, 16:13-16:30 UT; range over four versions
    (flux linear or to the power 0.7; whole flare or 16:13-16:25 UT).
Sites without a usable record: Churchill and Pinawa (no file served), Dawson (sun 3 deg up, no clear flare signal).
Writes delays.json and series.csv.
"""
import json
import sys
from pathlib import Path

import netCDF4 as nc
import astropy.units as u
from astropy.coordinates import AltAz, EarthLocation, get_sun
from astropy.time import Time
from astropy.utils import iers
import numpy as np
import pandas as pd

S, HERE = Path(sys.argv[1]), Path(__file__).resolve().parent
T0 = pd.Timestamp("2015-03-11 16:00")
STN = {"rank": "Rankin Inlet", "gill": "Gillam", "rabb": "Rabbit Lake", "isll": "Island Lake", "fsim": "Fort Simpson",
       "fsmi": "Fort Smith", "mcmu": "Fort McMurray"}
iers.conf.auto_download = False
iers.conf.iers_degraded_accuracy = "ignore"
rng = np.random.default_rng(20150311)


def clean(s):
    med = s.rolling(25, center=True, min_periods=8).median()
    r = s - med
    return s[r.abs() < 3 * 1.4826 * r.abs().median()]


def top(p, H):
    """Time of the maximum of a fitted polynomial inside +/- H (0.5 s grid)."""
    x = np.arange(-H, H + 0.5, 0.5)
    return x[np.argmax(np.polyval(p, x))]


def smooth(t, y, w):
    return pd.Series(y, index=pd.to_timedelta(t, "s")).rolling(f"{w}s", center=True).mean().to_numpy()


def once(t, y, w, H, order):
    c = t[np.nanargmax(smooth(t, y, w))]
    k = np.abs(t - c) <= H
    return c + top(np.polyfit(t[k] - c, y[k], order), H)


def peak(s, Hs=(90, 120, 150), N=800):
    t, y = (s.index - T0).total_seconds().to_numpy(), s.to_numpy(float)
    k = (t > 960) & (t < 1740)                       # 16:16-16:29 UT
    t, y = t[k], y[k]
    n = max(1, int(round(30 / np.median(np.diff(t)))))
    base = smooth(t, y, 60)
    res = y - base
    got = []
    for _ in range(N):
        st = rng.integers(0, len(t) - n + 1, len(t) // n + 1)
        e = np.concatenate([res[i:i + n] for i in st])[:len(t)]
        got.append(once(t, base + e, int(rng.choice([30, 45, 60, 90])), int(rng.choice(Hs)), int(rng.choice([3, 4]))))
    lo, mid, hi = np.percentile(got, [16, 50, 84])
    return float(mid), float((hi - lo) / 2)


def curve_shift(a, x):
    """Shift (s) of X-ray series x that best matches absorption a, for four versions of the comparison."""
    g1 = np.arange(0, 2700.0)
    ta, tx = [(q.index - T0).total_seconds().to_numpy() for q in (a, x)]
    A, X, out = np.interp(g1, ta, a.to_numpy()), np.interp(g1, tx, x.to_numpy()), []
    for p in (1.0, 0.7):
        for end in (1800, 1500):
            v = np.arange(780, end)
            L = np.arange(-120, 241)
            out.append(int(L[np.argmax([np.corrcoef(A[v], X[v - l] ** p)[0, 1] for l in L])]))
    return out


d = nc.Dataset(S / "g15.nc")
gt = pd.to_datetime(nc.num2date(d["time"][:], d["time"].units, only_use_cftime_datetimes=False,
                                only_use_python_datetimes=True))
g = pd.DataFrame({"sxr": d["b_flux"][:].filled(np.nan), "hxr": d["a_flux"][:].filled(np.nan),
                  "flag": d["b_flags"][:].filled(9999) + d["a_flags"][:].filled(9999)}, index=gt)
g = g["2015-03-11 16:05":"2015-03-11 16:45"]
assert (g.flag == 0).all()
P = {k: peak(g[k].dropna(), (45, 60, 90)) for k in ("sxr", "hxr")}   # smooth 2 s curves: narrower windows
out = {"units": "s", "xray": {}, "stations": {}}
for k, (v, e) in P.items():
    out["xray"][k] = dict(peak=str((T0 + pd.Timedelta(v, "s")).round("s")), sigma=round(e, 1), max_flux=float(g[k].max()))
ser = [g[["sxr", "hxr"]].resample("5s").mean()]
for s, name in STN.items():
    hd = dict(l[1:].split(":", 1) for l in open(S / f"norstar_k2_rio-{s}_20150311_v03.txt").read().splitlines()[:12]
              if ":" in l)
    la, lo = float(hd["Site Geodetic Latitude"]), (float(hd["Site Geodetic Longitude"]) + 180) % 360 - 180
    tm = Time("2015-03-11T16:22:00")
    sza = 90 - get_sun(tm).transform_to(AltAz(obstime=tm, location=EarthLocation(lat=la * u.deg, lon=lo * u.deg))).alt.deg
    x = pd.read_csv(S / f"norstar_k2_rio-{s}_20150311_v03.txt", sep=r"\s+", comment="#", names=["d", "t", "a", "v"])
    x = x[x.t.str[:2] != "24"]
    x.index = pd.to_datetime(x.d + " " + x.t, format="%d/%m/%y %H:%M:%S")
    raw = x.a["2015-03-11 16:05":"2015-03-11 16:45"]
    c = clean(raw)
    base = c[:"2015-03-11 16:13"].median()
    noise = 1.4826 * (c[:"2015-03-11 16:13"] - base).abs().median()
    v, e = peak(c)
    es, eh = [float(np.hypot(e, P[k][1])) for k in ("sxr", "hxr")]
    cs, ch = curve_shift(c, g.sxr), curve_shift(c, g.hxr)
    pk = c["2015-03-11 16:15":"2015-03-11 16:30"].rolling("60s", center=True).median().max() - base
    out["stations"][s] = dict(name=name, lat=round(la, 2), lon=round(lo, 2), sza=round(float(sza), 1),
                              dropped=int(len(raw) - len(c)), n=int(len(raw)), baseline_dB=round(base, 2),
                              noise_dB=round(float(noise), 3), rise_dB=round(float(pk), 2),
                              peak=str((T0 + pd.Timedelta(v, "s")).round("s")), sigma=round(e, 1),
                              sigma_sxr=round(es, 1), sigma_hxr=round(eh, 1),
                              curve_sxr=cs, curve_hxr=ch,
                              delay_sxr=round(float(v - P["sxr"][0]), 1), delay_hxr=round(float(v - P["hxr"][0]), 1))
    ser.append((c - base).rename(s).resample("5s").mean())
# check on a known answer: the real soft X-ray curve, delayed, plus each site's OWN residuals (correlated wiggles included)
chk = {}
for s in STN:
    a = pd.concat(ser, axis=1)[s].dropna()["2015-03-11 16:13":"2015-03-11 16:35"]     # the flare interval only
    ta = (a.index - T0).total_seconds().to_numpy()
    res = a.to_numpy() - smooth(ta, a.to_numpy(), 120)
    mad = 1.4826 * np.median(np.abs(res - np.median(res)))
    res[np.abs(res) > 5 * mad] = 0.0                                                    # leftover spikes
    q = g.sxr / g.sxr.max() * out["stations"][s]["rise_dB"]
    tq = (q.index - T0).total_seconds().to_numpy()
    for true in (0, 60):
        got = []
        for i in range(30):
            y = pd.Series(np.interp(ta, tq + true, q.to_numpy()) + np.roll(res, 37 * i + 11), index=a.index)
            got.append(peak(y, N=40)[0] - P["sxr"][0])
        chk[f"{s}_{true}"] = dict(mean=round(float(np.mean(got)), 1), sd=round(float(np.std(got)), 1))
    st = out["stations"][s]
    e = max(st["sigma"], chk[f"{s}_0"]["sd"], chk[f"{s}_60"]["sd"])          # the more cautious error wins
    st["sigma_final_sxr"] = round(float(np.hypot(e, P["sxr"][1])), 1)
    st["sigma_final_hxr"] = round(float(np.hypot(e, P["hxr"][1])), 1)
    st["used"] = bool(e <= 60)
out["synthetic_check"] = chk
pd.concat(ser, axis=1).round(9).to_csv(HERE / "series.csv", index_label="time_ut")
(HERE / "delays.json").write_text(json.dumps(out, indent=1))
print(json.dumps(out, indent=0))
