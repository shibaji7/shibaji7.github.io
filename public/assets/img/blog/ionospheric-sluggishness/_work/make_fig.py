"""Figure for the sluggishness post -> ../figure.png. Reads delays.json and series.csv (both written by measure.py;
series.csv holds University of Calgary samples, so it stays local: their policy does not allow redistribution). Env: scistudio."""
import json
import sys
from pathlib import Path

import pandas as pd

sys.path.insert(0, str(Path.home() / "Claude-LinkedIn/py"))
from scistudio import figstyle as fs  # noqa: E402  (house style; outside this repo, delete this line and the fs.* lines)

fs.use()
import matplotlib.dates as mdates  # noqa: E402
import matplotlib.pyplot as plt  # noqa: E402

H = Path(__file__).resolve().parent
D = json.loads((H / "delays.json").read_text())
s = pd.read_csv(H / "series.csv", parse_dates=["time_ut"], index_col=0)["2015-03-11 16:12":"2015-03-11 16:36"]
HX, SX, K = "#2b6cb0", "#d9822b", "k"
fig = plt.figure(figsize=(12, 13.5))
a = fig.add_axes([0.10, 0.475, 0.80, 0.375])
b = fig.add_axes([0.27, 0.10, 0.31, 0.285])
cc = fig.add_axes([0.61, 0.10, 0.31, 0.285])
r = D["stations"]["rank"]
pk = {"hxr": D["xray"]["hxr"]["peak"], "sxr": D["xray"]["sxr"]["peak"], "rank": r["peak"]}
a.plot(s.index, s.hxr / D["xray"]["hxr"]["max_flux"], color=HX, lw=2, label="hard X-rays, 0.05–0.4 nm (GOES-15)")
a.plot(s.index, s.sxr / D["xray"]["sxr"]["max_flux"], color=SX, lw=2, label="soft X-rays, 0.1–0.8 nm (GOES-15)")
a.set(ylim=(-0.12, 1.32), ylabel="X-ray flux (fraction of its peak)", xlabel="UT, 11 March 2015")
a.set_yticks([0, 0.25, 0.5, 0.75, 1.0])
c = a.twinx()
c.plot(s.index, s["rank"], "o", ms=3.4, color=K, label="radio absorption, Rankin Inlet (30 MHz)")
c.set(ylim=(-0.12 * 1.45, 1.32 * 1.45), ylabel="absorption above pre-flare level (dB)")
c.grid(False)
for k, col, y, ha, dx, lab in (("hxr", HX, 1.16, "right", -8, "hard X-ray peak"), ("sxr", SX, 1.08, "right", -8, "soft X-ray peak"),
                               ("rank", K, 1.16, "left", 8, "absorption peak")):
    t = pd.Timestamp(pk[k])
    a.axvline(t, color=col, lw=1.3, ls="--")
    a.annotate(f"{lab} {t:%H:%M:%S}", (t, y), xytext=(dx, 0), textcoords="offset points", ha=ha, va="center", color=col,
               fontsize=11.5, bbox=dict(fc="white", ec="none", pad=1))
a.xaxis.set_major_locator(mdates.MinuteLocator(byminute=range(0, 60, 4)))
a.xaxis.set_major_formatter(mdates.DateFormatter("%H:%M"))
a.set_xlim(s.index[0], s.index[-1])
h1, l1 = a.get_legend_handles_labels(); h2, l2 = c.get_legend_handles_labels()
c.legend(h1 + h2, l1 + l2, loc="lower right", bbox_to_anchor=(1.0, 0.60), fontsize=10.5, framealpha=1)
a.set_title("(a) One flare, one riometer: absorption peaks about a minute after the hard X-rays", loc="left", fontsize=14)

rows = sorted((v for v in D["stations"].values() if v["used"]), key=lambda v: v["sza"])
n = len(rows)
for i, v in enumerate(rows):
    y = n - i
    b.errorbar(v["delay_hxr"], y + 0.15, xerr=v["sigma_final_hxr"], fmt="s", ms=7, color=HX, capsize=3, lw=1.5)
    b.errorbar(v["delay_sxr"], y - 0.15, xerr=v["sigma_final_sxr"], fmt="o", ms=7, color=SX, capsize=3, lw=1.5)
    for q, col, m, dy in (("curve_hxr", HX, "s", 0.15), ("curve_sxr", SX, "o", -0.15)):
        w = sorted(v[q]); cc.plot([w[0], w[-1]], [y + dy] * 2, color=col, lw=1.5)
        cc.plot(sum(w[1:3]) / 2, y + dy, m, ms=7, color=col)
b.plot(91, 0.15, "s", ms=8, mfc="white", mec=HX, mew=2); b.plot(46, -0.15, "o", ms=8, mfc="white", mec=SX, mew=2)
cc.plot(80, -0.15, "o", ms=8, mfc="white", mec=SX, mew=2)
for z in (b, cc):
    z.axvline(0, color="0.4", lw=1); z.axhline(0.5, color="0.8", lw=0.8)
    z.set(ylim=(-0.6, n + 0.6), xlim=(-45, 235)); z.set_xticks([0, 60, 120, 180])
    z.tick_params(axis="y", which="minor", left=False, right=False)
b.set_yticks(range(n, -1, -1), [f"{v['name']} (sun {90 - v['sza']:.0f}° up)" for v in rows] + ["Ottawa, 2021 paper"], fontsize=11)
cc.set_yticks(range(n, -1, -1), [""] * (n + 1))
b.set_xlabel("delay of the absorption peak (s)"); cc.set_xlabel("delay of the whole curve (s)")
cc.plot([], [], "s", color=HX, ms=7, label="behind hard X-rays"); cc.plot([], [], "o", color=SX, ms=7, label="behind soft X-rays")
cc.legend(loc="lower right", bbox_to_anchor=(1.0, 0.16), fontsize=10.5, framealpha=1)
b.set_title("(b) Timing the peaks", loc="left", fontsize=14); cc.set_title("(c) Shifting the whole curve to fit", loc="left", fontsize=14)
fig.text(0.10, 0.945, "The ionosphere is sluggish: X2.1 flare, 11 March 2015", fontsize=20, weight="bold")
fig.text(0.10, 0.912, "How long after the X-rays does shortwave absorption peak? Eight sites in Canada, 30 MHz riometers", fontsize=13.5)
fig.text(0.10, 0.887, "Bars: (b) 1σ, (c) range over four versions of the fit. Filled: new fits to public data. Open: Chakraborty et al. (2021), JGR Space Physics",
         fontsize=10.5, color="0.35")
fig.text(0.02, 0.018, "GOES-15 XRS: NOAA NCEI · Riometers: GO-Canada, University of Calgary (Canadian Space Agency) · Ottawa: NRCan, "
         "from the paper · S. Chakraborty, ERAU", fontsize=9.5, color="0.4")
assert not fs.check_cmaps(fig)
fig.savefig(H.parent / "figure.png", dpi=200)
