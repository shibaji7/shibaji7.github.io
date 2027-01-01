// CV content, shared by /cv.html (full), /cv-1page.html and /cv-2page.html.
// Edit here; the journal-article list and counts come from assets/pdf/papers.bib.
// `short` is the wording used on the 1- and 2-page versions; `onePage: false` leaves an item off the 1-page CV.

export const person = {
  name: 'Shibaji Chakraborty',
  title: 'Research Scientist',
  unit: 'Space and Atmospheric Instrumentation Lab (SAIL)',
  unitShort: 'SAIL',
  org: 'Embry-Riddle Aeronautical University',
  emailEncoded: 'dWRlLnVhcmVANHNhcmthaGM=',
  site: 'shibajichakraborty.science',
  orcid: '0000-0001-6792-0037',
  updated: 'January 2027',
};

export interface Entry {
  when: string;        // full CV
  whenShort?: string;  // 1-/2-page
  role: string;
  roleShort?: string;
  org?: string;
  orgShort?: string;
  loc?: string;
  note?: string;
  href?: string;
  agency?: string;
  tone?: string;
  onePage?: boolean;
}

export const appointments: Entry[] = [
  { when: 'Sep 2024 – Present', whenShort: '2024–', role: 'Research Scientist', org: 'Space and Atmospheric Instrumentation Lab (SAIL)', orgShort: 'SAIL · Embry-Riddle Aeronautical University', loc: 'Embry-Riddle Aeronautical University · Daytona Beach, FL' },
  { when: 'May 2021 – Sep 2024', whenShort: '2021–2024', role: 'Postdoctoral Associate', org: 'Bradley Dept. of Electrical & Computer Engineering', orgShort: 'Virginia Tech (Baker & Ruohoniemi groups)', loc: 'Virginia Polytechnic Institute and State University · Blacksburg, VA', note: 'Advisors: Prof. J. B. H. Baker & Prof. J. M. Ruohoniemi' },
  { when: 'Sep 2010 – Jul 2015', whenShort: '2010–2015', role: 'Information Technology Analyst', roleShort: 'IT Analyst', org: 'Tata Consultancy Services Innovation Labs', loc: 'Kolkata, India', note: 'Home Energy Management, Device Management, PaaS gateway development (Python, Java, Scala, Akka)' },
];

export const education: Entry[] = [
  { when: '2015 – 2021', whenShort: '2021', role: 'Ph.D., Electrical Engineering', org: 'Virginia Polytechnic Institute and State University (Virginia Tech)', orgShort: 'Virginia Tech · Advisors: Baker & Ruohoniemi', href: 'https://vtechworks.lib.vt.edu/items/52e921bd-78e4-4bad-aaec-cd7aecacb862', note: 'Dissertation: Characterization and Modeling of Solar Flare Effects in the Ionosphere Observed by HF Instruments. Advisors: Prof. J. B. H. Baker & Prof. J. M. Ruohoniemi' },
  { when: '2019 – 2020', whenShort: '2020', role: 'M.A., Data Analytics and Applied Statistics', roleShort: 'M.A., Data Analytics & Applied Statistics', org: 'Virginia Polytechnic Institute and State University (Virginia Tech)', orgShort: 'Virginia Tech' },
  { when: '2015 – 2017', whenShort: '2017', role: 'M.S., Electrical Engineering', org: 'Virginia Polytechnic Institute and State University (Virginia Tech)', orgShort: 'Virginia Tech' },
  { when: '2006 – 2010', whenShort: '2010', role: 'B.Tech., Electronics and Communication Engineering', roleShort: 'B.Tech., Electronics & Communication', org: 'West Bengal University of Technology (WBUT) · Kolkata, India', orgShort: 'WBUT, Kolkata, India' },
];

export const grants: Entry[] = [
  { when: '2025', role: 'PI — Google Unrestricted Award (GARA)', roleShort: 'PI — Google GARA', agency: 'Google', tone: 'green', note: 'Quantifying Geomagnetically Induced Voltages in Global Submarine Cables Using the SCUBAS Model', org: 'SCUBAS submarine cable GMI quantification' },
  { when: '2024 – 2027', whenShort: '2024–27', role: 'PI — NSF-GEM Research Award', roleShort: 'PI — NSF-GEM', agency: 'NSF', tone: 'blue', note: 'Collaborative Research: GEM: Modeling Ionospheric and Magnetospheric Current Interactions with Submarine Cables', org: 'Ionospheric–magnetospheric currents & submarine cables' },
  { when: '2024 – 2027', whenShort: '2024–27', role: 'PI — NSF Research Award', roleShort: 'PI — NSF Eclipse', agency: 'NSF', tone: 'blue', note: 'Collaborative Proposal: Investigation of Ionospheric Density Response to American Solar Eclipses Using Coordinated Radio Observations with Modeling Support', org: 'Ionospheric density response to American solar eclipses' },
  { when: '2024 – 2025', whenShort: '2024–25', role: 'Co-I — NASA Research Award', agency: 'NASA', tone: 'red', note: 'Determining the Connections Between Driving Conditions, Magnetosphere-Ionosphere-Ground Properties, and Extreme Geomagnetic and Geoelectric Disturbances', org: 'Extreme geomagnetic & geoelectric disturbances', onePage: false },
  { when: '2022 – 2026', whenShort: '2022–26', role: 'Co-I (Institutional PI) — NASA LWS Research Award', roleShort: 'Co-I — NASA LWS', agency: 'NASA', tone: 'red', note: 'Ionospheric Responses to Thunderstorm-Generated Acoustic and Gravity Waves over the Continental US', org: 'Thunderstorm-generated AGW ionospheric responses' },
];

