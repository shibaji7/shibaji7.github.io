---
title: "Building SCUBAS: from Faraday's law to pip install scubas"
dek: "Submarine cables carry most of the world's internet traffic and still have a copper power conductor that a magnetic storm can push a voltage onto. SCUBAS is open-source Python that estimates that voltage. Here it runs on the TAT-8 cable through the March 1989 storm."
date: 2026-12-17
tags: ["space weather", "submarine cables", "geomagnetic induction", "open source", "Python"]
series: "Cables and space weather"
builds_on: ["internet-apocalypse"]
related: []
image: "/assets/img/blog/building-scubas/figure.png"
image_alt: "Three panels for the TAT-8 trans-Atlantic cable during the March 1989 geomagnetic storm. Top: map of the cable from New Jersey to Cornwall in nine sections (continental shelf at each end, deep ocean, and the Mid-Atlantic Ridge), with three magnetic observatories, FRD, STJ and HAD. Middle: change in the horizontal magnetic field at the three observatories on 13 to 14 March 1989, measured from 00:00 UT on 13 March, swinging by more than 1,500 nanotesla at Hartland. Bottom: the end-to-end cable voltage modelled by SCUBAS 0.2.0, peaking at minus 393 volts at 01:37 UT on 14 March."
generator: scicomm-studio
---

> **Correction, 24 December 2026.** The voltages and electric fields in this article are about twice
> too large. SCUBAS scales one step wrongly (the inverse Fourier transform that turns the spectrum back
> into a time series), so every field it computes from a magnetometer record is doubled. Corrected, the
> peak TAT-8 voltage is about **196 V, not 393 V**, still at 01:37 UT on 14 March. The peak seafloor
> fields become 192 mV/km off New Jersey (not 385), 268 off Cornwall (not 536), about 50 to 65 on the
> deep-ocean sections (not 100 to 130) and 82 on the Mid-Atlantic Ridge (not 164). No excursion passes
> 300 V. The timing, the shape of the curves and the ratios between sections do not change, so the
> shielding by deep water stands. The 2022 paper reports its checks as correlations, which do not
> test scale; I have not checked whether the code used then had this error. The text, figure and animation
> below are as first published. The error is in every SCUBAS release on PyPI so far, 0.1.1 to 0.2.0; until
> it is fixed, the online explorer and API also show the doubled values.

