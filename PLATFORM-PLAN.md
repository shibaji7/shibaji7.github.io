# Plan: dynamic website and REST APIs on one server

Status: **agreed with Shibaji 2026-12-06**; nothing built or bought yet.

Decisions:
- One Hetzner server in **Ashburn, US** runs the **website and the APIs**; GitHub Pages stays as a
  **static backup mirror**.
- Website gets: a **web admin** to add content, **pages rendered live**, a **contact /
  collaboration form**, and **privacy-friendly analytics**.
- APIs open to **anyone, rate-limited**; repositories **public**; services **XRAP, SCUBAS,
  GeoPulse, raidpy, TRACE** (phased, see below).

## Goal

1. Make the website dynamic: content added from a browser, pages that render fresh data per
   request, visitor messages, visit counts.
2. Run Shibaji's public research packages as web services at `https://api.shibajichakraborty.science`,
   so the website (and anyone else) can run the real models on their own inputs: any flare time,
   place, frequency, cable or storm, not only the precomputed events.

Not in scope: visitor accounts, comments, paid tiers, private or embargoed projects, the
restricted data area, anything that publishes to LinkedIn.

## Architecture

```
                        Cloudflare DNS (DNS only)
                                 │
                     Hetzner VPS, Ashburn (Ubuntu 24.04, Docker Compose)
                     Caddy: HTTPS, routing, rate limits, compression
   ┌─────────────────────────────┼──────────────────────────────┐
shibajichakraborty.science   api.shibajichakraborty.science
Astro (Node server mode)       FastAPI services (below)
 ├ most pages pre-built        Redis (cache)
 ├ live pages rendered
 │   per request
 ├ /keystatic  admin (GitHub login)
 └ /api/contact  form → email + ntfy

Backup: the same pages, pre-built, also deploy to GitHub Pages (shibaji7.github.io).
```

### Website (dynamic)

- **Astro in hybrid mode** with the Node adapter: every page that does not need fresh data is
  still pre-built at deploy time (fast, cacheable); pages marked `prerender = false` render on each
  request. URLs stay the same (`/blog/<slug>.html` etc.), so LinkedIn links keep working.
- **Live pages:** `/now` (current GOES class, recent flares, XRAP absorption from the API, rendered
  on the server so it also works without JavaScript and for link previews); explorer pages that
  take parameters, e.g. `/explore/flare-absorption.html?date=2024-10-03T12:20Z`, rendered with a
  fresh XRAP run; home page "Sun now" rendered on the server. Short cache (about 60 s) so a burst of
  visitors does not hit NOAA or the models each time.
- **Web admin: Keystatic** (open source, built for Astro) at `/keystatic`.
  - Sign in with GitHub; only accounts with write access to the website repo can edit.
  - Content stays as files in git (markdown, YAML), so every edit is a commit Shibaji can see and
    undo, and the SciComm Studio publisher keeps working unchanged (it writes the same files).
  - Editable from forms: essays/posts, software entries, research themes, explorers catalogue,
    teaching, CV sections. Papers: a form that takes a DOI or pasted BibTeX and appends it to
    `assets/pdf/papers.bib`.
  - To make that possible, `src/data/software.ts`, `themes.ts` and `explorers.ts` move to content
    collections (one YAML file per entry) with the same schema.
  - Saving commits to GitHub, and the deploy pipeline rebuilds and redeploys within a few minutes.
- **Contact / collaboration form** at `/contact`: name, email, affiliation, topic, message.
  Cloudflare Turnstile (free, privacy-friendly) against bots, per-IP limits, and messages
  delivered by email through a transactional email service (Resend or Postmark free tier, from a
  `no-reply@` address on the domain) plus an ntfy push. Shibaji's email address is never shown on
  the page. Messages are not stored beyond the delivery log.
- **Analytics: Cloudflare Web Analytics** (free, no cookies, no personal data, hosted by Cloudflare, so
  nothing runs on the server). Page views per page, referrers (for example visits from LinkedIn),
  countries, devices, in the Cloudflare dashboard. Works on the GitHub Pages copy too. (Umami was built
  first and dropped on 2026-12-08 to fit a 2 GB server.)

