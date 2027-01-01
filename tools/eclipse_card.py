"""Picture for the eclipse explorer's news card: F1 and F2 at Lusk, 21 August 2017 (public/assets/img/eclipse_2017_lusk.png)."""
import json, matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
s = json.load(open("public/data/eclipse-2017/eclipse_2017.json"))["stations"][0]
fig, ax = plt.subplots(figsize=(8, 5), dpi=120); h = lambda m: 16 + m / 60
ax.fill_between([h(i) for i in range(211)], 2, [2 + 4 * v for v in s["obsc"][:211]], color="#222", alpha=.13, lw=0)
ax.plot([h(t) for t, _ in s["f2"]], [v for _, v in s["f2"]], "s", ms=5, color="#3f7ae0"); ax.plot([h(t) for t, _ in s["f1"]], [v for _, v in s["f1"]], "o", ms=5, color="#d98a1a")
ax.text(16.05, 5.25, "F2 layer", color="#222", fontsize=14); ax.text(16.05, 3.85, "F1 layer", color="#222", fontsize=14); ax.text(17.77, 5.3, "Sun covered", color="#555", fontsize=12, ha="center")
ax.set(xlim=(16, 19.5), ylim=(2, 6.1), xlabel="Time (UT), 21 August 2017", ylabel="Critical frequency (MHz)", title="Lusk, Wyoming, under the total eclipse"); ax.spines[["top", "right"]].set_visible(False); ax.grid(alpha=.25)
fig.tight_layout(); fig.savefig("public/assets/img/eclipse_2017_lusk.png")