In February 1958 a magnetic storm hit while the first trans-Atlantic telephone cable, TAT-1, was
carrying calls. Callers heard the line alternate between loud squawks and faint whispers: the storm
was inducing a voltage along the cable that added to, then subtracted from, the voltage that
powered its repeaters ([Chakraborty et al., 2022](https://doi.org/10.3389/fphy.2022.1022475), and the
1958 account cited there).

Cables have changed since then. They carry light now, not voices on copper, and they carry more than
95% of international internet traffic. But a fibre-optic cable still has a copper conductor running
its whole length, because the repeaters that boost the light need power fed from the shore. Recordings on
the trans-Atlantic TAT-8 cable during the March 1989 storm showed that its power feed could
be affected in an extreme storm; there was no outage, but the system came close to the threshold where service would have
been disrupted (Medford et al., 1989, as summarised in the 2022 paper).

I wrote about the bigger worry in [Internet Apocalypse](https://shibajichakraborty.science/blog/internet-apocalypse.html).
This series is about the tool behind it: how you actually compute the voltage a storm puts on a
cable, and how far you can trust the number.

## From Faraday's law to a cable voltage

A geomagnetic storm is, at the ground, a magnetic field that changes over minutes to hours. By
Faraday's law a changing magnetic field drives an electric field, and the Earth and ocean are
conductors, so currents and voltages appear in them. A long cable lying on the seafloor, earthed at
both ends, picks up the difference in potential between its ends.

SCUBAS (Submarine Cables Upset by Auroral Streams) turns that idea into a calculation in four steps:

1. **Magnetic field in.** A record from a magnetic observatory near each part of the route, at
   one-minute resolution.
2. **Electric field at the seafloor.** The ocean and the Earth beneath it are modelled as layers,
   each with its own conductivity. A transfer function, computed for each layered profile, turns the
   magnetic record into the electric field at the seafloor.
3. **Each section is a transmission line.** The route is split into sections whose ocean depth and
   rock layers are roughly uniform: the continental shelf at each end, stretches of deep ocean, the
   Mid-Atlantic Ridge. Each section is represented as a transmission line, whose series impedance
   and shunt admittance come from its layers, and is reduced to an equivalent-pi circuit.
4. **One network.** The sections and the land at each end are joined in a single nodal network, which
   gives the potential along the cable and at its two ends.

```
magnetic record (B) -> transfer function -> seafloor electric field (E)
                    -> equivalent-pi sections -> nodal network -> cable voltage
```

The 2022 paper describes the method and tested the code against analytic solutions: the seafloor
electric field for a uniform Earth and for an Atlantic ocean-Earth profile (correlation within 1 part
in 10⁶), and the voltage along electrically long and electrically short sections (correlation within 1 part
in 10⁹). It also found two things
that shape every result since:

- **Seawater shields.** The deeper the ocean, the smaller the electric field at the seafloor. Ocean
  depth is the parameter with the most influence on the seafloor field.
- **The layers below matter.** The model is sensitive to the conductivity structure of the ocean and
  the Earth, so the same storm gives different voltages on different routes.

## Running it on March 1989

The figure runs SCUBAS 0.2.0, installed from PyPI, on the March 1989 example that ships with the
code. TAT-8 is modelled from Tuckerton, New Jersey, to Widemouth Bay in Cornwall, in nine sections.
Each section is driven by the magnetic record of one of three observatories: Fredericksburg (FRD,
Virginia), St. John's (STJ, Newfoundland) and Hartland (HAD, England).

![TAT-8 route, magnetometer input and modelled cable voltage, 13 to 14 March 1989](/assets/img/blog/building-scubas/figure.png)

The animation plays the same run through time, in 5-minute steps. On the map, each section is
coloured by the seafloor electric field SCUBAS computes for it. The two continental-shelf sections
light up most: up to 385 mV/km off New Jersey and 536 mV/km off Cornwall, against about 100 to
130 mV/km on the deep-ocean sections and 164 mV/km on the Mid-Atlantic Ridge. The clearest
comparison is at the Cornwall end, where both sections are driven by the same Hartland record: the
deep-ocean section DO-6 peaks at 104 mV/km and the shelf at 536 mV/km. Same input, but 4.5 km of
seawater over DO-6 against 100 m on the shelf, and thicker sediment, crust and lithosphere under the
shelf. The deep water is the shielding the 2022 paper describes; the layers below add to the
difference. The bottom panel draws the end-to-end voltage as time runs and pauses at the 393 V peak.

<video controls muted playsinline preload="metadata" poster="/assets/img/blog/building-scubas/movie_poster.png" src="/assets/img/blog/building-scubas/movie.mp4" style="width:100%;max-width:720px;display:block;margin:1.5rem auto" aria-label="Animation of the March 1989 storm on the TAT-8 cable: seafloor electric field on each of the nine sections, the three magnetometer records, and the modelled end-to-end cable voltage, drawn in 5-minute steps from 00:00 UT on 13 March to 12:00 UT on 14 March, pausing at minus 393 volts at 01:37 UT on 14 March."></video>


| section | observatory | length |
|---|---|---:|
| CS-W (continental shelf, west) | FRD | 173 km |
| DO-1 (deep ocean) | FRD | 373 km |
| DO-2 | STJ | 1,835 km |
| DO-3 | STJ | 279 km |
| DO-4 | STJ | 563 km |
| DO-5 | STJ | 419 km |
| MAR (Mid-Atlantic Ridge) | STJ | 957 km |
| DO-6 | HAD | 1,025 km |
| CS-E (continental shelf, east) | HAD | 463 km |

In total that is about 6,090 km of cable.

- **Top:** the route and the three observatories.
- **Middle:** the input, as the change in the horizontal magnetic field at each observatory from
  00:00 UT on 13 March. The field swings by hundreds of nanotesla at all three, and by more than
  1,500 nT at Hartland early on 14 March.
- **Bottom:** the output. The modelled voltage between the two ends of the cable reaches 393 V at
  01:37 UT on 14 March (shown negative, with the sign SCUBAS's own March 1989
  example uses), and passes 300 V in five separate excursions between 21:29 UT on 13 March and the peak, the last of which contains it.

## What is new in 0.2.0

SCUBAS 0.2.0 was released on 20 November 2026. It does not change the model: the public API, the
file formats and the numbers of 0.1.9 are pinned by a compatibility suite, which includes this
March 1989 event. What changed is the engineering around it:

- tests on Python 3.11 to 3.13, with pandas 2 and pandas 3;
- documentation rebuilt, with a section on the model, its assumptions and its limits;
- each of the 35 constants in the existing code listed with its unit and, where one exists, its source
  (10 sourced, 25 marked as assumed, with no citation invented);
- a new license: LGPL-3.0-or-later (0.1.9 and earlier stay MIT);
- a roadmap with four planned capabilities, none of them built yet: uncertainty in the cable voltage,
  automatic splitting of a route into sections, an auroral electrojet source, and a numerical coastal
  model.

## Caveats

- **This is a model estimate, not a measurement.** Whether SCUBAS gets the voltage TAT-8 actually saw
  in March 1989 is the subject of the next post in this series.
- **SCUBAS is alpha research software.** Its own documentation says results for other cables, regions
  or storms are not guaranteed, and the numbers may change between versions.
- **Each section is one-dimensional.** Within a section the layers are assumed uniform, and each
  section's electric field is computed on its own; the transmission-line network then handles the
  joins between sections.
- **Three observatories for 6,000 km.** Each section takes the record of one observatory, so the
  storm's structure between them is not resolved.
- **One input record has an odd stretch.** Fredericksburg's horizontal field stays near its
  maximum, +900 to +1,000 nT, for about an hour late on 13 March, with a flat top for a few minutes
  (middle panel). I have not checked whether that is real or a limit of the 1989 digital record; it
  feeds the two western sections.

## Try it yourself

- **The same storm, in the browser:** [https://shibajichakraborty.science/explore/cable-voltage.html](https://shibajichakraborty.science/explore/cable-voltage.html).
  The TAT-8 voltage through March 1989 from the same SCUBAS run, section by section.
- **As data:** [https://api.shibajichakraborty.science/scubas/v1/events/tat8-1989?start=1989-03-14T01:30Z&end=1989-03-14T01:45Z&step=1](https://api.shibajichakraborty.science/scubas/v1/events/tat8-1989?start=1989-03-14T01:30Z&end=1989-03-14T01:45Z&step=1)
  returns the cable voltage minute by minute around the peak, −392.74 V at 01:37 UT, with the package
  version and commit that produced it. `POST /scubas/v1/cable` runs your own cable layout against the
  same storm.
- **API documentation:** [https://api.shibajichakraborty.science/scubas/docs](https://api.shibajichakraborty.science/scubas/docs).
  Free, no key, 60 requests a minute.
- **In Python:** `pip install scubas`, then run `examples/network_1989.py` from the
  [repository](https://github.com/shibaji7/SCUBAS). The core of it is:

```python
from scubas.cables import Cable, TransmissionLine

sections = []
for c in SECTION_DEFINITIONS:          # route, conductivity profile and observatory file per section
    tl = TransmissionLine(sec_id=c["sec_id"],
                          directed_length={"edge_locations": c["edge_locations"]},
                          elec_params={"site": c["profile"], "width": 1.0, "flim": [1e-6, 1.0]},
                          active_termination=c.get("terminations"))
    tl.compile_oml(bfield_data_files=[c["dataset"]], csv_file_date_name="Date")
    tl.compute_eqv_pi_circuit(components=["X", "Y"])
    sections.append(tl)

voltage = -Cable(sections, components=["X", "Y"]).tot_params["Vt(v)"]
```

## In this series

Part 1 of *Cables and space weather*. It builds on
[Internet Apocalypse](https://shibajichakraborty.science/blog/internet-apocalypse.html). Next: checking
SCUBAS against what the cable recorded in March 1989. Later parts appear in the series box at the top
as they are published.

## References

- Chakraborty, S., Boteler, D. H., Shi, X., Murphy, B. S., Hartinger, M. D., Wang, X., Lucas, G., &
  Baker, J. B. H. (2022). Modeling geomagnetic induction in submarine cables. *Frontiers in Physics*,
  10, 1022475. https://doi.org/10.3389/fphy.2022.1022475 (open access, CC BY)
- Medford, L. V., Lanzerotti, L. J., Kraus, J. S., & Maclennan, C. G. (1989). Transatlantic Earth
  potential variations during the March 1989 magnetic storms. *Geophysical Research Letters*, 16,
  1145–1148. https://doi.org/10.1029/GL016i010p01145

## Acknowledgments

**Co-authors.** The SCUBAS method paper (Chakraborty et al., 2022) is joint work with David Boteler,
Xueling Shi, Benjamin Murphy, Michael Hartinger, Xuan Wang, Greg Lucas and Joseph Baker. Full reference
above; its funding is listed in the paper.

**Data.** One-minute magnetometer data from the Fredericksburg (USGS), St. John's (NRCan) and Hartland
(BGS) observatories, as shipped with SCUBAS in `examples/datasets/1989`. Map coastlines: Natural Earth (public domain).

**Software.** SCUBAS 0.2.0 (LGPL-3.0-or-later, https://github.com/shibaji7/SCUBAS) and the API code at
https://github.com/shibaji7/research-api; the figure script is in this post's `media/_work/` folder.

Drafted, and website tools built, with help from Claude (Anthropic); I reviewed and edited it.
The science, data choices and final wording are mine.
