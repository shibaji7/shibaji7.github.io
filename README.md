# shibajichakraborty.science

Personal research website of Shibaji Chakraborty, built with [Astro](https://astro.build) (static output).

```
make install     # npm ci
make serve       # dev server on http://localhost:4321 (live reload)
make preview     # real build (incl. search) served on :4321
make check       # build + internal link/anchor check
```

## Where things live

| What | Where |
|---|---|
| Publications (source of truth) | `assets/pdf/papers.bib` (path kept; other tools read it) |
| Research themes (text, figures, paper matching) | `src/data/themes.ts` |
| Software list | `src/data/software.ts` |
| Explorers catalogue | `src/data/explorers.ts` |
| Essays | `src/content/writing/<slug>.md` → `/blog/<slug>.html` |
| Images | `public/assets/img/` |
| Pages | `src/pages/` (`build.format: 'file'` keeps the old `.html` URLs) |
| CV / Teaching content | `src/legacy/*.html` (ported from the old site), `public/cv-1page.html`, `public/cv-2page.html` |

Old `projects/R01.html` … `Da04.html` URLs redirect to the matching research theme.

Deploy: push to `master` → `.github/workflows/deploy.yml` builds and publishes `dist/` to `gh-pages` with the custom domain `shibajichakraborty.science` (CNAME).
The base URL is `SITE_URL` in `astro.config.mjs`.

Progress, next steps and backlog: see [PROGRESS.md](PROGRESS.md).
