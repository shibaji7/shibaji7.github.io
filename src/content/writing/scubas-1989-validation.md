---
title: "Two storms, 31 years apart: checking SCUBAS against what the cables recorded"
dek: "In 1958 and 1989, engineers recorded the voltage that magnetic superstorms put on trans-Atlantic telephone cables. We digitised those records and used them to test SCUBAS, the cable-voltage model from the last post. It gets the large swings at the right minute; it misses the fast ones."
date: 2026-12-24
tags: ["space weather", "submarine cables", "geomagnetic induction", "superstorms", "model validation"]
series: "Cables and space weather"
builds_on: ["building-scubas"]
related: []
image: "/assets/img/blog/scubas-1989-validation/figure.png"
image_alt: "Three panels comparing recorded and modelled voltage on trans-Atlantic telephone cables. Black dots are voltages digitised from published records; the red line is the SCUBAS model. Panel a, TAT-1 on 11 February 1958, 01:00 to 04:30 UT: the recorded voltage drops to about minus 2,500 volts at 02:02 UT and rebounds to about plus 1,250 volts by 02:08; the model drops at the same minute, to about minus 2,800 volts, overshoots the rebound to about plus 2,000 volts, and then swings by up to 1,700 volts while the record stays below 1,000. Correlation 0.77, amplitude-weighted efficiency 0.80. Panel b, TAT-8 on 13 March 1989, 01:00 to 02:00 UT: a spike at the storm's sudden commencement, 72 volts recorded and 80 volts modelled, both at 01:30 UT. Correlation 0.96, weighted efficiency 0.84. Panel c, TAT-8 from 12:00 UT on 13 March to 12:00 UT on 14 March 1989: the record swings between about minus 350 and plus 300 volts, the model between about minus 490 and plus 400; the model overshoots the largest negative swing near 01:30 UT on 14 March and goes to about minus 490 volts between 21:00 and 23:00 UT on 13 March, where the record goes positive. Correlation 0.65, weighted efficiency 0.39."
generator: scicomm-studio
---

> **Correction, 24 December 2026.** The model voltages in this article are wrong in size, and the
> comparison changes. I found two errors after publishing. My corrected values are provisional: they
> are my own reruns and have not been independently reviewed.
>
> 1. **SCUBAS doubles its fields.** One step (the inverse Fourier transform) is scaled wrongly, so every
>    electric field computed from a magnetometer record, and every voltage from it, is about twice too large.
> 2. **The 1958 run used water 100 times too shallow.** The script divides the ocean depth by 100, so
>    the deepest section, about 3,900 m, was modelled as 39 m, and the ocean hardly shielded the cable.
>
> | Window | Recorded peak | Model, as published | Model, corrected | r | Weighted PE | Unweighted PE |
> |---|---|---|---|---|---|---|
> | 1958, TAT-1 | −2,486 V | −2,823 V | about −135 V | 0.72 | −0.12 | 0.08 |
> | 1989 sudden commencement | 72 V | 80 V | about 40 V | 0.96 | 0.56 | 0.69 |
> | 1989 main phase | −347 V | −490 V | about −245 V | 0.65 | 0.48 | 0.41 |
>
> (r is correlation. PE is prediction efficiency: 1 is a perfect match, 0 is no better than the mean.
> Both are explained below.)
>
> What stands: the largest swings still come within a few minutes of the recorded ones, though for 1958
> this also depends on the setup. What does not: the claim below that their
> size is right within tens of percent. The corrected model gives about 5% of the recorded 1958 drop. That
> value depends on the setup: other reasonable choices of cable-end conditions, water depth, digitised
> input and SCUBAS version gave about −75 to −400 V, all far below the record. It gives a little over
> half of the 1989 commencement. For the 1989 main phase the scores improve, but the
> largest swing is now too small instead of too large. I do not yet know why the corrected 1958 voltage
> is so low. The paper's public data release contains this same model output, so the
> voltages and scores in the paper (Chakraborty et al., 2026) are affected too. The text, figure and scores below are as first published.

