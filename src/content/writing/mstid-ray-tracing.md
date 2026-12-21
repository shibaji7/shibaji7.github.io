---
title: "Ripples in the ionosphere: tracing HF radio rays through MSTIDs in 2D and 3D"
dek: "On 27 May 2017 thunderstorms over the US Midwest sent acoustic-gravity waves into the ionosphere, and a SuperDARN radar in Kansas watched its radio signal land nearer and farther, over and over. Our Radio Science paper traced the rays in 2D through a model of that day. Here I take a first look at the same model ionosphere in 3D."
date: 2026-12-21
tags: ["ionosphere", "MSTID", "acoustic-gravity waves", "HF ray tracing", "SuperDARN"]
builds_on: []
related: []
image: "/assets/img/blog/mstid-ray-tracing/figure_2d.png"
image_alt: "Two panels for the SuperDARN Fort Hays East radar, beam 11, 11.5 MHz, 27 May 2017. Top: a side view of HF radio rays traced in 2D with PHaRLAP at 19:00 UT, ground range 0 to 2,000 km along the beam and altitude 0 to 400 km. Behind the rays, the model's travelling ionospheric disturbance appears as tilted red and blue bands, a few percent denser and thinner than the average along the beam, between about 140 and 300 km altitude, with the layer peak near 250 km as a dashed line. Low rays (black) turn between about 130 and 225 km and come back down about 1,240 to 1,970 km from the radar, marked by yellow squares; steeper rays (red) escape to space; a few rays (green) skim along near 190 or 245 km and travel past 2,000 km. Bottom: skip distance from 16:00 to 21:00 UT. Observed points (black) move between about 1,530 and 2,115 km; the model line (orange) moves between about 1,230 and 1,720 km, swinging most between 18:30 and 20:00 UT, and the two come closest in a shaded window from 18:40 to 19:10 UT."
generator: scicomm-studio
---

On the afternoon of 27 May 2017 a cluster of thunderstorms built over Kansas and moved toward Missouri.
High above them, the ionosphere was rippling. GNSS receivers across the United States
recorded semi-concentric rings of slightly higher and lower electron content spreading out from the thunderstorms. The SuperDARN
radars at Fort Hays in Kansas picked up the same ripples in a different way: the place where their radio
signal came back to the ground kept moving nearer and farther, by about 100 to 200 km either way, over a
three-hour window.

