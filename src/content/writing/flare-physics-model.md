---
title: "A third route to flare radio absorption: computing it from first principles"
dek: "For an X2.1 flare over Ottawa, a riometer-fitted model falls inside the range of a physics-based model of the flare-disturbed D-region. NOAA's D-RAP X-ray formula comes in about six times lower."
date: 2026-12-14
tags: ["space weather", "ionosphere", "HF radio", "solar flares", "modelling"]
series: "Flares and HF radio"
builds_on: ["flare-radio-blackout-models"]
related: []
image: "/assets/img/blog/flare-physics-model/figure.png"
image_alt: "Three panels for the X2.1 solar flare of 11 March 2015. Top: GOES X-ray flux peaking at 16:21 UT. Middle: 30 MHz one-way radio absorption over Ottawa; a physics-based model (four formulations, shown as a band) and the riometer-fitted XRAP model peak between 1.2 and 2.0 dB and at 1.7 dB respectively, while the D-RAP X-ray formula peaks at 0.28 dB. Bottom: bar chart of the six peak values, 1.22 to 2.04 dB for the physics formulations, 1.71 dB for XRAP and 0.28 dB for D-RAP."
linkedin_url: "https://www.linkedin.com/feed/update/urn:li:activity:7538321643853688832/"
generator: scicomm-studio
---

