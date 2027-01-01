"""Route map for the "Internet Apocalypse" article: the TAT-8 route and section depths used in SCUBAS.

    conda activate scistudio && python tools/tat8_map.py
Input: public/data/cable-voltage/tat8_1989.json. Output: public/assets/img/tat8_route.png
"""
import json, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt, cartopy.crs as ccrs, cartopy.feature as cf
d = json.load(open("public/data/cable-voltage/tat8_1989.json"))["sections"]
pc = ccrs.PlateCarree(); fig = plt.figure(figsize=(10.24, 5.4), dpi=150, facecolor="white")
ax = fig.add_axes([0.01, 0.1, 0.98, 0.8], projection=ccrs.LambertConformal(central_longitude=-40, central_latitude=45)); ax.set_extent([-78, -2, 31, 58], pc)
ax.add_feature(cf.OCEAN.with_scale("110m"), facecolor="#eef3f8"); ax.add_feature(cf.LAND.with_scale("50m"), facecolor="#d9d6cd", edgecolor="#9a968a", lw=.5); ax.spines["geo"].set_visible(False)
col = lambda s: "#d98a1a" if s["seawater_m"] < 1000 else "#5b8fd6" if s["seawater_m"] <= 3000 else "#1f4e9c"
for s in d:
    a, b = s["from"], s["to"]; ax.plot([a["lon"], b["lon"]], [a["lat"], b["lat"]], color=col(s), lw=4, solid_capstyle="round", transform=pc)
    ax.plot(a["lon"], a["lat"], "o", color="white", mec="#222", ms=4, transform=pc, zorder=5)
ax.plot(d[-1]["to"]["lon"], d[-1]["to"]["lat"], "o", color="white", mec="#222", ms=4, transform=pc, zorder=5)
for t, lo, la, ha in (("New Jersey", -75.6, 41.6, "right"), ("Britain", -2.6, 53.2, "center"), ("Mid-Atlantic Ridge, about 3,000 m", -23.5, 42.2, "center"), ("Deep ocean, 4,000 to 5,200 m", -57, 34.9, "center")):
    ax.text(lo, la, t, transform=pc, ha=ha, fontsize=11, color="#222")
for i, (c, t) in enumerate((("#d98a1a", "Continental shelf, 100 m"), ("#5b8fd6", "Mid-Atlantic Ridge"), ("#1f4e9c", "Deep ocean"))):
    fig.text(.05 + .25 * i, .045, "━", color=c, fontsize=18, va="center"); fig.text(.08 + .25 * i, .045, t, fontsize=10.5, va="center", color="#222")
km = sum(s["length_km"] for s in d)
fig.text(.03, .94, f"TAT-8, the first trans-Atlantic fiber-optic cable: {km:,.0f} km in nine modelled sections", fontsize=13, weight="bold", color="#222", va="center")
fig.savefig("public/assets/img/tat8_route.png"); print(round(km))