The [last post](https://shibajichakraborty.science/blog/building-scubas.html) ended with a model
estimate for the TAT-8 cable in March 1989. This post is about the measurement.

Cable operators rarely share voltage records, so modern cables are hard to use for a test. Two old
cables are the exception. During the storm of 11 February 1958, the voltage on TAT-1
(Newfoundland to Scotland) was recorded and later published by Axe (1968); the paper also draws on
Winckler et al. (1959) for that storm. During the storm of
13–14 March 1989, the voltage on TAT-8 (New Jersey to Cornwall, with a branch to France) was
recorded at Tuckerton and published by Medford et al. (1989). Both storms had Dst below −400 nT.
In a new paper in *Space Weather* with M. D. Hartinger, X. Shi, D. H. Boteler, E. Lawrence,
C. Boteler, J. B. H. Baker and M. Macalester
([Chakraborty et al., 2026](https://doi.org/10.1029/2025SW004843)), we turned those printed curves
back into numbers and ran SCUBAS against them.


<div class="fig-wrap">
  <img src="/assets/img/blog/scubas-1989-validation/figure.png" alt="Three panels comparing recorded and modelled voltage on trans-Atlantic telephone cables. Black dots are voltages digitised from published records; the red line is the SCUBAS model. Panel a, TAT-1 on 11 February 1958, 01:00 to 04:30 UT: the recorded voltage drops to about minus 2,500 volts at 02:02 UT and rebounds to about plus 1,250 volts by 02:08; the model drops at the same minute, to about minus 2,800 volts, overshoots the rebound to about plus 2,000 volts, and then swings by up to 1,700 volts while the record stays below 1,000. Correlation 0.77, amplitude-weighted efficiency 0.80. Panel b, TAT-8 on 13 March 1989, 01:00 to 02:00 UT: a spike at the storm&#x27;s sudden commencement, 72 volts recorded and 80 volts modelled, both at 01:30 UT. Correlation 0.96, weighted efficiency 0.84. Panel c, TAT-8 from 12:00 UT on 13 March to 12:00 UT on 14 March 1989: the record swings between about minus 350 and plus 300 volts, the model between about minus 490 and plus 400; the model overshoots the largest negative swing near 01:30 UT on 14 March and goes to about minus 490 volts between 21:00 and 23:00 UT on 13 March, where the record goes positive. Correlation 0.65, weighted efficiency 0.39." loading="lazy">
  <p class="fig-cap">Three panels comparing recorded and modelled voltage on trans-Atlantic telephone cables. Black dots are voltages digitised from published records; the red line is the SCUBAS model. Panel a, TAT-1 on 11 February 1958, 01:00 to 04:30 UT: the recorded voltage drops to about minus 2,500 volts at 02:02 UT and rebounds to about plus 1,250 volts by 02:08; the model drops at the same minute, to about minus 2,800 volts, overshoots the rebound to about plus 2,000 volts, and then swings by up to 1,700 volts while the record stays below 1,000. Correlation 0.77, amplitude-weighted efficiency 0.80. Panel b, TAT-8 on 13 March 1989, 01:00 to 02:00 UT: a spike at the storm&#x27;s sudden commencement, 72 volts recorded and 80 volts modelled, both at 01:30 UT. Correlation 0.96, weighted efficiency 0.84. Panel c, TAT-8 from 12:00 UT on 13 March to 12:00 UT on 14 March 1989: the record swings between about minus 350 and plus 300 volts, the model between about minus 490 and plus 400; the model overshoots the largest negative swing near 01:30 UT on 14 March and goes to about minus 490 volts between 21:00 and 23:00 UT on 13 March, where the record goes positive. Correlation 0.65, weighted efficiency 0.39. Data: see acknowledgements.</p>
</div>

## From paper charts to time series

Both cable records exist only as figures in old journals. We digitised them with
WebPlotDigitizer, combining machine-learning-assisted extraction with manual correction. For 1958,
the magnetometer input had to be digitised too: the Eskdalemuir (Scotland) magnetograms, with help
from the British Geological Survey. For 1989, digital magnetometer data already existed from
Fredericksburg (USGS), St. John's (NRCan) and Hartland (BGS).

That difference matters. The 1958 run has one magnetometer, at the eastern end, standing in for
all 8 sections of TAT-1, because St. John's data from that period were not available. The 1989 run
has three magnetometers spread along the 9 sections of TAT-8.

## What SCUBAS does with them

The model chain is the one from the last post: for each cable section, a layered Earth (seawater of
3 S/m over sediments, crust and mantle, from ETOPO1 and LITHO1.0) turns the magnetometer record into
a seafloor electric field; the sections become transmission lines, with Earth potentials at the
coasts, joined into one circuit that gives the voltage between the cable ends.

## What lines up, and what does not

Three windows, as in the paper. Black dots: digitised records; red line: SCUBAS.

**(a) 11 February 1958, 01:00–04:30 UT, TAT-1.** The recorded voltage sits near +150 V, then drops
to about −2,500 V at 02:02 UT and rebounds above +1,200 V by 02:05. SCUBAS drops in the same
minute, 02:02 UT, to about −2,800 V, then overshoots the rebound, reaching about +2,000 V at 02:09
against about +1,250 V recorded. After about 02:15 the model keeps swinging, from about −1,700 V to
+1,100 V, while the record stays between about −250 V and +1,000 V and is mostly smooth. Those are
false alarms, and a cable operator would care about them. Some of it is likely the input: one
digitised magnetogram, from one end of the cable, read off paper.

**(b) 13 March 1989, 01:00–02:00 UT, TAT-8.** A shock in the solar wind reached Earth at 01:27 UT
and compressed the magnetosphere: a storm sudden commencement. The cable voltage spiked to 72 V; the
model gives 80 V. Both peak at 01:30 UT, and the decay afterwards has the same shape.

**(c) 13 March 12:00 UT to 14 March 12:00 UT, TAT-8.** The full main phase. SCUBAS follows the broad
shape and catches the large negative-to-positive swing near 01:30–02:00 UT on 14 March, but
overshoots its negative side: −490 V modelled at 01:26 UT against −347 V recorded at 01:32 UT. It
misses fast swings between 21:00 and 23:00 UT on 13 March, where the record jumps to about +230 V and
the model goes negative instead.

One note for readers of the last post: the paper's run peaks at −490 V in this window, while the
SCUBAS 0.2.0 example run there peaked at −393 V. The runs differ in section setup and inputs; I have
not traced which difference accounts for the gap, and it is not part of this comparison.

## How I scored it

I recomputed the scores from the paper's public release
([Zenodo, doi:10.5281/zenodo.17653406](https://doi.org/10.5281/zenodo.17653406)), using its
digitised records and SCUBAS output. The model is interpolated to the times of the digitised
points, as in the release's own comparison script.

Two scores per window:

- **r**, the correlation between recorded and modelled voltage: does the model go up and down at
  the right times?
- **PE**, the Nash–Sutcliffe prediction efficiency, with each point weighted by the size of the
  recorded voltage: PE = 1 − Σ w (model − recorded)² / Σ w (recorded − weighted mean)², with
  w = |recorded voltage|. A PE of 1 is a perfect match; 0 means no better than predicting the mean.

Why weight? It is a choice, not a correction. It asks one question: when the cable sees a large
voltage, does the model get it? Large swings count more; an error of 100 V on a quiet 150 V
background counts less. The cost is that the score barely sees false alarms, where the record is
small and the model is not, such as the 1958 swings after 02:15 UT described above. r does see them,
so read the two together.

| Window | r | Weighted PE | Unweighted PE | PE printed in the paper | Weighted RMS error |
|---|---|---|---|---|---|
| 1958, TAT-1, 01:00–04:30 UT | 0.77 | 0.80 | 0.48 | 0.78 | 542 V |
| 1989 sudden commencement, 01:00–02:00 UT | 0.96 | 0.84 | 0.77 | 0.92 | 11 V |
| 1989 main phase, 13 Mar 12 UT – 14 Mar 12 UT | 0.65 | 0.39 | −0.07 | 0.83 | 135 V |

The paper defines PE as the standard, unweighted Nash–Sutcliffe efficiency. Computed that way from
the public release, I could not reproduce the printed values, and the gap is largest for the 1989
main phase, where the unweighted score is about 0. I have not found the cause; it may be a
difference in alignment, windowing or processing that is not in the release. Until it is resolved,
the scores here are the ones I can reproduce, with [the scoring script](/assets/img/blog/scubas-1989-validation/_work/skill.py) and
[the figure script](/assets/img/blog/scubas-1989-validation/_work/make_fig.py).

## Why was 1958 bigger?

TAT-1's 1958 swing was several times larger than anything on TAT-8 in 1989, the storm remembered for
the Hydro-Québec blackout. The paper's reasons, not yet tested: TAT-1 sat closer to the auroral
currents, and the 1958 storm hit abruptly, with sudden commencements at 01:26 and 01:59 UT and AE near
2,500 nT, against about 1,800 nT in 1989. Ocean depth along the routes differs too.

## Caveats

- **Digitisation.** Every recorded value, and the 1958 magnetic input, was read off an old printed
  figure. Fast, large swings are the hardest to trace, and they carry the largest residuals.
- **Sparse input.** One magnetometer at the eastern end of TAT-1 in 1958. SCUBAS does not interpolate
  the field between stations, so currents smaller than the station spacing are missing; that likely
  explains part of the 21:00–23:00 UT miss in 1989.
- **Timing.** A few minutes of offset, as in panel (c), costs a lot in any point-by-point score.
- **Two storms.** Validating against modern cables needs operators to share their data.

## What it means

SCUBAS gets the large, storm-scale swings at the right time, which is the part that matters for
whether a cable's power-feed system is pushed to its limits. Their size is right within tens of
percent at the 1958 drop and the 1989 commencement, and off by more elsewhere: the 1958 rebound, the
false alarms after it, and the 1989 main phase. The next step is data from modern cables and denser
magnetometers along their routes.

## Try it yourself

- **The 1989 storm, in the browser:**
  [https://shibajichakraborty.science/explore/cable-voltage.html](https://shibajichakraborty.science/explore/cable-voltage.html)
  runs SCUBAS on TAT-8 through March 1989, section by section. It uses the SCUBAS 0.2.0 example
  setup from the last post, not the paper's run.
- **API documentation:** [https://api.shibajichakraborty.science/scubas/docs](https://api.shibajichakraborty.science/scubas/docs).
- **The data, digitised records and model output behind this post:**
  [doi:10.5281/zenodo.17653406](https://doi.org/10.5281/zenodo.17653406).
- **Code:** SCUBAS is at [https://github.com/shibaji7/SCUBAS](https://github.com/shibaji7/SCUBAS).

## In this series

Part 2 of *Cables and space weather*. It builds on
[Building SCUBAS](https://shibajichakraborty.science/blog/building-scubas.html), which introduced the
model and its estimate for TAT-8 in March 1989. Later parts appear in the series box at the top as
they are published.

## References

- Axe, G. A. (1968). Effects of earth's magnetism on submarine cables. *Post Office Electrical
  Engineers' Journal*, 61, 37.
- Chakraborty, S., Hartinger, M. D., Shi, X., Boteler, D. H., Lawrence, E., Boteler, C., Baker,
  J. B. H., & Macalester, M. (2026). Validating SCUBAS predictions of geomagnetically induced voltage
  in submarine cables using legacy superstorm observations. *Space Weather*, 24, e2025SW004843.
  [doi:10.1029/2025SW004843](https://doi.org/10.1029/2025SW004843)
- Chakraborty, S. (2025). Legacy storm analysis. Zenodo.
  [doi:10.5281/zenodo.17653406](https://doi.org/10.5281/zenodo.17653406)
- Medford, L. V., Lanzerotti, L. J., Kraus, J. S., & Maclennan, C. G. (1989). Transatlantic earth
  potential variations during the March 1989 magnetic storms. *Geophysical Research Letters*, 16(10), 1145.
  [doi:10.1029/GL016i010p01145](https://doi.org/10.1029/GL016i010p01145)
- Winckler, J. R., Peterson, L., Hoffman, R., & Arnoldy, R. (1959). Auroral X-rays, cosmic rays,
  and related phenomena during the storm of February 10–11, 1958. *Journal of Geophysical Research*,
  64(6), 597–610. [doi:10.1029/jz064i006p00597](https://doi.org/10.1029/jz064i006p00597)

## Data and acknowledgements

Figure and scores made from the paper's Zenodo release (CC BY 4.0) with
[skill.py](/assets/img/blog/scubas-1989-validation/_work/skill.py) and [make_fig.py](/assets/img/blog/scubas-1989-validation/_work/make_fig.py). Magnetic observatory data: Fredericksburg
(USGS), St. John's (NRCan), Eskdalemuir and Hartland (BGS), also available from the World Data
Centre for Geomagnetism, Kyoto. Thanks to E. Joshua Rigler (USGS Geomagnetism Program) for sharing
historical magnetograms. SC, MDH and XS are supported by NSF GEM 2452540 and 2402336 and NASA
award 80NSSC24K1026; SC also by the Center for Space and Atmospheric Research at ERAU; DHB by
Natural Resources Canada.

Drafted, and website tools built, with help from Claude (Anthropic); I reviewed and edited it.