### Research APIs

```
api.shibajichakraborty.science
                ├─ /xrap/v1/...     FastAPI container  (xrap)
                ├─ /scubas/v1/...   FastAPI container  (scubas)
                ├─ /geopulse/v1/... FastAPI container  (geopulse)
                ├─ /raidpy/v1/...   FastAPI + worker  (raidpy; slow runs go through a job queue)
                ├─ /trace/v1/...    FastAPI + worker  (hfpytrace, pure-Python tracers only)
                └─ /status          health of every service
              Redis   (cache: GOES downloads, repeated requests; job queue for long runs)
```

- **One container per package.** Each service pins its own package version and can be updated,
  restarted or scaled on its own; a crash in one does not take down the others.
- **Explorers fall back.** "Run your own" features call the API and fall back to their
  precomputed data if the API is slow or down, so no page ever breaks.
- **Interactive docs for free.** FastAPI serves OpenAPI docs at `/xrap/docs`, `/scubas/docs`, etc.

## Hosting

| Item | Choice | Cost (approx., confirm at purchase) |
|---|---|---|
| Server | Hetzner Cloud, Ashburn, VA, Ubuntu 24.04, **CPX12, 1 vCPU / 2 GB ($10.99/mo)** runs website + XRAP/SCUBAS/GeoPulse + Redis (about 1–1.2 GB, estimated); CPX22, 2 vCPU / 4 GB ($19.49/mo) for headroom (choice pending). Resize upward when the CPU-heavy raidpy service is added (step 11; a few minutes of downtime). Hetzner backups add 20 % | $10.99 or $19.49 / month (Hetzner US prices seen 2026-12-08) |
| Email delivery | Resend or Postmark free tier (domain verified in Cloudflare) | free at this volume |
| Bot protection | Cloudflare Turnstile | free |
| Backup site | GitHub Pages (static mirror of the pre-built pages) | free |
| DNS | Cloudflare (already there): apex, `www`, `api`, `stats` → server IP, "DNS only" | free |
| HTTPS | Caddy, automatic Let's Encrypt | free |
| Images | GitHub Container Registry (ghcr.io) | free |
| Uptime alerts | Healthchecks.io or UptimeRobot free tier, plus ntfy (already used by SciComm Studio) | free |

Scaling later: resize the server in the Hetzner console (a few minutes of downtime); move heavy
jobs to a job queue (Redis + worker) on the same box; add a second server behind the same name.

### Failover

If the server is down, the website is moved back to GitHub Pages by switching the four A and four
AAAA records in Cloudflare back to GitHub's addresses (written down as a runbook; about 5 minutes
plus DNS caching). The mirror is rebuilt on every deploy, so it is never stale. Live pages, admin,
contact form and APIs are unavailable while on the mirror; everything else works.

## Code layout

Website: this repository. Adds `@astrojs/node`, Keystatic, the `/contact` and `/now` routes, a
`Dockerfile`, and a deploy workflow that (1) builds the server image and deploys it to the VPS and
(2) builds the static mirror and publishes it to `gh-pages`.

APIs and server config: new repository, proposed name `shibaji7/research-api`:

```
research-api/
  compose.yml                 caddy + website + redis + one service per package
  Caddyfile                   sites (apex, www, api, stats), rate limits, CORS
  common/                     shared FastAPI bits: provenance block, limits, errors, caching
  services/xrap/              app.py, Dockerfile (pip install xrap==<pinned>), tests/
  services/scubas/            app.py, Dockerfile, tests/
  ops/                        server bootstrap, deploy and check scripts
  .github/workflows/          test → build images → push to ghcr → deploy over SSH
```

Every response carries a `provenance` block: package name, version, git commit, the function
called, the data source, and the paper to cite. Same rule as the website: real code, real data.

## v1 endpoints