export const awards: Entry[] = [
  { when: '2022', role: 'JSPS Postdoctoral Fellowship (Short-term)', roleShort: 'JSPS Postdoctoral Fellowship', org: 'Japan Society for the Promotion of Science · Nagoya University, Japan' },
  { when: '2022', role: 'ISEE International Joint Research Fellowship', org: 'Institute for Space-Earth Environmental Research (ISEE), Nagoya University', onePage: false },
  { when: '2021', role: 'Best Conference Paper Award', roleShort: 'IEEE/WiSEE Best Paper Award', org: 'IEEE/WiSEE 2021 — Probabilistic Short-Wave Fadeout Detection' },
  { when: '2020', role: 'ASP Graduate Visitor Program (GVP) Fellowship', roleShort: 'NCAR/UCAR ASP-GVP Fellowship', org: 'NCAR/UCAR Advanced Study Program' },
  { when: '2019', role: 'Pratt Fellowship', org: 'Virginia Polytechnic Institute and State University', onePage: false },
  { when: '2018', role: 'Vella Fellowship & ISR-1 Summer School', roleShort: 'LANL Vella Fellowship', org: 'Los Alamos National Laboratory (LANL) / ISR' },
  { when: '2010', role: "Best Project Award — 'Electronically Yours'", org: 'Techno India (Newron category)', onePage: false },
];

// tone = colour of the matching research theme (see src/content/themes)
export const interests = [
  { label: 'Solar flare effects on the ionosphere', tone: 'amber' },
  { label: 'SuperDARN HF radar', tone: 'blue' },
  { label: 'Geomagnetically induced currents', tone: 'red' },
  { label: 'Submarine cable space weather', tone: 'red' },
  { label: 'Solar eclipse ionospheric dynamics', tone: 'violet' },
  { label: 'Acoustic & gravity waves (AGW/TID)', tone: 'blue' },
  { label: 'Machine learning for space weather', tone: 'green' },
  { label: 'Radio wave propagation', tone: 'amber' },
];

export const skills = [
  { area: 'Languages', items: 'Python, R, MATLAB, Julia, C/C++, Java, SQL' },
  { area: 'Data science / ML', items: 'TensorFlow, scikit-learn, Pandas, NumPy, Dask' },
  { area: 'Space physics models', items: 'SAMI3, WACCM-X, TIEGCM, IRI, PHaRLAP, skymamba, pyDARN, SCUBAS' },
  { area: 'Tools', items: 'Git, Docker, LaTeX, Flask, JavaScript, HPC/SLURM' },
];

// Counts that are not in papers.bib (journal articles are counted from it).
export const pubStats = { conference: 6, invited: 3, citations: '500+' };

