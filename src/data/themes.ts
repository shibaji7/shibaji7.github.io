// Research themes. Text is ported from the old research/project pages (projects/R01–R05, Da01–Da04).
// Papers are matched by DOI (from the old "Key publications" lists) and then by a keyword pattern.
import type { Paper } from '../lib/bib';

export interface Theme {
  id: string;
  title: string;
  short: string;
  icon: string;          // tabler icon name (inline SVG lookup in Icon.astro)
  tone: 'amber' | 'violet' | 'blue' | 'red' | 'teal' | 'green';
  tools: string;         // short line under the card title
  summary: string;
  body: string;          // HTML, ported prose
  figures: { src: string; caption: string }[];
  dois: string[];
  pattern: RegExp;
  software: string[];    // ids from software.ts
  oldPages: string[];    // old projects/*.html ids that redirect here
}

export const THEMES: Theme[] = [
  {
    id: 'flares-hf-radio',
    title: 'Solar flares and HF radio',
    short: 'Flares and HF radio',
    icon: 'sun',
    tone: 'amber',
    tools: 'SuperDARN · XRAP · raidpy',
    summary: 'Shortwave fadeout, the Doppler flash and ionospheric sluggishness driven by solar X-ray and EUV radiation.',
    body: `
<p>Solar flares disrupt High Frequency (HF, 3–30 MHz) radio propagation. The best-known effect is enhanced absorption of HF signals in the D region, called shortwave fadeout (SWF). Using SuperDARN HF radar observations and first-principles modeling, this work characterizes and models flare-induced HF absorption.</p>
<h2>The Doppler flash</h2>
<p>Before the absorption sets in, flares cause sudden phase and frequency shifts in HF signals, the "Doppler flash". Its sources were investigated with the NCAR WACCM-X model and HF ray tracing.</p>
<h2>Ionospheric sluggishness</h2>
<p>Sluggishness is the characteristic time lag of the ionospheric response to a flare. This work examined how it varies with flare intensity and what it says about D-region ion chemistry.</p>
<h2>Ionospheric electrodynamics</h2>
<p>HF radars observed decameter-scale field-aligned irregularities appearing near the dawn terminator shortly after the X9.3 flare of 6 September 2017, with line-of-sight Doppler velocities near 300 m/s aligned with equatorward reverse convection. Follow-up work in Japan was supported by a JSPS Postdoctoral Fellowship (short-term) and an ISEE International Joint Research Fellowship (Nagoya University).</p>
<h2>Detection and monitoring</h2>
<p>Two probabilistic anomaly-detection schemes (modified Z-score and a nonlinear energy operator) identify SWF events in SuperDARN backscatter counts; the monthly flare and SWF counts correlate at about 0.73 (IEEE WiSEE 2021 Best Paper). The methods feed a monitoring tool that summarizes flare-driven SWF across the North American SuperDARN radars, with modeled absorption maps at flare peak.</p>`,
    figures: [
      { src: '/assets/img/SWF.png', caption: 'Shortwave fadeout (SWF) event in SuperDARN observations.' },
      { src: '/assets/img/DF.png', caption: 'Doppler flash: modeled (a) and observed (b) Doppler velocity at the Blackstone radar at 22:08 UT.' },
      { src: '/assets/img/Slugg.png', caption: 'Ionospheric sluggishness at the Ottawa riometer during the 11 March 2015 flare, from three estimation methods.' },
      { src: '/assets/img/swf_anomaly_event.png', caption: 'SWF detection applied to Blackstone radar data on 11 March 2015 (Z-score in red, NEO in blue).' },
      { src: '/assets/img/SWF_monitoring.png', caption: 'GOES X-ray irradiance and SuperDARN ground scatter from the BKS/FHE/FHW radars, with flare and blackout times marked.' },
    ],
    dois: ['10.1002/2017RS006488', '10.1029/2020JA028813', '10.1029/2021RS007285', '10.1029/2021JA029300', '10.1029/2022JA030342', '10.1029/2025JA033824', '10.1109/WiSEE50203.2021.9613835', '10.1016/j.jastp.2022.105843'],
    pattern: /flare|fadeout|absorption|D[- ]region|X-ray/i,
    software: ['xrap', 'pydarn'],
    oldPages: ['R01', 'Da02', 'Da03'],
  },
  {
    id: 'eclipses',
    title: 'Solar eclipses and the ionosphere',
    short: 'Eclipses',
    icon: 'moon',
    tone: 'violet',
    tools: '2017, 2023 and 2024 eclipses',
    summary: 'How the ionosphere responds when the Moon’s shadow switches off solar EUV over North America.',
    body: `
<p>During a solar eclipse the drop in solar radiation reduces ionization, which changes the plasma density of the ionosphere. NSF award #2412294 (2024–2027, PI) studies the ionospheric response to the October 2023 and April 2024 eclipses observed by HF sounding, and compares it with the August 2017 eclipse.</p>
<h2>Science questions</h2>
<ul>
<li>What is the relative importance of the reduced EUV flux, thermospheric winds, and photoelectron transport and heating for the variation of the F-region height hmF2?</li>
<li>What controls the formation, magnitude and duration of the ionospheric G-condition (NmF1 ≥ NmF2), and how does it change with latitude, longitude, local time and magnetic field orientation?</li>
<li>How do these changes affect HF propagation through the bottomside ionosphere, and how does that depend on frequency?</li>
</ul>
<h2>Observations and models</h2>
<p>The campaign combines NSF-supported HF facilities (SuperDARN and the HamSCI citizen-science network) and ionosondes with numerical simulations used to interpret the observations.</p>`,
    figures: [
      { src: '/assets/img/TSEGAE.png', caption: 'Paths of the CONUS eclipses (90% occultation for October 2023, totality for the others), ionosonde locations, and SuperDARN fields of view.' },
      { src: '/assets/img/TSE2017-Impact.png', caption: 'Line-of-sight velocity from beam 7 of the Christmas Valley West SuperDARN radar during the August 2017 eclipse.' },
    ],
    dois: ['10.1029/2023GL106432', '10.1029/2024EA004007'],
    pattern: /eclipse/i,
    software: ['pynasonde', 'trace'],
    oldPages: ['R03'],
  },
  {
    id: 'gravity-waves-tids',
    title: 'Atmospheric gravity waves and TIDs',
    short: 'Gravity waves and TIDs',
    icon: 'wave',
    tone: 'blue',
    tools: 'MSTIDs · ray tracing · NASA LWS',
    summary: 'Ionospheric disturbances generated by thunderstorms and other weather, and what they do to HF propagation.',
    body: `
<p>This work studies how ionospheric disturbances generated by thunderstorms, snowstorms and orographic forcing affect HF communication, using SuperDARN radars and 3D ray tracing (PHaRLAP) to quantify changes in the maximum usable frequency (MUF).</p>
<p>As Co-I (institutional PI) on the NASA Living With a Star award “Ionospheric responses to thunderstorm-generated acoustic and gravity waves over the continental US” (2022–2026), the contribution is SuperDARN analysis and ray tracing of how traveling ionospheric disturbances (TIDs) modify the MUF. Recent work covers orographic gravity waves before the December 2022 cold-air outbreak and thunderstorm-generated waves across the CONUS.</p>`,
    figures: [
      { src: '/assets/img/AGW-SuperDARN.png', caption: 'SuperDARN geometry for MSTID detection and a range-time plot of ground-scatter power from Blackstone beam 15, 19 November 2010.' },
      { src: '/assets/img/AGWData.png', caption: 'Multi-instrument TID characterization combining SuperDARN, GPS TEC and ionosonde data.' },
    ],
    dois: ['10.1029/2024JA032485', '10.5194/angeo-43-511-2025', '10.1029/2025JA034012', '10.1029/2025RS008464'],
    pattern: /gravity wave|travel+ing ionospheric|\bTIDs?\b|MSTID|acoustic/i,
    software: ['trace', 'pydarn'],
    oldPages: ['R05'],
  },
  {
    id: 'gic-submarine-cables',
    title: 'Geomagnetic induction and submarine cables',
    short: 'GIC and submarine cables',
    icon: 'bolt',
    tone: 'red',
    tools: 'SCUBAS · GeoPulse',
    summary: 'Geoelectric fields and induced voltages along submarine fiber-optic cables during geomagnetic disturbances.',
    body: `
<p>Geomagnetic disturbances induce geoelectric fields in the Earth and in seawater. These drive geomagnetically induced currents (GICs) and voltages in long conductors, including the power-feed systems of submarine fiber-optic cables.</p>
<p>SCUBAS (Submarine Cables Upset by Auroral Streams) is an open-source Python model that estimates the underwater geoelectric field and the voltage along a cable from ground magnetometer records. It uses a generalized thin-sheet analysis, implemented as a transmission-line representation of the conductive and resistive layers (series impedance Z, parallel admittance Y).</p>
<h2>Monitoring</h2>
<p>Current work extends SCUBAS from event studies toward routine monitoring of induced voltages along cable routes: ingesting near-real-time magnetometer data, computing route voltages, and building a validation set across storms and regions.</p>`,
    figures: [
      { src: '/assets/img/Thinsheet-Model.png', caption: 'Thin-sheet model used in SCUBAS, with the layered seafloor represented as a transmission line.' },
      { src: '/assets/img/GMD.png', caption: 'Induced voltage along a transoceanic cable during a geomagnetic storm, computed with SCUBAS.' },
      { src: '/assets/img/submarine_cables.png', caption: 'Global submarine cable network.' },
    ],
    dois: ['10.3389/fphy.2022.1022475', '10.4236/ijg.2023.148041', '10.1029/2023SW003687'],
    pattern: /submarine|cable|geoelectric|induced current|induction|GIC/i,
    software: ['scubas', 'geopulse'],
    oldPages: ['R02', 'Da04'],
  },
  {
    id: 'solar-features',
    title: 'Coronal holes and solar features',
    short: 'Solar features',
    icon: 'circle-half',
    tone: 'teal',
    tools: 'Coronal holes · CHIPS',
    summary: 'Probabilistic identification of coronal holes and their boundaries in solar EUV images.',
    body: `
<p>Part of the COSPAR ISWAT coronal-hole team. CHIPS (Coronal Hole Identification using Probabilistic Scheme) identifies coronal holes and their boundaries in solar EUV images and assigns a probability to each detection.</p>
<p>The uncertainty estimates matter for comparing observed and modeled coronal holes, which is how magnetic models of the corona are tested and refined.</p>`,
    figures: [
      { src: '/assets/img/chipsimage01.png', caption: 'CHIPS output for a 19.3 nm 4k FITS image at stages of the identification pipeline.' },
      { src: '/assets/img/chipsimage02.png', caption: 'Coronal-hole regions and probabilities for four thresholds.' },
    ],
    dois: [],
    pattern: /coronal hole/i,
    software: ['pychips'],
    oldPages: ['R04'],
  },
  {
    id: 'data-science',
    title: 'Data science for space weather',
    short: 'Data science and ML',
    icon: 'chart',
    tone: 'green',
    tools: 'Storm forecasting · uncertainty',
    summary: 'Probabilistic forecasting of geomagnetic activity and anomaly detection in radar time series.',
    body: `
<p>A two-layer model forecasts the Kp index 3 hours ahead with uncertainty bounds: a deterministic classifier separates storm (Kp ≥ 5⁻) from non-storm conditions, and probabilistic regressors predict Kp. Adding solar X-ray flux as an input, a proxy for transient solar activity, improves skill at storm onset.</p>`,
    figures: [
      { src: '/assets/img/2LayerModel.png', caption: 'Model architecture: deterministic classifier (threshold Kp = 5) and probabilistic regressors.' },
      { src: '/assets/img/2LayerOutput.png', caption: 'Three-hour forecast of storm probability and Kp, 22–31 July 2004.' },
    ],
    dois: ['10.1051/swsc/2020037'],
    pattern: /neural|machine learning|probabilistic prediction|mutual information/i,
    software: [],
    oldPages: ['Da01'],
  },
];

export function themesFor(p: Paper): Theme[] {
  const hay = `${p.title} ${p.keywords.join(' ')}`;
  return THEMES.filter((t) =>
    (p.doi && t.dois.some((d) => d.toLowerCase() === p.doi!.toLowerCase())) || t.pattern.test(hay));
}

export function papersFor(t: Theme, papers: Paper[]): Paper[] {
  return papers.filter((p) => themesFor(p).some((x) => x.id === t.id));
}

export const OLD_PAGE_TARGET: Record<string, string> = Object.fromEntries(
  THEMES.flatMap((t) => t.oldPages.map((o) => [o, `/research/${t.id}.html`])),
);
