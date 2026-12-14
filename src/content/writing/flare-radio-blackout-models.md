---
title: "One flare, two models: how much shortwave radio did the Sun take on 10 Sept 2017?"
dek: "A riometer-calibrated absorption model and NOAA's D-RAP X-ray formula disagree 17-fold for the same X8.2 flare. The reason is one line of math, and you can reproduce it in three lines of Python."
date: 2026-12-09
tags: ["space weather", "ionosphere", "HF radio", "solar flares", "open source"]
series: "Flares and HF radio"
builds_on: ["solar-burps"]
related: []
image: "/assets/img/blog/flare-radio-blackout-models/figure.png"
image_alt: "Three panels. Top: GOES X-ray flux rising to an X8.2 flare peak at 16:06 UT on 10 Sept 2017. Middle: 30 MHz one-way radio absorption over Ottawa, 7.4 dB from the riometer-calibrated XRAP model versus 0.4 dB from the D-RAP X-ray formula, about 17 times apart. Bottom: peak absorption rising toward lower HF frequencies for both models."
linkedin_url: "https://lnkd.in/p/eN-pH6AY"
generator: scicomm-studio
---

On 10 September 2017 the Sun produced an X8.2 flare, the second-largest of Solar Cycle 24 after
the X9.3 four days earlier. Light takes about eight minutes to reach Earth, so the X-rays arrived
with no warning beyond the flare itself. Within minutes the sunlit half of the planet had a more
strongly ionized lower ionosphere, and shortwave radio on that side of the world faded.

This is a *shortwave fadeout* (SWF). My PhD was about measuring and modelling it with SuperDARN HF
radars, and it remains one of the most immediate space-weather effects: no storm cloud crossing
interplanetary space, no days of lead time, just X-rays.


<div class="fig-wrap">
  <img src="/assets/img/blog/flare-radio-blackout-models/figure.png" alt="Three panels. Top: GOES X-ray flux rising to an X8.2 flare peak at 16:06 UT on 10 Sept 2017. Middle: 30 MHz one-way radio absorption over Ottawa, 7.4 dB from the riometer-calibrated XRAP model versus 0.4 dB from the D-RAP X-ray formula, about 17 times apart. Bottom: peak absorption rising toward lower HF frequencies for both models." loading="lazy">
  <p class="fig-cap">Three panels. Top: GOES X-ray flux rising to an X8.2 flare peak at 16:06 UT on 10 Sept 2017. Middle: 30 MHz one-way radio absorption over Ottawa, 7.4 dB from the riometer-calibrated XRAP model versus 0.4 dB from the D-RAP X-ray formula, about 17 times apart. Bottom: peak absorption rising toward lower HF frequencies for both models. Data: see acknowledgements.</p>
</div>

## What actually absorbs the signal?

Shortwave (HF, 3–30 MHz) signals bounce off the upper ionosphere, which is how a radio in Florida
can talk to one in Ireland. To get there, they cross the lowest layer, the **D-region**, roughly
60–90 km up. The air there is dense enough that free electrons, driven back and forth by the radio
wave, keep colliding with neutral molecules. Each collision turns a little of the wave's energy into
heat. More electrons means more collisions, which means more absorption.

Solar X-rays at 0.1–0.8 nm (the GOES band that defines flare classes A, B, C, M and X) reach down to
the D-region and ionize it, so absorption rises during a flare and decays over the following hour.

## The figure, panel by panel

**Top: the driver.** GOES-15 X-ray flux on a log scale (NOAA flare-class scale). It climbs past
M-class (10⁻⁵ W m⁻²) and X-class (10⁻⁴ W m⁻²), peaks at 16:06 UT, then takes more than an hour to
fall back below X-class.

**Middle: the response over Ottawa at 30 MHz.** Ottawa (45.4°N, 75.7°W) was in late morning at the
flare peak (solar zenith angle about 42°), inside the region where XRAP was calibrated. I used 30 MHz
because that is the riometers' frequency. Both curves take the *same* X-ray input and report
one-way absorption:

