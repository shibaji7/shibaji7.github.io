// Explorer catalogue. Status flips to 'live' as each explorer is ported with real data.
export interface Explorer {
  id: string; title: string; summary: string; href: string; icon: string;
  tone: 'amber' | 'violet' | 'blue' | 'red' | 'teal' | 'green';
  status: 'live' | 'planned'; source: string; image?: string;
}

export const EXPLORERS: Explorer[] = [
  {
    id: 'live', title: 'The Sun right now', icon: 'sun', tone: 'amber', status: 'live',
    summary: 'Live GOES X-ray flux and flare class from NOAA, refreshed every minute, with an XRAP map of the HF absorption it causes now.',
    href: '/explore/live.html', source: 'Code: XRAP · Data: NOAA SWPC (live)',
  },
  {
    id: 'publications', title: 'Publications explorer', icon: 'chart', tone: 'blue', status: 'live',
    summary: 'Search and filter every paper by theme, year and authorship; papers-per-year chart.',
    href: '/publications.html', source: 'Data: papers.bib',
  },
  {
    id: 'flare-absorption', title: 'Solar flare → HF absorption', icon: 'sun', tone: 'amber', status: 'live',
    summary: 'Step through the 6 September 2017 X9.3 flare: GOES X-ray flux linked to global 5–30 MHz absorption maps from the XRAP and DRAP2 models.',
    href: '/explore/flare-absorption.html', source: 'Code: XRAP · Data: GOES/XRS',
    image: '/assets/img/explore/goes_xrs_2017-09-06.png',
  },
  {
    id: 'd-region', title: 'D-region profiles', icon: 'wave', tone: 'violet', status: 'live',
    summary: 'Electron density, collision frequency and absorption versus altitude through the 11 March 2015 X2.2 flare, for four dispersion formulations.',
    href: '/explore/d-region.html', source: 'Code: raidpy',
  },
  {
    id: 'cable-voltage', title: 'Submarine cable voltage', icon: 'bolt', tone: 'red', status: 'live',
    summary: 'The TAT-8 trans-Atlantic cable in the March 1989 storm: magnetic field, seafloor electric field and induced voltage, section by section, from SCUBAS.',
    href: '/explore/cable-voltage.html', source: 'Code: SCUBAS · Data: ground magnetometers',
  },
];