[Part 1](https://shibajichakraborty.science/blog/flare-radio-blackout-models.html) of this series compared two ways of turning a GOES X-ray
measurement into a shortwave-radio absorption number. For the X8.2 flare of 10 September 2017 they
disagreed by a factor of 17. One of them, XRAP, is fitted to 30 MHz riometer observations from
87 flares. The other, the X-ray formula in NOAA's D-RAP product, grows roughly with the logarithm
of the X-ray flux and stays low for large flares.

A fit to measurements is good evidence, but it is still a fit. The natural follow-up question is
whether the same answer comes out of the physics, with no tuning to riometers at all.

## Building absorption from the bottom up

In 2021, J. B. H. Baker, R. A. D. Fiori, J. M. Ruohoniemi, K. A. Zawdie and I published a modelling
framework for exactly this ([Chakraborty et al., 2021, *Radio Science*](https://doi.org/10.1029/2021RS007285)).
The chain has three links:

1. **Ionization.** High-resolution GOES X-ray flux drives a modified solar irradiance model, which
   gives the extra ionization produced at each altitude in the D-region (roughly 60 to 90 km).
2. **Chemistry.** A D-region ion chemistry model turns that ionization into electron density as the
   flare rises and decays.
3. **Wave physics.** A radio wave crossing the layer drives the free electrons, which lose that
   energy when they collide with neutral molecules. Integrating the loss along the path gives the
   absorption in decibels.

The third link is where the choices are. There are two common ways to write the wave's
refractive index (the Appleton-Hartree and Sen-Wyller dispersion relations), and several ways to
write how often electrons collide with neutrals. The model does not pick one in advance; it runs
four combinations side by side:

| label | dispersion relation | collision frequency |
|---|---|---|
| AH + SN | Appleton-Hartree | Schunk-Nagy |
| AH + CC | Appleton-Hartree | Chapman-Cowling |
| AH + MB | Appleton-Hartree | Maxwell-Boltzmann |
| SW + ME | Sen-Wyller | mono-energetic |

The spread between them shows how much the answer depends on those textbook choices. It does not
include uncertainty in the background models the calculation starts from.

## One flare, three answers

The figure uses the X2.1 flare of 11 March 2015, with the absorption computed for a vertical path
over Ottawa (45.4°N, 75.5°W) at 30 MHz, the frequency riometers listen at. All values are one-way.
Two of the four (AH + CC and AH + MB) use averaged collision-frequency profiles, the kind the paper
found worked best (see below), but this run is a newer model version, not the paper's exact setup.

![Physics model, XRAP and D-RAP for the X2.1 flare of 11 March 2015](/assets/img/blog/flare-physics-model/figure.png)

- **Top:** GOES-15 X-ray flux (0.1–0.8 nm). The flare rises from the C-class background to its
  peak at 16:21 UT in about ten minutes.
- **Middle:** absorption from the three approaches. The green band spans the four physics
  formulations and the green line is their mean. XRAP is the dark blue line; the D-RAP X-ray
  formula is dashed orange.
- **Bottom:** peak values.

| approach | peak absorption at 30 MHz |
|---|---:|
| Physics, AH + Schunk-Nagy | 1.57 dB |
| Physics, AH + Chapman-Cowling | 2.04 dB |
| Physics, AH + Maxwell-Boltzmann | 1.22 dB |
| Physics, Sen-Wyller + mono-energetic | 1.74 dB |
| XRAP (riometer fit) | 1.71 dB |
| D-RAP X-ray formula | 0.28 dB |

One model is built from ionization rates, chemistry and collision physics; the other is a
regression on riometer measurements. For this flare the XRAP peak falls inside the range of the
physics formulations, 0.06 dB from their mean. The D-RAP formula is about 6 times lower than XRAP.

The two are not fully independent. Both take the same GOES X-ray measurements and solar zenith
angle, both have been checked against riometers, and I am an author on both. Agreement for one moderate X-class
flare also does not confirm Part 1's 7.4 dB for the X8.2 flare: the physics model grows somewhat
less than linearly with flux (see below), so the two could part ways for larger events. Running
the physics model for that flare is the obvious next check.

The 6-fold gap is consistent with the argument from Part 1, where a model linear in flux and one
that grows roughly with its logarithm were 17 times apart for a flare about four times stronger.
The two flares also differ in sun angle (50° here, 42° in Part 1), so this is not a clean test.

## What the model run shows beyond the peak

Two differences between the curves are worth pointing out.

**Quiet-time absorption.** Before the flare, the physics model already shows 0.10–0.16 dB. It
computes the whole D-region, including the ionization the Sun maintains on any normal day. XRAP
describes the flare-driven part and sits near zero before the flare.

**Decay.** XRAP is proportional to the X-ray flux, so it falls as fast as the X-rays do. The
physics curve, with its pre-flare level removed, stays above half its peak for 11 minutes, against
9 minutes for XRAP. Most of that difference comes from how the two scale with flux: during the
decay the physics absorption goes roughly as flux to the power 0.8, XRAP as flux to the power 1.
Its peak comes 1 minute after the X-ray peak, which is the time step of this run. D-region
chemistry can add a real delay, because electrons take time to recombine, but this run at 1-minute
resolution cannot separate that from the flux scaling. Timing is the subject of Part 3.

## What the paper found against measurements

The figure above compares models only. The test against data is in the paper, which compared the
formulations with riometer observations. From the abstract:

- the Appleton-Hartree dispersion relation combined with an averaged collision-frequency profile
  (AH + CC and AH + MB above are of this kind) reproduced the riometer observations best. Its
  average skill score of 0.4 is what we described as "40% better forecast ability than the
  existing D-RAP model";
- electron temperature plays an important role in how much absorption a flare produces.

Collision rates depend on electron temperature, which is why it matters. The run shown here sets the
electron temperature equal to the MSIS neutral temperature (raidpy's fallback when IRI temperatures are
unavailable; a fair approximation below about 100 km) and does not model flare heating.

## Caveats

- This is one flare at one site. The comparison here is model against model.
- The physics model depends on background models (IRI for the ionosphere, NRLMSIS for the neutral
  atmosphere, IGRF for the magnetic field) and on which collision formulation you trust.
- The model version used for this figure has been updated since the 2021 paper, so its numbers
  are not expected to match the paper's figures exactly.
- XRAP is calibrated at 30 MHz on the NRCan riometer network. Like the physics model here, it is evaluated
  for a vertical path; oblique HF links cross the layer at an angle and absorb more.

## Try it yourself

- **Inside this flare's D-region:** [https://shibajichakraborty.science/explore/d-region.html](https://shibajichakraborty.science/explore/d-region.html). Altitude
  profiles over Ottawa for this flare from the physics model, for all four formulations.
- **This flare on a map:** [https://shibajichakraborty.science/explore/flare-map.html?time=2015-03-11T16:21Z&freq=30&model=xrap](https://shibajichakraborty.science/explore/flare-map.html?time=2015-03-11T16:21Z&freq=30&model=xrap).
  The XRAP absorption map at the 16:21 UT peak; set `model=drap2` for the D-RAP formula.
- **As data:** [https://api.shibajichakraborty.science/xrap/v1/absorption?time=2015-03-11T16:21Z&lat=45.4&lon=-75.5&freq=30&model=xrap](https://api.shibajichakraborty.science/xrap/v1/absorption?time=2015-03-11T16:21Z&lat=45.4&lon=-75.5&freq=30&model=xrap)
  returns XRAP's 1.7 dB over Ottawa, with provenance; `model=drap2` gives 0.28 dB. The physics-model
  numbers come from raidpy, which the API does not serve. The explorers and the API label this flare X2.2
  on XRAP's class scale; NOAA's official class is X2.1.
- **API documentation:** [https://api.shibajichakraborty.science/xrap/docs](https://api.shibajichakraborty.science/xrap/docs). Free, no key, 60 requests a minute.

## In this series

Part 2 of *Flares and HF radio*. It builds on
[Part 1: One flare, two models](https://shibajichakraborty.science/blog/flare-radio-blackout-models.html). Part 3 looks at timing; later
parts are linked in the series box at the top as they are published.

## References

- Chakraborty, S., Baker, J. B. H., Fiori, R. A. D., Ruohoniemi, J. M., & Zawdie, K. A. (2021).
  A modeling framework for estimating ionospheric HF absorption produced by solar flares.
  *Radio Science*, 56. https://doi.org/10.1029/2021RS007285
- Fiori, R. A. D., Chakraborty, S., & Nikitina, L. (2022). Data-based optimization of a simple
  shortwave fadeout absorption model. *Journal of Atmospheric and Solar-Terrestrial Physics*, 105843.
  https://doi.org/10.1016/j.jastp.2022.105843

## Acknowledgments

**Co-authors.** The physics model (Chakraborty et al., 2021) is joint work with J. B. H. Baker,
R. A. D. Fiori, J. M. Ruohoniemi and K. A. Zawdie; XRAP (Fiori et al., 2022) with Rob Fiori and
Lidia Nikitina. Full references above.

**Data and models.** GOES-15 XRS 0.1–0.8 nm X-ray flux, science-quality data from NOAA NCEI; flare
class from the NOAA SWPC event list. Background
ionosphere, atmosphere and magnetic field from IRI, NRLMSIS and IGRF. XRAP's calibration used 30 MHz
riometer data from the NRCan network. Explorer map coastlines: Natural Earth 1:110m (public domain).

**Software.** raidpy 2.0.0 (MIT, https://github.com/shibaji7/raidpy; the run used a local copy of 2.0.0
made before the public release, with the scripts in this post's `media/_work/` folder),
XRAP (MIT, https://github.com/shibaji7/XRAP) and the API code at https://github.com/shibaji7/research-api.
This research used version 8.0.1 of the SunPy open source software package (The SunPy Community et al.
2020, https://doi.org/10.3847/1538-4357/ab4f7a).

Drafted, and website tools built, with help from Claude (Anthropic); I reviewed and edited it.
The science, data choices and final wording are mine.
