// Web admin (Keystatic) at /keystatic. Every save is a file change in this repository:
//   local mode  (default, `npm run dev`)        -> writes files on this machine
//   GitHub mode (PUBLIC_KEYSTATIC_GITHUB=1)    -> commits to GitHub after signing in with a GitHub
//                                                 account that has write access to the repo
// The site build reads the same files, so a saved edit is live after the next deploy.
import { config, collection, fields } from '@keystatic/core';

const ICONS = ['sun', 'moon', 'wave', 'bolt', 'chart', 'compass', 'book', 'code', 'search', 'github'].map((v) => ({ label: v, value: v }));
const TONES = ['amber', 'violet', 'blue', 'red', 'teal', 'green'].map((v) => ({ label: v, value: v }));
const list = (label: string, description?: string) =>
  fields.array(fields.text({ label }), { label: `${label}s`, description, itemLabel: (p) => p.value || '(empty)' });
const order = fields.integer({ label: 'Order', description: 'Position in lists (lower comes first, e.g. 10, 20, 30).', defaultValue: 100 });

export default config({
  storage: import.meta.env.PUBLIC_KEYSTATIC_GITHUB === '1'
    ? { kind: 'github', repo: { owner: 'shibaji7', name: 'shibaji7.github.io' }, branchPrefix: 'admin/' }
    : { kind: 'local' },
  ui: {
    brand: { name: 'shibajichakraborty.science' },
    navigation: { Content: ['writing', 'updates', 'papersInbox'], Site: ['software', 'themes', 'explorers'] },
  },
  collections: {
    writing: collection({
      label: 'Writing (essays and posts)',
      path: 'src/content/writing/*',
      slugField: 'title',
      format: { contentField: 'body' },
      entryLayout: 'content',
      columns: ['title', 'date'],
      schema: {
        title: fields.slug({ name: { label: 'Title' }, slug: { label: 'URL slug', description: 'Becomes /blog/<slug>.html. Do not change it after publishing.' } }),
        dek: fields.text({ label: 'Dek (one-paragraph summary)', multiline: true }),
        date: fields.date({ label: 'Date', validation: { isRequired: true } }),
        tags: list('Tag'),
        category: fields.text({ label: 'Category (optional)' }),
        series: fields.text({ label: 'Series (optional)' }),
        builds_on: list('Builds on (post slug)'),
        related: list('Related (post slug)'),
        image: fields.text({ label: 'Social / hero image path', description: 'e.g. /assets/img/blog/<slug>/figure.png' }),
        image_alt: fields.text({ label: 'Image alt text', multiline: true }),
        linkedin_url: fields.text({ label: 'LinkedIn post URL (optional)' }),
        draft: fields.checkbox({ label: 'Draft (hide from the site)', defaultValue: false }),
        generator: fields.text({ label: 'Generator', description: 'Set by the SciComm Studio publisher ("scicomm-studio"). Leave as is.' }),
        body: fields.markdoc({
          label: 'Text',
          extension: 'md',
          description: 'Markdown. The four older essays are written in HTML: edit those in code, not here.',
        }),
      },
    }),

    papersInbox: collection({
      label: 'Papers to add',
      path: 'src/content/papers-inbox/*',
      slugField: 'label',
      format: { data: 'json' },
      schema: {
        label: fields.slug({ name: { label: 'Short label', description: 'Any name, e.g. "Chakraborty 2027 GRL".' } }),
        bibtex: fields.text({
          label: 'BibTeX entry',
          multiline: true,
          validation: { isRequired: true },
          description: 'Paste the full BibTeX (on the publisher page use "Cite" / "Export citation", or open https://www.doi2bib.org with the DOI). The paper appears on the site after the next deploy; `make merge-papers` later moves it into assets/pdf/papers.bib.',
        }),
      },
    }),

    updates: collection({
      label: "What's new (home page)",
      path: 'src/content/updates/*',
      slugField: 'title',
      format: { data: 'json' },
      columns: ['title', 'date'],
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        date: fields.date({ label: 'Date', validation: { isRequired: true } }),
        kind: fields.text({ label: 'Kind', description: 'Small label, e.g. Software, Paper, Explorer, Talk', defaultValue: 'Update' }),
        text: fields.text({ label: 'One or two sentences', multiline: true }),
        href: fields.text({ label: 'Link', description: 'e.g. /software/skymamba.html', validation: { isRequired: true } }),
        image: fields.text({ label: 'Image path (optional)' }),
        hide: fields.checkbox({ label: 'Hide', defaultValue: false }),
      },
    }),

    software: collection({
      label: 'Software',
      path: 'src/content/software/*',
      slugField: 'id',
      format: { data: 'json' },
      columns: ['name'],
      schema: {
        id: fields.slug({ name: { label: 'ID', description: 'Lower-case id used in /software/<id>.html' } }),
        order,
        name: fields.text({ label: 'Name', validation: { isRequired: true } }),
        tagline: fields.text({ label: 'Tagline' }),
        description: fields.text({ label: 'Description', multiline: true }),
        repo: fields.url({ label: 'Repository URL', validation: { isRequired: true } }),
        docs: fields.url({ label: 'Documentation URL (optional)' }),
        pypi: fields.url({ label: 'PyPI URL (optional)' }),
        role: fields.text({ label: 'Your role', defaultValue: 'Lead developer' }),
        tags: list('Tag'),
        dois: list('DOI', 'Papers that describe or use it, e.g. 10.3389/fphy.2022.1022475'),
        themes: list('Theme id', 'e.g. flares-hf-radio, gic-submarine-cables'),
        figure: fields.object({
          src: fields.text({ label: 'Figure path (optional)', description: 'e.g. /assets/img/Thinsheet-Model.png' }),
          caption: fields.text({ label: 'Figure caption' }),
        }, { label: 'Figure' }),
        note: fields.text({ label: 'Notice (HTML, optional)', multiline: true, description: 'Shown at the top of the software page, e.g. a known error.' }),
      },
    }),

    themes: collection({
      label: 'Research themes',
      path: 'src/content/themes/*',
      slugField: 'id',
      format: { data: 'json' },
      columns: ['title'],
      schema: {
        id: fields.slug({ name: { label: 'ID', description: 'Used in /research/<id>.html' } }),
        order,
        title: fields.text({ label: 'Title', validation: { isRequired: true } }),
        short: fields.text({ label: 'Short title' }),
        icon: fields.select({ label: 'Icon', options: ICONS, defaultValue: 'sun' }),
        tone: fields.select({ label: 'Colour', options: TONES, defaultValue: 'blue' }),
        tools: fields.text({ label: 'Tools line', description: 'e.g. SuperDARN · XRAP · raidpy' }),
        summary: fields.text({ label: 'Summary', multiline: true }),
        body: fields.text({ label: 'Body (HTML)', multiline: true }),
        figures: fields.array(fields.object({
          src: fields.text({ label: 'Image path' }),
          caption: fields.text({ label: 'Caption', multiline: true }),
        }), { label: 'Figures', itemLabel: (p) => p.fields.src.value || '(figure)' }),
        dois: list('DOI', 'Papers always listed on this theme'),
        pattern: fields.text({ label: 'Keyword pattern', description: 'Regular expression matched against paper titles/abstracts, e.g. flare|absorption' }),
        patternFlags: fields.text({ label: 'Pattern flags', defaultValue: 'i' }),
        software: list('Software id'),
        explorers: list('Explorer id', 'e.g. ray-paths, cable-voltage'),
        oldPages: list('Old page id', 'Old projects/<id>.html pages that redirect here'),
      },
    }),

    explorers: collection({
      label: 'Explorers',
      path: 'src/content/explorers/*',
      slugField: 'id',
      format: { data: 'json' },
      columns: ['title'],
      schema: {
        id: fields.slug({ name: { label: 'ID' } }),
        order,
        title: fields.text({ label: 'Title', validation: { isRequired: true } }),
        icon: fields.select({ label: 'Icon', options: ICONS, defaultValue: 'chart' }),
        tone: fields.select({ label: 'Colour', options: TONES, defaultValue: 'blue' }),
        status: fields.select({ label: 'Status', options: [{ label: 'Live', value: 'live' }, { label: 'Planned', value: 'planned' }], defaultValue: 'planned' }),
        summary: fields.text({ label: 'Summary', multiline: true }),
        href: fields.text({ label: 'Link', description: 'e.g. /explore/<id>.html' }),
        source: fields.text({ label: 'Source line', description: 'e.g. Code: XRAP · Data: GOES/XRS' }),
        image: fields.text({ label: 'Card image (optional)' }),
      },
    }),
  },
});
