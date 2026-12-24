"""Re-derive the paper's comparison numbers from its public Zenodo release (doi:10.5281/zenodo.17653406, v1.0.0,
CC BY 4.0): digitised cable voltages vs SCUBAS total voltage (-Vt, the sign data_compare.py plots), model
interpolated to the observation times, exactly as data_compare.py does. Prints PE (Nash-Sutcliffe), MdPE, MdAE,
peaks. Writes numbers.json.

    python skill.py <path to SubmarineCableSuperStromAnalysis-1.0.0>
"""
import datetime as dt
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd

Z = Path(sys.argv[1])
HERE = Path(__file__).resolve().parent


def window(obs_csv, sim_csv, t0, t1):
    obs = pd.read_csv(Z / obs_csv, parse_dates=["Time"])
    sim = pd.read_csv(Z / sim_csv, parse_dates=["Time"])
    s = sim[(sim.Time >= t0) & (sim.Time < t1)]
    o = obs[(obs.Time >= t0) & (obs.Time < t1)].sort_values("Time").copy()  # digitised points are not in time order
    ts = (s.Time - s.Time.iloc[0]).dt.total_seconds().to_numpy()
    to = (o.Time - s.Time.iloc[0]).dt.total_seconds().to_numpy()
    o["model"] = np.interp(to, ts, -s["Vt(v)"].to_numpy())
    v, m = o.Voltage.to_numpy(), o.model.to_numpy()
    pe = 1 - np.sum((m - v) ** 2) / np.sum((v - v.mean()) ** 2)
    # weights: (1) time, each digitised sample stands for half the gap to each neighbour (irregular sampling);
    # (2) amplitude, |observed| (storm-time swings count more than quiet intervals)
    t = to.astype(float)
    wt = np.gradient(t) if len(t) > 2 else np.ones_like(t)
    wt = np.clip(wt, 0, None)
    wa = np.abs(v)
    def wstats(w):
        w = w / w.sum()
        vb = np.sum(w * v)
        return dict(wPE=round(float(1 - np.sum(w * (m - v) ** 2) / np.sum(w * (v - vb) ** 2)), 3),
                    wRMSE_V=round(float(np.sqrt(np.sum(w * (m - v) ** 2))), 1),
                    wMAE_V=round(float(np.sum(w * np.abs(m - v))), 1),
                    wBias_V=round(float(np.sum(w * (m - v))), 1))
    rmse = float(np.sqrt(np.mean((m - v) ** 2)))
    i_o, i_m = np.argmax(np.abs(v)), np.argmax(np.abs(-s["Vt(v)"].to_numpy()))
    return dict(n_obs=int(len(o)), PE=round(float(pe), 3), RMSE_V=round(rmse, 1),
                time_weighted=wstats(wt), amplitude_weighted=wstats(wa),
                r=round(float(np.corrcoef(v, m)[0, 1]), 3),
                MdPE_pct=round(float(np.median((v - m) / v) * 100), 1),
                MdAE_V=round(float(np.median(np.abs(m - v))), 1),
                obs_min_V=round(float(v.min())), obs_max_V=round(float(v.max())),
                obs_peak_abs_V=round(float(v[i_o])), obs_peak_time=str(o.Time.iloc[i_o]),
                model_peak_abs_V=round(float(-s["Vt(v)"].iloc[i_m])), model_peak_time=str(s.Time.iloc[i_m]))


out = {
    "1958_TAT1_0100_0430": window("data/1958/Voltage/TAT1Volt-rescale.csv", "data/1958/TAT1SimVolt.csv",
                                  dt.datetime(1958, 2, 11, 1), dt.datetime(1958, 2, 11, 4, 30)),
    "1989_TAT8_SSC_0100_0200": window("data/1989/Voltage/SSC-rescale.csv", "data/1989/TAT8SimVolt.csv",
                                      dt.datetime(1989, 3, 13, 1), dt.datetime(1989, 3, 13, 2)),
    "1989_TAT8_main_13d12_14d12": window("data/1989/Voltage/TAT8Volt-rescale.csv", "data/1989/TAT8SimVolt.csv",
                                         dt.datetime(1989, 3, 13, 12), dt.datetime(1989, 3, 14, 12)),
}
for k, v in out.items():
    print(k, v)
(HERE / "numbers.json").write_text(json.dumps(out, indent=1))