**XRAP** (public, ready)
- `GET /xrap/v1/absorption?time=&lat=&lon=&freq=&model=xrap|drap2` → dB at one point, with the
  GOES flux and solar zenith angle used.
- `GET /xrap/v1/timeseries?start=&end=&lat=&lon=&freq=&model=` → GOES flux and absorption series
  (window capped, e.g. 3 days). GOES via `xrap.fetch_goes_xrs` (SunPy for history, SWPC JSON for the
  last 7 days), cached.
- `GET /xrap/v1/map?time=&freq=&model=&res=2|4` → global grid (the flare explorer, any time).
- `GET /xrap/v1/now?freq=` → current flux, class and map from the live SWPC feed (server-side
  version of the live panel).

**SCUBAS** (public, ready) - built 2026-12-08; magnetometer upload not yet
- `GET /scubas/v1/profiles` → the built-in Ocean-Earth conductivity profiles.
- `GET /scubas/v1/events` → bundled published events (TAT-8, March 1989 first).
- `POST /scubas/v1/cable` → body: cable sections (end coordinates + profile name, terminations) and
  either a bundled event id or an uploaded 1-min magnetometer CSV (size and length capped) →
  per-section E-field and voltage, end potentials, total cable voltage.

**GeoPulse** (public, PyPI) - built 2026-12-08
- `GET /geopulse/v1/earth-models` → built-in 1-D Earth conductivity models.
- `GET /geopulse/v1/earth-models/{id}/impedance` → plane-wave surface impedance, phase, apparent resistivity.
- `GET /geopulse/v1/benchmarks/horton2012?e_north=&e_east=` → substation GIC on the EPRI21 test grid for a uniform
  field, next to Horton et al. (2012) Table VII.
- Not served: GeoPulse's `examples/case_studies`, because most of them use synthetic stand-ins for magnetometer data.
  A case can be added when it runs on the real data of its source paper.

**raidpy** (marked public in projects.toml, but **not yet in git or on GitHub**)
- `POST /raidpy/v1/swf` → submit a flare run (location, frequency, time window, formulation);
  returns a job id. `GET /raidpy/v1/jobs/{id}` → status, then column absorption and the altitude
  profiles (the D-region explorer, for any event). Runs take tens of seconds or more, so they go
  through the Redis job queue with a worker container and a per-IP limit on queued jobs.
- **Prerequisite:** put raidpy under git and publish it (it is marked public). A public API repo
  cannot install unpublished code without publishing it inside the container image anyway.

**TRACE / hfpytrace** (MIT) - **Python code only; no MATLAB and no PHaRLAP on the server**
- The service installs hfpytrace's pure-Python parts: the 1-D and 2-D ray tracers
  (`hfpytrace.model.rt1d`, `rt2d`), homing (`hfpytrace.homing`, finding launch angles that reach a
  target), dispersion relations, and the FDTD solver (`hfpytrace.fdtd`). `pharlap.py`,
  `plottrace.py` and the PHaRLAP-based 3-D tracer (`model/rt3d.py`) are left out, and the PHaRLAP
  library download (`ensure_pharlap_lib`) is never called.
- `POST /trace/v1/rays` → frequency, elevation/azimuth fan, location and time, background
  ionosphere (IRI) → ray paths, ground range, group delay, virtual height.
- `POST /trace/v1/homing` → transmitter and target → the propagation modes that connect them.
- `POST /trace/v1/fdtd` (job queue) → small 2-D FDTD runs with capped grid size and run time.
- Before launch: confirm the Python tracers' import path does not pull in `pharlap.py` or
  `matlab` (an import test in CI enforces this), and compare one NVIS case with the existing
  example output.

**Not in v1:** pynasonde (ionogram upload processing) can follow the same pattern later.

## Guard rails

- **Clearance.** Only packages and data marked `public` in `knowledge/projects.toml`. No partner
  cable studies (Google, Meta, AJC), no unpublished storm studies, no files from
  `~/Claude-Cowork-Studies/_data/restricted/**`.
