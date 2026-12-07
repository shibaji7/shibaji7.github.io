// Public software only (clearance = "public" in the SciComm project registry, with a public repository).
// Links were checked to resolve before being added here.
export interface Software {
  id: string;
  name: string;
  tagline: string;
  description: string;
  repo: string;
  docs?: string;
  pypi?: string;
  role: string;           // author / lead developer / contributor
  tags: string[];
  dois: string[];         // papers that describe or use it
  themes: string[];       // theme ids
  figure?: { src: string; caption: string };
}

export const SOFTWARE: Software[] = [
  {
    id: 'scubas',
    name: 'SCUBAS',
    tagline: 'Induced voltages in submarine cables',
    description: 'Submarine Cables Upset by Auroral Streams. Estimates the underwater geoelectric field and the voltage along submarine cables from ground magnetometer records, using a thin-sheet / transmission-line model of the seafloor.',
    repo: 'https://github.com/shibaji7/SCUBAS',
    docs: 'https://scubas.readthedocs.io/en/latest/',
    role: 'Lead developer',
    tags: ['Python', 'GIC', 'Submarine cables'],
    dois: ['10.3389/fphy.2022.1022475', '10.1029/2023SW003687'],
    themes: ['gic-submarine-cables'],
    figure: { src: '/assets/img/Thinsheet-Model.png', caption: 'Thin-sheet seafloor model used in SCUBAS.' },
  },
  {
    id: 'geopulse',
    name: 'GeoPulse',
    tagline: 'Geomagnetically induced current engine',
    description: 'A Python package for geomagnetically induced current calculations, published on PyPI with documentation on Read the Docs.',
    repo: 'https://github.com/shibaji7/geopulse',
    docs: 'https://geopulse.readthedocs.io/en/latest/',
    pypi: 'https://pypi.org/project/geopulse/',
    role: 'Lead developer',
    tags: ['Python', 'GIC'],
    dois: [],
    themes: ['gic-submarine-cables'],
  },
  {
    id: 'xrap',
    name: 'XRAP',
    tagline: 'X-ray absorption prediction for HF radio',
    description: 'Estimates solar-flare-driven HF absorption from GOES X-ray flux, solar zenith angle and frequency, with the data-optimized XRAP model (Fiori, Chakraborty & Nikitina 2022) and a DRAP2-style model for comparison.',
    repo: 'https://github.com/shibaji7/XRAP',
    role: 'Lead developer',
    tags: ['Python', 'HF absorption', 'Solar flares'],
    dois: ['10.1016/j.jastp.2022.105843'],
    themes: ['flares-hf-radio'],
    figure: { src: '/assets/img/SWF_monitoring_model.png', caption: 'Modeled absorption maps at the peak of the 31 December 2023 flare.' },
  },
  {
    id: 'pynasonde',
    name: 'pynasonde',
    tagline: 'Ionosonde data processing',
    description: 'A Python toolkit for ingesting, analyzing and visualizing ionosonde data from DIGISONDE DPS4D and VIPIR systems.',
    repo: 'https://github.com/shibaji7/pynasonde',
    docs: 'https://pynasonde.readthedocs.io/en/latest/',
    role: 'Lead developer',
    tags: ['Python', 'Ionosonde'],
    dois: ['10.1016/j.softx.2026.102617'],
    themes: ['eclipses'],
  },
  {
    id: 'trace',
    name: 'TRACE',
    tagline: 'HF ray tracing in Python',
    description: 'A Python workflow for ionospheric density modeling, PHaRLAP coupling, and 2D and 3D HF ray-path analysis.',
    repo: 'https://github.com/shibaji7/trace',
    docs: 'https://pytrace.readthedocs.io/en/latest/',
    role: 'Lead developer',
    tags: ['Python', 'Ray tracing', 'HF propagation'],
    dois: ['10.1029/2025RS008464'],
    themes: ['gravity-waves-tids', 'eclipses'],
  },
  {
    id: 'pychips',
    name: 'pyCHIPS',
    tagline: 'Coronal hole identification',
    description: 'Coronal Hole Identification using Probabilistic Scheme: finds coronal holes and their boundaries in solar EUV images and estimates detection probabilities.',
    repo: 'https://github.com/shibaji7/pyCHIPS',
    docs: 'https://pychips.readthedocs.io/en/latest/',
    role: 'Lead developer',
    tags: ['Python', 'Solar EUV'],
    dois: [],
    themes: ['solar-features'],
    figure: { src: '/assets/img/chipsimage02.png', caption: 'Coronal-hole regions and probabilities for four thresholds.' },
  },
  {
    id: 'pydarn',
    name: 'pyDARN',
    tagline: 'SuperDARN data visualization',
    description: 'The SuperDARN community Python library for range-time plots, fan plots and convection maps.',
    repo: 'https://github.com/SuperDARN/pydarn',
    role: 'Co-author and contributor',
    tags: ['Python', 'SuperDARN'],
    dois: ['10.3389/fspas.2022.1022690'],
    themes: ['flares-hf-radio', 'gravity-waves-tids'],
  },
];