export interface Talk { title: string; where: string; when: string; authors?: string; invited?: boolean; slides?: string; video?: string }
// Shown on /talks.html; the invited ones also on the CV. Same list as the DOCX/PDF CV. Add `slides` or `video` links here.
export const talks: Talk[] = [
  { invited: true, title: 'Characterization of Solar Flare Effects Observed by High Frequency Radar', where: 'HAO Colloquium, online', when: 'July 2023' },
  { invited: true, title: 'Coordinated Investigation of Antarctic Total Solar Eclipse (TSE) using SuperDARN HF Radars', where: 'CEDAR Workshop, Austin', when: 'June 2022', authors: 'with X. Shi, G. Chisham, J. M. Ruohoniemi, J. B. H. Baker, K. Stern and E. G. Thomas' },
  { invited: true, title: 'SuperDARN Radars in Space Science Research', where: 'CEDAR Workshop, Keystone', when: 'June 2017', authors: 'with M. Maimaiti' },
  { title: 'Solar flare-induced gradient drift instability observed by SuperDARN HF radars', where: 'AGU Fall Meeting, SA31B-2861', when: 'December 2023', authors: 'with N. Nishitani, J. M. Ruohoniemi, X. Shi, J. B. H. Baker and P. V. Ponomarenko' },
  { title: 'Quantifying Energy Deposition through Joule Heating from Ionospheric Ultra-Low-Frequency Perturbations using SuperDARN Data', where: 'AGU Fall Meeting, SA34A-07', when: 'December 2023', authors: 'led by X. Shi' },
  { title: 'Solar Flare effects on High Latitude Electrodynamics', where: 'AGU Fall Meeting, Chicago', when: 'December 2022', authors: 'with N. Nishitani, J. M. Ruohoniemi, J. B. H. Baker, X. Shi and B. Kunduri' },
  { title: 'Modeling Geomagnetic Induction in Submarine Cable', where: 'AGU Fall Meeting, Chicago', when: 'December 2022', authors: 'led by D. Boteler' },
  { title: 'The Role of Flare-Driven Ionospheric Electron Density Changes on the Doppler Flash Observed by SuperDARN HF Radars', where: 'STE, Nagoya University, Japan', when: 'September 2022', authors: 'with N. Nishitani, L. Qian, J. Ruohoniemi, J. Baker and J. McInerney' },
  { title: 'Origination of Ionospheric G-condition following a Total solar eclipse', where: 'TESS, Bellevue', when: 'August 2022', authors: 'with L. Qian, J. Mabie, J. M. McInerney, S. Mark, P. J. Erickson and G. Earle' },
  { title: 'Ionospheric Response to Solar Flares Observed in SuperDARN HF Radars', where: 'SoSpIM, online', when: 'June 2022', authors: 'with N. Nishitani, J. M. Ruohoniemi and J. B. H. Baker' },
  { title: 'The effects of solar flare-driven ionospheric electron density change on Doppler Flash', where: 'SuperDARN Workshop', when: '2021', authors: 'with L. Qian, J. M. Ruohoniemi, J. Baker and J. McInerney' },
  { title: 'Testing the role of Dispersion Relation & Collision Frequency Formulations on Estimation of Shortwave-Fadeout (SWF)', where: 'URSI GASS, Rome', when: '2021', authors: 'with J. B. H. Baker, R. A. D. Fiori, J. M. Ruohoniemi and K. A. Zawdie' },
  { title: 'A Study of Solar Flare Effects on Mid and High Latitude Radio Wave Propagation using SuperDARN HF Radar', where: 'AGU Fall Meeting, Washington DC', when: 'December 2018', authors: 'with J. B. H. Baker, J. M. Ruohoniemi, S. Bailey, R. A. D. Fiori and N. Nishitani' },
];
export const invitedTalks = talks.filter((t) => t.invited).map((t) => `${t.where.replace(',', ' (Invited),').replace(/^(.*), online$/, '$1, Online')}, ${t.when}`);

// Selected publications (DOIs in papers.bib), newest first.
export const selectedDois = [
  '10.1029/2025RS008464',
  '10.1029/2026JA035164',
  '10.1029/2025SW004852',
  '10.1029/2025SW004843',
  '10.1029/2024EA004007',
  '10.1029/2025JA033824',
  '10.3389/fphy.2022.1022475',
  '10.1029/2022JA030342',
];

export const service: Entry[] = [
  { when: '2022', role: 'Primary Convener', org: 'AGU Fall Meeting' },
  { when: 'Since 2021', role: 'OSPA Judge', org: 'AGU Outstanding Student Presentation Awards' },
  { when: '2022, 2024', role: 'Judge', org: 'CEDAR Workshop' },
  { when: '2023', role: 'Panel Reviewer', org: 'NASA Research Program' },
  { when: '2024', role: 'Panel Reviewer', org: 'NSF Research Program' },
  { when: '2018', role: 'Mentor', org: 'Google Summer of Code · Virginia Tech', onePage: false },
  { when: 'Since 2021', role: 'Active Member', org: 'SuperDARN Data Visualization Working Group', onePage: false },
];
export const reviewerFor = 'Nature Communications · JGR: Space Physics · Space Weather · Radio Science · Astrophysical Journal · Earth Planet and Science · IEEE TGRS · Advances in Space Research · EGU Sphere · Journal of Space Weather and Space Climate';
export const reviewerForShort = 'Nature Comm., JGR, Space Weather, Radio Sci., ApJ, IEEE TGRS, JSWSC';

export const outreach: Entry[] = [
  { when: 'Since 2021', role: 'Volunteer Faculty — Summer Pre-College Programs', org: 'Center for the Enhancement of Engineering Diversity (CEED) · Virginia Tech', note: 'Imagination (rising 7th–8th graders) and Pathways for Future Engineers (first-generation rising 10th–12th graders)' },
  { when: 'Since 2021', role: 'Volunteer Faculty — Science & Collaborative Talks', org: 'CEED · Virginia Tech (freshmen orientation sessions)' },
];