- **The D-RAP X-ray formula** (NOAA's D-Region Absorption Prediction, implemented in XRAP) peaks at
  **0.4 dB**.
- **XRAP**, the riometer-calibrated form of Fiori, Chakraborty & Nikitina (2022), peaks at
  **7.4 dB**, about 17 times larger. It stays above 3 dB for 40 minutes.

**Bottom: frequency matters.** Both models scale with frequency as f⁻¹·⁵, so absorption climbs
toward lower frequencies. At 10 MHz XRAP gives about 39 dB at the peak. For scale, 10 dB already
means 90% of the signal power is lost, and a skywave link crosses the D-region twice.

## Why 17×? It is built into the formulas

D-RAP first computes a *highest affected frequency* (HAF) that grows with the **logarithm** of the
X-ray flux, then converts it to absorption. The riometer-fitted model makes absorption proportional
to the flux itself, so it is **linear** in X-ray flux. For C-class flares the ranking actually flips and the D-RAP formula gives *more* absorption (see the XRAP docs). For an
X8 flare, a logarithm and a straight line are far apart. The ratio does not depend on where you are
or which frequency you use, because both models share the same frequency law and zenith-angle
dependence. The bigger the flare, the bigger the disagreement.

So the useful question is not "why 17×?" but "which functional form matches measurements?"

## What the measurements say

Riometers measure exactly this: how much cosmic radio noise at 30 MHz is absorbed on its one-way trip
through the ionosphere. In our paper (Fiori, Chakraborty & Nikitina, 2022) we started from the simple
D-RAP-style model and fitted it to 30 MHz riometer data from stations across Canada:

- In a single X2.1 event, the optimized model overestimated measured absorption by about 1% over the
  flare, correcting an **underestimate** by D-RAP.
- Across **87 flares**, fitting each event separately reached a correlation of **R = 0.88** with
  observations (best-fit slope 0.91).
- One generalized model for all 87 events still reached **R = 0.75** (slope 0.80). Its prediction
  efficiency was 0.48, against up to 0.78 for the per-event fits. **This generalized model is the
  XRAP curve in the figure.**

That last number is the honest one: a single model for all flares loses skill compared with per-event
fits. The direction is still clear. Calibrating against measurements beats keeping a functional form
that under-responds to strong flares.

## What this does *not* show

- It is not a new measurement. Both curves are models for one event; the riometer validation is in
  the paper.
- XRAP is calibrated in Canada at 30 MHz. Low latitudes, very large zenith angles and low frequencies
  rely on scaling laws that deserve their own validation. Applying the linear law at X8 is only as good
  as the strongest flares in the 87-event calibration set.
- Neither curve includes absorption from energetic particles. The full D-RAP product has a separate
  polar-cap term, and 10 September 2017 also produced a solar energetic particle event (ground-level
  enhancement GLE 72). That matters at high latitudes, not over Ottawa.

## Try it yourself

- **This flare on a map:** [https://shibajichakraborty.science/explore/flare-map.html?time=2017-09-10T16:06Z&freq=30&model=xrap](https://shibajichakraborty.science/explore/flare-map.html?time=2017-09-10T16:06Z&freq=30&model=xrap).
  The XRAP absorption map of the sunlit hemisphere at the 16:06 UT peak, with the GOES X-ray flux and the
  absorption under the Sun for three hours either side. Change `freq` or set `model=drap2` to see the D-RAP formula.
- **The same numbers as data:** [https://api.shibajichakraborty.science/xrap/v1/map?time=2017-09-10T16:06Z&freq=30&model=xrap](https://api.shibajichakraborty.science/xrap/v1/map?time=2017-09-10T16:06Z&freq=30&model=xrap)
  returns the global grid as JSON, and
  [https://api.shibajichakraborty.science/xrap/v1/absorption?time=2017-09-10T16:06Z&lat=45.4&lon=-75.7&freq=30&model=xrap](https://api.shibajichakraborty.science/xrap/v1/absorption?time=2017-09-10T16:06Z&lat=45.4&lon=-75.7&freq=30&model=xrap)
  returns the Ottawa value, each with a provenance block naming the XRAP commit and the GOES satellite.
- **API documentation:** [https://api.shibajichakraborty.science/xrap/docs](https://api.shibajichakraborty.science/xrap/docs). Free, no key, 60 requests a minute.
- **A larger flare:** [https://shibajichakraborty.science/explore/flare-absorption.html](https://shibajichakraborty.science/explore/flare-absorption.html) steps through
  the X9.3 flare of 6 September 2017, XRAP against the D-RAP formula from 5 to 30 MHz.

One difference to expect: for this date the explorer and the API read GOES-16, while the figure above uses
GOES-15. GOES-16 records a higher flux at 16:06 UT, so the API gives about 8.1 dB over Ottawa at 30 MHz
instead of 7.4 dB, and the explorer labels the flare X9.0 on XRAP's class scale from that GOES-16 flux.
NOAA's official class is X8.2. The D-RAP formula still rounds to 0.4 dB.

## Reproduce it in Python

Both formulas are in **XRAP** (MIT licence):

```python
import xrap
xrs = xrap.fetch_goes_xrs("2017-09-10T15:30", "2017-09-10T18:30", satellite=15)
chi = xrap.solar_zenith_angle(lat=45.4, lon=-75.7, time=xrs["time"].values)
dB  = xrap.absorption(30.0, chi, xrs["xrsb"].values, model="xrap")   # or model="drap2"
```

## In this series

This is part 1 of *Flares and HF radio*. It builds on an earlier essay,
[Solar Burps: When the Sun Sneezes, Earth Catches a Cold](https://shibajichakraborty.science/blog/solar-burps.html). Part 2 computes HF
absorption from first principles for a different flare instead of fitting it; links to it and to later parts appear in the
series box at the top of this page as each one is published.

## References

- Fiori, R. A. D., Chakraborty, S., & Nikitina, L. (2022). Data-based optimization of a simple
  shortwave fadeout absorption model. *Journal of Atmospheric and Solar-Terrestrial Physics*, 230,
  105843. https://doi.org/10.1016/j.jastp.2022.105843
- NOAA SWPC, Global D-Region Absorption Prediction documentation.
  https://www.swpc.noaa.gov/content/global-d-region-absorption-prediction-documentation
- For a physics-based alternative to both empirical forms, see Chakraborty, S., et al. (2021).
  A modeling framework for estimating ionospheric HF absorption produced by solar flares.
  *Radio Science*, 56. https://doi.org/10.1029/2021RS007285
- On the 10 Sept 2017 flare and GLE 72: arXiv:1805.02678 (PASP, doi:10.1088/1538-3873/aaeb7f).

## Acknowledgments

**Co-authors.** XRAP is the model of Fiori, R. A. D., Chakraborty, S., & Nikitina, L. (2022), *Journal of
Atmospheric and Solar-Terrestrial Physics*, 230, 105843, https://doi.org/10.1016/j.jastp.2022.105843.
Thanks to Rob Fiori and Lidia Nikitina.

**Data.**
- GOES-15 XRS 0.1–0.8 nm X-ray flux, science-quality data from NOAA NCEI (the figure).
- GOES-16 XRS 0.1–0.8 nm X-ray flux, science-quality data from NOAA NCEI (the explorer and API values).
- XRAP's calibration used 30 MHz riometer data from the NRCan network across Canada.
- Map coastlines in the explorer: Natural Earth 1:110m (public domain).

**Software.** XRAP (MIT licence), https://github.com/shibaji7/XRAP. The API and explorer code is at
https://github.com/shibaji7/research-api. This research used version 8.0.1 of the SunPy open source
software package (The SunPy Community et al. 2020, https://doi.org/10.3847/1538-4357/ab4f7a) to fetch
the GOES data.

Drafted, and website tools built, with help from Claude (Anthropic); I reviewed and edited it.
The science, data choices and final wording are mine.
