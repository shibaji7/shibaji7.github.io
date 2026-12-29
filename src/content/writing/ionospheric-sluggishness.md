---
title: "The ionosphere is sluggish: how long the D-region takes to notice a flare"
dek: "Shortwave absorption peaks after a flare's X-rays do. For one X2.1 flare the lag ran from about zero to almost three minutes, depending on the site, the method and which X-rays start the clock."
date: 2026-12-29
tags: ["space weather", "ionosphere", "HF radio", "solar flares", "riometer"]
series: "Flares and HF radio"
builds_on: ["flare-physics-model"]
related: []
image: "/assets/img/blog/ionospheric-sluggishness/figure.png"
image_alt: "Three panels for the X2.1 solar flare of 11 March 2015. Top, 16:12 to 16:36 UT. GOES-15 hard X-rays peak at 16:21:02, soft X-rays at 16:21:57, and 30 MHz radio absorption at Rankin Inlet, Canada, at 16:22:02, about 1.4 decibels above its pre-flare level. Bottom left, delay of the absorption peak at seven sites. Behind the hard X-ray peak it is 60 to 172 seconds; behind the soft X-ray peak 6 to 117 seconds, with error bars of 12 to 48 seconds. Bottom right, delay from shifting the whole curve, 33 to 112 seconds behind hard X-rays and -3 to 80 behind soft. Published Ottawa values are 91 and 46 seconds for the peaks and 80 seconds for the soft X-ray curve."
generator: scicomm-studio
---

