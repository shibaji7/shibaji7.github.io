"""LinkedIn / article figure: recorded vs SCUBAS cable voltage, TAT-1 (Feb 1958) and TAT-8 (Mar 1989).

Data and model output from the paper's public release: Chakraborty (2025), Legacy Storm Analysis, Zenodo,
doi:10.5281/zenodo.17653406 (v1.0.0, CC BY 4.0). Recorded voltages were digitised for the paper from Axe (1968)
Fig. 6 (TAT-1) and Medford et al. (1989) Figs. 2-3 (TAT-8). Model = -Vt, the sign data_compare.py plots.
Scores (r, amplitude-weighted PE) come from numbers.json (skill.py), recomputed here, not the paper's.

    python make_fig.py <path to SubmarineCableSuperStromAnalysis-1.0.0>   -> ../figure.png
"""
import datetime as dt
import json
import sys
from pathlib import Path

import pandas as pd

sys.path.insert(0, str(Path.home() / "Claude-LinkedIn/py"))
from scistudio import figstyle as fs  # noqa: E402  (house style; outside this repo, delete this import and the fs.* lines)

fs.use()
import matplotlib.dates as mdates  # noqa: E402
import matplotlib.pyplot as plt  # noqa: E402

Z = Path(sys.argv[1])
HERE = Path(__file__).resolve().parent
N = json.loads((HERE / "numbers.json").read_text())
OBS, MOD = "k", "#c0392b"

panels = [
    ("(a) 11 February 1958 · TAT-1, Newfoundland to Scotland · 1 magnetometer (Eskdalemuir)",
     "data/1958/Voltage/TAT1Volt-rescale.csv", "data/1958/TAT1SimVolt.csv",
     dt.datetime(1958, 2, 11, 1), dt.datetime(1958, 2, 11, 4, 30), (-3000, 2600), "1958_TAT1_0100_0430",
     "UT, 11 Feb 1958", mdates.MinuteLocator(byminute=[0, 30])),
    ("(b) 13 March 1989, storm sudden commencement · TAT-8, New Jersey to Cornwall",
     "data/1989/Voltage/SSC-rescale.csv", "data/1989/TAT8SimVolt.csv",
     dt.datetime(1989, 3, 13, 1), dt.datetime(1989, 3, 13, 2), (-25, 100), "1989_TAT8_SSC_0100_0200",
     "UT, 13 Mar 1989", mdates.MinuteLocator(byminute=[0, 15, 30, 45])),
    ("(c) 13–14 March 1989, main phase · TAT-8 · 3 magnetometers (FRD, STJ, HAD)",
     "data/1989/Voltage/TAT8Volt-rescale.csv", "data/1989/TAT8SimVolt.csv",
     dt.datetime(1989, 3, 13, 12), dt.datetime(1989, 3, 14, 12), (-550, 550), "1989_TAT8_main_13d12_14d12",
     "UT, 13–14 Mar 1989", mdates.HourLocator(byhour=range(0, 24, 3))),
]

fig, axes = plt.subplots(3, 1, figsize=(12, 13.5))
fig.subplots_adjust(left=0.09, right=0.97, top=0.865, bottom=0.07, hspace=0.52)
for ax, (title, ocsv, mcsv, t0, t1, ylim, key, xl, loc) in zip(axes, panels):
    o = pd.read_csv(Z / ocsv, parse_dates=["Time"])
    m = pd.read_csv(Z / mcsv, parse_dates=["Time"])
    o, m = o[(o.Time >= t0) & (o.Time < t1)], m[(m.Time >= t0) & (m.Time < t1)]
    ax.axhline(0, color="0.7", lw=0.8)
    ax.plot(m.Time, -m["Vt(v)"], color=MOD, lw=1.6, label="SCUBAS model")
    ax.plot(o.Time, o.Voltage, "o", ms=3.2, color=OBS, label="recorded on the cable (digitised)")
    s = N[key]
    ax.text(0.01, 0.95, f"r = {s['r']:.2f}   ·   amplitude-weighted PE = {s['amplitude_weighted']['wPE']:.2f}",
            transform=ax.transAxes, fontsize=12, va="top",
            bbox=dict(boxstyle="round,pad=0.3", fc="white", ec="0.8"))
    ax.set(xlim=(t0, t1), ylim=ylim, ylabel="cable voltage (V)", xlabel=xl)
    ax.xaxis.set_major_locator(loc)
    ax.xaxis.set_major_formatter(mdates.DateFormatter("%H:%M"))
    ax.set_title(title, loc="left", fontsize=13)
    ax.legend(loc="upper right", fontsize=10.5, framealpha=0.92)

fig.text(0.09, 0.955, "Two superstorms, 31 years apart: SCUBAS against what the cables recorded",
         fontsize=19, weight="bold")
fig.text(0.09, 0.925, "Voltage on trans-Atlantic telephone cables TAT-1 (1958) and TAT-8 (1989) · "
         "Chakraborty et al. (2026), Space Weather", fontsize=13)
fig.text(0.09, 0.899, "r: correlation; PE: Nash–Sutcliffe efficiency, each point weighted by |recorded voltage| "
         "(recomputed from the public data release)", fontsize=10.5, color="0.35")
fig.text(0.01, 0.008, "Recorded: digitised from Axe (1968), Winckler et al. (1959) and Medford et al. (1989) · Magnetometers: BGS, USGS, NRCan · "
         "Data + model: Zenodo 10.5281/zenodo.17653406 · S. Chakraborty, ERAU", fontsize=9.5, color="0.4")
assert not fs.check_cmaps(fig)
fig.savefig(HERE.parent / "figure.png", dpi=200)
print("wrote", HERE.parent / "figure.png")