Our paper in *Radio Science* ([Chakraborty et al., 2026](https://doi.org/10.1029/2025RS008464)) asks how a
thunderstorm in the lower atmosphere does that to a radio signal, and whether a chain of physics models can
reproduce it.

## Thunderstorms, acoustic-gravity waves and radio rays

High-frequency (HF, 3 to 30 MHz) radio reaches over the horizon by refracting in the ionosphere and
coming back down. Aircraft over oceans, ships, amateur operators and emergency services still rely on it,
and so do the SuperDARN radars. A SuperDARN radar sends pulses up at a range of angles. Some come down
far away, scatter off the rough ground or sea, and return along the same path. That "ground scatter"
starts at a minimum distance, the **skip distance**. Inside it, the rays have not yet come down.

Thunderstorms release heat as rain forms, and that heating launches **acoustic-gravity waves (AGWs)**,
pressure and buoyancy waves that travel up through the atmosphere. In the F region of the ionosphere they push the plasma
around, compressing it in some places and thinning it in others. The result is a set of travelling
ripples a few hundred kilometres apart, called **medium-scale travelling ionospheric disturbances
(MSTIDs)**. A ray that meets a denser patch bends back sooner; a ray that meets a thinner patch goes
higher and lands farther. As the ripples travel, the skip distance breathes in and out.

## Three models in a chain

We used three models, each handing its output to the next:

1. **MAGIC** (Model for Acoustic–Gravity wave Interactions and Coupling) simulates the waves. The
   thunderstorm heating comes from NEXRAD weather-radar rainfall, so the source follows the real thunderstorms.
2. **GEMINI** computes the ionosphere's response on a grid with roughly 10 km spacing, driven by the
   MAGIC waves every 60 s. A second GEMINI run without the waves serves as the control.
3. **PHaRLAP** traces HF rays through the GEMINI electron density, in 2D, along the beams of the Fort
   Hays East (FHE) radar at its operating frequency of 11.5 MHz.

The day was geomagnetically calm (daily Dst 7 nT, Ap 13).

## What the paper found

**Skip distance swings.** The model's skip distance moves back and forth with the same period as the
observed one. The phase does not line up: the agreement is relatively good between about 18:40 and 19:10 UT and
weaker at other times. We expect that. The thunderstorm heating is an estimate from rainfall, the background
ionosphere comes from empirical models, and small errors in wave speed or source timing shift the
phase.

**Possible ducted rays.** In the control ionosphere, rays at 21.7 to 21.9° elevation at 19:30 UT do
nothing unusual. With the MSTID present, the ray near 21.8° is bent upward by a ripple crest and then
glides along the density peak for more than 250 km of ground range. This is a **Pedersen mode**, a ray
trapped near the layer peak that can travel unusually far. In the model the ripples open several narrow
channels like this, at lower elevation angles than in a smooth ionosphere. The Fort Hays radars did not
detect Pedersen modes on this day, so for now it is a model result.

![PHaRLAP 2D rays along beam 11 at 19:00 UT over the MSTID, and the skip distance from 16 to 21 UT, observed against model](/assets/img/blog/mstid-ray-tracing/figure_2d.png)

**The 2D picture.** (a) The paper's PHaRLAP rays along beam 11 at 19:00 UT, launched every 1° from 5 to
30°, over the MSTID as δNe/Ne: each point's departure from a 400 km running mean along the beam. Black
rays come back to the ground (yellow squares), red rays escape, and green rays (from a finer 0.1° fan) travel past the
2,000 km edge of the model. (b) The skip distance on beam 11 from 16:00 to 21:00 UT: the observed leading edge of
the far ground scatter (black) and the model's F-region skip (orange). The shaded band is the window of
closest agreement. The model swings most between about 18:30 and 20:00 UT and drifts nearer the radar
afterwards, while the observed edge moves back out. These are raw values; the paper compares detrended series.
The observed edge cannot go below 1,500 km, because nearer scatter is set aside as E-region echoes.

## The new part: the same ionosphere in 3D

The paper traced in 2D: each ray stays in the vertical plane of its beam. Real ripples are tilted
fronts, so they can also push a ray sideways. The paper names 3D tracing as future work. The figures here
are a first look, made for this article, with the 3D tracer in my pytrace code.

Two caveats before the pictures. First, pytrace's 3D tracer is isotropic: no magnetic field and no
collisions, unlike PHaRLAP's full magnetoionic 3D mode. Second, the paper's control run is not on this
machine. As a stand-in, I smoothed GEMINI horizontally over about 400 km, which removes the MSTID scales
and leaves the large-scale layer. All "with and without MSTID" comparisons below are GEMINI against its
smoothed self.

![Rays from beam 11 traced in 3D through the GEMINI ionosphere at 19:00 UT, with the MSTID shown as δNe/Ne on a curtain above the beam](/assets/img/blog/mstid-ray-tracing/figure.png)

**The overview (above).** Rays leave the Fort Hays East radar along beam 11 at 19:00 UT, launched every
1° in elevation. The curtain above the beam shows the MSTID as δNe/Ne: red bands are a few percent
denser than the smoothed background, blue bands a few percent thinner. The purple sheet is the surface
where the white 21° ray turns around, at a density of 10^5.48 electrons per cm³, about 214 km up; it is
corrugated by the same bands. Yellow dots are where rays come down. Grey squares are where the radar
actually recorded ground scatter in that scan, on all beams. Most of it lies beyond the nearest model
landings, but those nearest landings come from low rays that turn below about 200 km, and the paper
sets aside near-range scatter as E-region echoes. Taking only rays that turn above 200 km, the paper's
saved 2D run gives a beam 11 skip of about 1,510 km (group range) at 19:00 UT, close to the observed leading edge at about
1,575 km. 19:00 UT is inside the window where the paper found the best agreement.

![Beam 11 rays in 3D over the map, with electron density on a curtain and the model skip distance across the field of view](/assets/img/blog/mstid-ray-tracing/fig_hero.png)

**Electron density along the beam.** The same scene with plain electron density on the curtain. The
dashed line on the map marks the nearest model landing on each beam (the figure calls it the skip
distance, but it includes rays turning below 200 km); the small yellow dots are model ground scatter
from all 22 beams. The model grid repeats GEMINI's edge values north of about 55°N, where the
simulation domain ends, so landings up there are less meaningful.

![Three views of the beam 11 rays: a 3D box, a side view, and a top view with the MSTID pattern](/assets/img/blog/mstid-ray-tracing/fig_volume.png)

**Three views.** (a) The rays inside a 3D box, with the turning surface rippled by the MSTID. The
coloured rays are launched across the beam width, at five elevations from 8 to 26°. (b) Side view: the
rays projected onto the beam plane, over electron density. (c) Top view: where each ray goes sideways,
over the MSTID at 251 km.

![Model ground-scatter footprint for all 22 beams, and the sideways deviation of beam 11 rays with and without the MSTID](/assets/img/blog/mstid-ray-tracing/fig_footprint.png)

**Sideways push.** (a) Model ground-scatter landings for all 22 beams over the MSTID at 251 km, with the
nearest landing on each beam with and without the MSTID (ground range, any ray; the map is left blank
outside the GEMINI domain). Across the 22 beams, the nearest landing ranges from 1,194 to 1,246 km
through GEMINI, and stays between 1,235 and 1,238 km in the smoothed ionosphere: the ripples make it
vary from beam to beam. (b) How far beam 11
rays drift out of the beam plane. In the smoothed ionosphere they stay within about 6 km. With the MSTID
they spread out: the 20° ray lands 24 km to one side, against 1 km without the ripples, and rays at 24
and 25° land 23 and 41 km to the other side (the 25° ray runs off the bottom of the panel). Each beam
covers about ±1.6° of azimuth, so these rays still land within their own beam's sector.

## What it means, and what it does not

The 2D result stands on its own: a thunderstorm-driven MSTID modulates where HF signals land, and a chain of
first-principles models gets the period of that modulation right but not its phase. The 3D picture adds
a geometric point: the ripples also steer rays sideways by tens of kilometres, which a 2D trace cannot
show. Here the shifts stay inside the beam's own sector; whether that holds for stronger disturbances
is an open question.

It does not yet say how big that effect is in a magnetised ionosphere, and the smoothed background is
only a stand-in for a proper control run. The next steps are PHaRLAP's 3D magnetoionic tracing, as the
paper proposes, and the time evolution: tracing every few minutes to watch the landing points move.

## References

- Chakraborty, S., Inchin, P. A., Debchoudhury, S., Bergsson, B., Zettergren, M., & Ruohoniemi, J. M.
  (2026). The impacts of tropospheric gravity wave-generated MSTIDs on skywaves at mid-latitude North
  American sector observed and modeled using SuperDARN HF radars. *Radio Science*, 61, e2025RS008464.
  https://doi.org/10.1029/2025RS008464 (open access, CC BY-NC-ND)

## Acknowledgments

**Co-authors.** The paper is joint work with P. A. Inchin, S. Debchoudhury, B. Bergsson, M. Zettergren
and J. M. Ruohoniemi. The figures here are regenerated from the model output, not taken from the paper.

**Data.** SuperDARN Fort Hays East radar data, 27 May 2017. As in the paper: "The authors acknowledge
the use of SuperDARN data. SuperDARN is a collection of radars funded by national scientific funding
agencies of Australia, Canada, China, France, Italy, Japan, Norway, South Africa, United Kingdom, and
the United States of America. The Fort Hays East and FHW radars are maintained and operated by Virginia
Tech with support from NSF under AGS-1935110." Map coastlines: Natural Earth (public domain).

**Funding.** This research is supported by NASA LWS 80NSSC22K1022.

**Software.** MAGIC, GEMINI and PHaRLAP for the paper; the 3D figures use pytrace in
https://github.com/shibaji7/LWS_AGW_TID_Analysis (`thd_tid_pynasonde/pytrace`), run through a short
wrapper that reads the GEMINI output.

Drafted, and website tools built, with help from Claude (Anthropic); I reviewed and edited it.
The science, data choices and final wording are mine.