[Part 2](https://shibajichakraborty.science/blog/flare-physics-model.html) of this series built flare absorption from physics
and ended on a loose thread: timing. X-rays from a flare reach the Earth's upper atmosphere, free
electrons, and those electrons absorb shortwave radio. Does the absorption follow the X-rays
exactly, or does it trail behind?

It trails. In 1953 Edward Appleton published a note on the "sluggishness" of the ionosphere: over a day, the
electron density peaks a little after the sunlight that produces it. A flare does the same thing in minutes. This post
measures that lag for one flare, and shows why a single number for it can mislead.

## Why there is a lag

Think of a bath with the tap on and the plug out. The water keeps rising as long as the tap adds
more than the drain removes. If you start closing the tap, the level does not turn around at once.
It turns around when the drain wins.

In the D-region, roughly 60 to 90 km up, X-rays are the tap and recombination is the drain:
electrons are lost as they meet positive ions, directly or after attaching to other molecules. So
the electron density should peak after the X-rays do. Appleton showed that the delay is inversely
proportional to the electron density and to the recombination coefficient, the number that says
how fast the drain works. That is why the lag is worth measuring: it carries information about
chemistry at an altitude too high for balloons and too low for satellites.

## What the paper did

In 2021, J. M. Ruohoniemi, J. B. H. Baker, R. A. D. Fiori, S. M. Bailey, K. A. Zawdie and I published
a study of this lag using high-frequency radio instruments
([Chakraborty et al., 2021](https://doi.org/10.1029/2020JA028813)). Riometers listen to the
radio noise of the galaxy at 30 MHz and record how much of it the ionosphere absorbs. SuperDARN radars lose
their ground echoes when absorption is strong.

The worked example was the X2.1 flare of 11 March 2015 (NOAA's class; the explorers label it X2.2 on XRAP's scale), the same flare as Part 2, recorded by the
riometer in Ottawa. Timed in different ways, it gave different lags:

| How the lag is defined (Ottawa, soft X-rays) | Lag |
|---|---:|
| Peak of absorption after peak of X-rays | 46 s |
| Shift that best lines up the two curves | 80 s |
| Steepest rise after steepest rise | 139 s |

Change the reference from soft X-rays (0.1–0.8 nm) to hard X-rays (0.05–0.4 nm), and the first one goes from 46 s to
91 s. Hard X-rays peak earlier in a flare and ionize lower in the D-region.

## The same flare, seven more sites

The University of Calgary publishes riometer data from several other Canadian sites, so for this post I timed the
same flare there. This is new analysis, not in the paper.

![X-rays, absorption and delays for the flare of 11 March 2015](/assets/img/blog/ionospheric-sluggishness/figure.png)

**Panel (a)** shows Rankin Inlet, on Hudson Bay. The blue line is GOES-15 hard X-ray flux and the
orange line soft X-ray flux, each divided by its own peak. The black dots are radio absorption
above the pre-flare level. Hard X-rays peak at 16:21:02 UT, soft X-rays at 16:21:57, and
absorption at 16:22:02.

**Panel (b)** shows how long after each X-ray peak the absorption peaked, with one-sigma error bars. **Panel (c)** uses
the whole flare instead: slide the X-ray curve in time until it best matches the absorption. Its markers are the median and its bars the range over
four versions of that fit; they do not include noise in the data. Open symbols are the published Ottawa values.

| Site (Sun above horizon) | Peak, behind hard | Peak, behind soft | Uncertainty | Curve, behind hard | Curve, behind soft |
|---|---:|---:|---:|---:|---:|
| Island Lake (27°) | 92 s | 38 s | ±42 s | 112 s | 80 s |
| Gillam (25°) | 70 s | 15 s | ±12 s | 56 s | 15 s |
| Rabbit Lake (20°) | 99 s | 44 s | ±25 s | 49 s | 14 s |
| Rankin Inlet (20°) | 60 s | 6 s | ±15 s | 46 s | 8 s |
| Fort McMurray (18°) | 87 s | 32 s | ±18 s | 33 s | −3 s |
| Fort Smith (16°) | 172 s | 117 s | ±48 s | 52 s | 14 s |
| Fort Simpson (11°) | 152 s | 97 s | ±22 s | 60 s | 27 s |

Three things stand out.

**Absorption trails the hard X-rays at every site, by both methods.** The soft X-ray lag is less certain. Timed by the
peak, it is within two sigma of zero at five of the seven sites.

**The clock can matter more than the lag.** The two X-ray bands peak 55 seconds apart. That is larger than the soft X-ray
peak lag at five of the seven sites. Quoting a sluggishness without naming the
reference band leaves out much of the answer.

**So does the method.** Fort Smith and Fort Simpson have the longest peak lags, 117 and 97 s behind the soft X-rays. They also
have the lowest Sun, which should lengthen the lag, and the paper reported that trend across many flares. But their signals are the weakest,
0.67 and 0.57 dB, and the whole curve does not back it up: four versions of the fit gave 1 to 21 s at Fort Smith and 10 to 59 s at Fort Simpson.
The longest whole-curve lag is at Island Lake, where the Sun was highest and the interference worst.

## What are we actually measuring?

So far I have written "the lag" as if the ionosphere had one. It does not. Appleton's sluggishness is local: the delay between peak
ionization and peak electron density at one point. Chemistry and density change with height, so each height has its own.
Sayak Chakraborty (a different S. Chakraborty), Paul and Basak (2022) modelled it height by height. For the X2.2 flare of 15 February 2011, at 60°N, they
found about 61 s at 60 km, 29 s at 70 km and 82 s at 80 km: one flare, one place, and nearly a factor of three within 20 km.

Our instruments do not see a point. Each adds up whatever its signal meets along the way:

| Instrument | Where the signal goes | What its lag describes |
|---|---|---|
| VLF receiver (3–30 kHz) | Bounces between ground and lower ionosphere, meeting it over about 50–75 km | The reflecting layers, smeared along a long path |
| Riometer (30 MHz) | Down through the whole ionosphere, roughly overhead | Absorption summed over height, mostly D-region |
| SuperDARN (8–18 MHz) | Out at a slant, bent back to the ground, and home the same way | Loss of ground echoes, from absorption summed over several D-region crossings far apart |
| GNSS total electron content (TEC) | Satellite to ground | All electrons on the line, most of them in the F-region |
| Incoherent scatter radar | Along a beam, sorted by range | Electron density by height: the closest to a local lag |

These are different quantities that share a name. The 2021 paper makes the distinction: a riometer gives a height-integrated
sluggishness, a SuperDARN radar a cumulative one along the raypath. For this flare, timed by steepest rise against the soft X-rays, the Ottawa riometer gave
139 s and the SuperDARN radar at Blackstone, Virginia, gave 38 s. The paper put that down mostly to the sounding technique. The gap is smaller by the correlation
method, 80 s against 50 s. The two are also in different places, a radar sweep takes one or two minutes, and the radar lag is timed on lost echoes, not on
absorption in decibels. Geometry is not the only reason they differ.

The clock changes with height as well. X-rays ionize the D-region, while extreme ultraviolet light does much of the work in the F-region. O'Hare
et al. (2025) therefore timed TEC against a helium line at 30.4 nm and found lags under one minute for ten strong flares. That number
and a riometer lag behind X-rays cannot simply be compared: a different region, and a different clock.

**A thought experiment.** Take two of those layers: 70 km, peaking 29 s after the X-rays, and 80 km, peaking 82 s after. Add their absorption together
and the total peaks somewhere in between. Where depends on how much each layer counts. Now lower the frequency until the ray turns
back below the upper layer, or let it cross the two layers in different places, under a different Sun. The balance shifts and the measured
lag moves, although neither layer has changed. Tilt alone does much less: a straight, slanted ray crosses more of both layers in nearly the
same proportion, so the signal grows but the lag hardly moves. What counts is which heights the ray reaches.

The same thing could happen without touching the instrument. During a flare the ionization profile itself changes, so the heights
that dominate the signal can change too. Then the lag mixes chemistry with a moving point of view.

This does not explain the spread among my seven sites, which use the same kind of instrument looking up. It is a warning about
what any of these numbers means. An observed lag behaves like a weighted average, and the weights belong partly to the instrument. To get back to the
ionosphere's own sluggishness, you need a model of the ray and of the chemistry at each height, or several instruments watching the same flare over the same place.

Perhaps "how sluggish is the ionosphere?" is the wrong question. A better one: how sluggish, at which height, and seen by what?

## How I timed the peaks

Near its maximum a flare is nearly flat, so the highest single sample says little. For each site I smoothed the record, fitted a
polynomial around the maximum and took its top, then repeated that 800 times with resampled noise and randomly chosen
smoothing, window and polynomial order. The delay is the middle of those results. No result was dropped for having the wrong sign.

As a test, I delayed the real soft X-ray curve by 0 and by 60 s and added each site's own noise with leftover interference spikes removed. The
answers averaged within 6 s of the truth at all seven sites and scattered by 9 to 21 s. Where that was larger than the first error estimate, I used it instead.

Dawson, with the Sun near the horizon, showed no clear flare signal, and Churchill and Pinawa had no data file for that day.

## Caveats

- **One flare.** Several sites watching one flare share the same X-ray curve. They do not say how the lag
  changes from flare to flare.
- **Unchecked data.** The riometer files carry the note "Summary data has not been checked for errors". They
  sample every 5 seconds, and I have not independently checked their clocks.
- **The paper's statistics.** The paper also covered 173 flares from 2006 to 2017 and reported longer lags with
  lower Sun and higher latitude, and shorter ones for stronger flares. I am not quoting its typical lags here: the released
  riometer table for the peak-to-peak method holds only positive delays, in one-minute steps, so it cannot show how
  often the measured lag was zero or negative. That needs a fresh look before I lean on it.

## What it means

For someone on an HF radio link, a lag of a minute or two changes little: the blackout still arrives with
the flare. Its value is in the science. The lag is a handle on D-region recombination, and the paper used it to estimate
that this rate changes by orders of magnitude with flare strength. To use the handle well, you have to say which X-rays
started the clock, which definition you used, which heights your signal passed through, and how uncertain the peak is.

## Try it yourself

- **Inside this flare's D-region:** [https://shibajichakraborty.science/explore/d-region.html](https://shibajichakraborty.science/explore/d-region.html).
  Altitude profiles over Ottawa for this flare, from the physics model in Part 2.
- **This flare on a map:** [https://shibajichakraborty.science/explore/flare-map.html?time=2015-03-11T16:21Z&freq=30&model=xrap](https://shibajichakraborty.science/explore/flare-map.html?time=2015-03-11T16:21Z&freq=30&model=xrap).
  Modelled absorption at the flare's peak. XRAP follows the soft X-rays with no lag, so it will not show sluggishness.
- **API documentation:** [https://api.shibajichakraborty.science/xrap/docs](https://api.shibajichakraborty.science/xrap/docs).
- **Code:** the [timing script](/assets/img/blog/ionospheric-sluggishness/_work/measure.py) and [figure script](/assets/img/blog/ionospheric-sluggishness/_work/make_fig.py) for this post, with the
  addresses of the public data. The paper's code is at
  [doi:10.5281/zenodo.4085833](https://doi.org/10.5281/zenodo.4085833).

## In this series

Part 3 of *Flares and HF radio*. It builds on
[Part 2: a third route to flare radio absorption](https://shibajichakraborty.science/blog/flare-physics-model.html) and
[Part 1: One flare, two models](https://shibajichakraborty.science/blog/flare-radio-blackout-models.html). Later parts
appear in the series box at the top as they are published.

## References

- Chakraborty, S., Paul, R., & Basak, T. (2022). On the altitude profile of lower ionospheric D-region response
  time delay during solar flares. *Frontiers in Environmental Science*, 10, 1020137. https://doi.org/10.3389/fenvs.2022.1020137
- O'Hare, A. N., Bekker, S., Greatorex, H. J., & Milligan, R. O. (2025). Investigating a characteristic time lag in the ionospheric
  F-region's response to solar flares. *Atmosphere*, 16(8), 937. https://doi.org/10.3390/atmos16080937
- Appleton, E. V. (1953). A note on the "sluggishness" of the ionosphere. *Journal of Atmospheric and
  Terrestrial Physics*, 3(5), 282–284. https://doi.org/10.1016/0021-9169(53)90129-9
- Chakraborty, S., Ruohoniemi, J. M., Baker, J. B. H., Fiori, R. A. D., Bailey, S. M., & Zawdie, K. A. (2021).
  Ionospheric sluggishness: A characteristic time-lag of the ionospheric response to solar flares.
  *Journal of Geophysical Research: Space Physics*, 126, e2020JA028813. https://doi.org/10.1029/2020JA028813
- Spanswick, E., Wallis, D., Donovan, E., & Jackel, B. (2024). NORSTAR Single Frequency Single Beam
  Riometers Dataset [Data set]. University of Calgary. https://doi.org/10.11575/AFYX-M516

## Acknowledgments

**Co-authors.** The 2021 paper is joint work with J. M. Ruohoniemi, J. B. H. Baker, R. A. D. Fiori, S. M. Bailey and
K. A. Zawdie. The seven-site timing in this post is mine and has not been peer reviewed.

**Data.** GOES-15 XRS science-quality data (2 s) from NOAA NCEI; flare class from the NOAA SWPC event list. The GO-Canada La Jolla
riometer array is operated and maintained by Space Environment Canada with the support of the Canadian Space
Agency (CSA) [23SUGOSEC]. The GO-Canada La Jolla Riometer data is available using the UCalgary SRS Open Science
Platform at https://data.phys.ucalgary.ca. The Ottawa values are quoted from the paper, which used riometer data provided by NRCan.

**Funding (2021 paper).** S. Chakraborty: National Science Foundation grant AGS-1341918. K. A. Zawdie: Chief of
Naval Research (CNR) under the NRL 6.1 Base Program.

Drafted, and website tools built, with help from Claude (Anthropic); I reviewed and edited it.
The science, data choices and final wording are mine.