- **Abuse limits.** Per-IP rate limits in Caddy; request size caps; per-request timeouts (e.g. 30 s);
  CPU and memory limits per container; inputs validated by FastAPI/Pydantic (ranges for lat, lon,
  frequency, time windows).
- **CORS.** Browser access allowed from `shibajichakraborty.science`; other origins get read-only
  GET access (or none) - decide in review.
- **Server security.** SSH keys only, no root or password login, firewall open on 22/80/443 only,
  unattended security upgrades, containers run as non-root with read-only file systems.
- **Admin access.** Keystatic edits need a GitHub account with write access to the website repo;
  no passwords stored on the server. Analytics lives in the Cloudflare account.
- **Privacy.** Analytics without cookies or personal data; the contact form keeps no copy beyond
  delivery; Shibaji's email is never in page source.
- **Data licences.** GOES/SWPC (public domain) and INTERMAGNET data carry their acknowledgement in
  `provenance`; uploaded files are processed in memory and not kept.

## Steps

| # | Who | What |
|---|---|---|
| 1 | Claude | Website: hybrid mode with the Node adapter; `Dockerfile`; runs locally in Docker with the same pages and URLs; static mirror build still works |
| 2 | Claude | Website: move software / themes / explorers to content collections; add Keystatic (local mode first) |
| 3 | Claude | `research-api` repo: Caddy, Redis, XRAP service + tests; compose runs the website and API together locally |
| 4 | Claude | SCUBAS and GeoPulse services; `/now` and parameterised explorer pages using the XRAP API |
| 5 | Claude | `/contact` with Turnstile and email delivery (test mode); analytics loader (Umami built 2026-12-08, replaced by Cloudflare Web Analytics the same day) |
| 6 | Shibaji | Hetzner account, SSH key, create a CPX12 (2 GB) or CPX22 (4 GB) server in Ashburn; tell Claude its IP; Cloudflare Web Analytics token |
| 7 | Shibaji | Accounts: Resend or Postmark (verify the domain with the DNS records they give), Cloudflare Turnstile site key; GitHub OAuth app for Keystatic (Claude walks through each) |
| 8 | Claude (with OK) | Bootstrap the server (user, firewall, Docker), first deploy on `api.` only, check HTTPS |
| 9 | Shibaji (with Claude) | Cut-over: Cloudflare apex and `www` records → server IP; check every old URL, then the publisher end to end |
| 10 | Shibaji | Deploy secrets in GitHub so pushes deploy automatically |
| 11 | Shibaji / Claude | Resize the server to 4 vCPU / 8 GB; raidpy published on GitHub, then its job-queue service; TRACE service on the pure-Python tracers (no MATLAB, no PHaRLAP) |
| 12 | Claude | Uptime checks + ntfy alerts; failover runbook tested once; PROGRESS.md and README updated |

## Verification

- Unit tests per service compare API output with direct package calls (same numbers, e.g. the
  TAT-8 −373 V peak and XRAP's 49.0 dB at 20°N 30°E during the 2017 flare).
- Load check: ~20 concurrent map requests stay under the time limit on the chosen server size.
- From a browser: `https://api.shibajichakraborty.science/xrap/docs` loads with a valid certificate;
  the live panel and explorers still work with the API stopped (fallback).
- Website on the server: every URL in today's `dist/` still returns 200 (or its redirect); link
  check clean; LinkedIn preview tags unchanged; SciComm Studio test article publishes and goes
  live; a Keystatic edit becomes a commit and is live after redeploy; a test contact message
  arrives by email and ntfy; Cloudflare Web Analytics counts a visit; with the server stopped, the GitHub Pages
  mirror serves the pre-built pages after the DNS switch.

## Open questions for Shibaji

0. Email for contact-form delivery: Resend or Postmark (both free at this volume)? And which
   inbox should receive messages (kept out of the page and the repo)?

1. raidpy: OK to publish it on GitHub (needed before it can be served)?
