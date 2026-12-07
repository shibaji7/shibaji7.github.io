# Plan: REST API server for Shibaji's research code

Status: **agreed with Shibaji 2026-12-06**; nothing built or bought yet.

Decisions: server in **Ashburn, US**; API open to **anyone, rate-limited**; repository **public**;
services **XRAP, SCUBAS, GeoPulse, raidpy, TRACE** (phased, see below).

## Goal

Run Shibaji's public research packages as web services at `https://api.shibajichakraborty.science`,
so the website (and anyone else) can run the real models on their own inputs: any flare time, place,
frequency, cable or storm, not only the precomputed events.

Not in scope for v1: user accounts, paid tiers, private or embargoed projects, the restricted
data area, anything that publishes to LinkedIn.

## Architecture

```
Browser ──► shibajichakraborty.science          static website (GitHub Pages, free, stays as is)
   │
   └──────► api.shibajichakraborty.science      one VPS (Hetzner Cloud)
              Caddy  (HTTPS certificates, routing, rate limits, gzip)
                ├─ /xrap/v1/...     FastAPI container  (xrap)
                ├─ /scubas/v1/...   FastAPI container  (scubas)
                ├─ /geopulse/v1/... FastAPI container  (geopulse)
                ├─ /raidpy/v1/...   FastAPI + worker  (raidpy; slow runs go through a job queue)
                ├─ /trace/v1/...    see TRACE below
                └─ /status          health of every service
              Redis   (cache: GOES downloads, repeated requests; job queue for long runs)
```

- **One container per package.** Each service pins its own package version and can be updated,
  restarted or scaled on its own; a crash in one does not take down the others.
- **The website stays static.** Explorers call the API for "run your own" features and fall back
  to their precomputed data if the API is slow or down, so no page ever breaks.
- **Interactive docs for free.** FastAPI serves OpenAPI docs at `/xrap/docs`, `/scubas/docs`, etc.

## Hosting

| Item | Choice | Cost (approx., confirm at purchase) |
|---|---|---|
| Server | Hetzner Cloud, Ashburn, VA, Ubuntu 24.04. Start at 2 vCPU / 4 GB for XRAP, SCUBAS, GeoPulse; resize to 4 vCPU / 8 GB when raidpy goes on (IRI + MSIS runs are CPU-heavy) | roughly €5–8 / month, then €12–20 (confirm at purchase) |
| DNS | Cloudflare (already there): `api` A/AAAA → server IP, "DNS only" at first | free |
| HTTPS | Caddy, automatic Let's Encrypt | free |
| Images | GitHub Container Registry (ghcr.io) | free |
| Uptime alerts | Healthchecks.io or UptimeRobot free tier, plus ntfy (already used by SciComm Studio) | free |

Scaling later: resize the server in the Hetzner console (a few minutes of downtime); move heavy
jobs to a job queue (Redis + worker) on the same box; add a second server behind the same name.

## Code layout (new repository, proposed name `shibaji7/research-api`)

```
research-api/
  compose.yml                 caddy + redis + one service per package
  Caddyfile                   routes, rate limits, CORS for shibajichakraborty.science
  common/                     shared FastAPI bits: provenance block, limits, errors, caching
  services/xrap/              app.py, Dockerfile (pip install xrap==<pinned>), tests/
  services/scubas/            app.py, Dockerfile, tests/
  ops/                        server bootstrap script, firewall, backup/cleanup cron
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

**SCUBAS** (public, ready)
- `GET /scubas/v1/profiles` → the built-in Ocean-Earth conductivity profiles.
- `GET /scubas/v1/events` → bundled published events (TAT-8, March 1989 first).
- `POST /scubas/v1/cable` → body: cable sections (end coordinates + profile name, terminations) and
  either a bundled event id or an uploaded 1-min magnetometer CSV (size and length capped) →
  per-section E-field and voltage, end potentials, total cable voltage.

**GeoPulse** (public, PyPI)
- `GET /geopulse/v1/earth-models` → built-in Earth conductivity models.
- `GET /geopulse/v1/cases` and `GET /geopulse/v1/cases/{id}` → the published case studies in
  `examples/case_studies` (Hydro-Québec 1989, Halloween 2003, Gannon 2024, …) with their source
  papers. Exact endpoints follow GeoPulse's own `run`/`params` CLI once its API is reviewed.

**raidpy** (marked public in projects.toml, but **not yet in git or on GitHub**)
- `POST /raidpy/v1/swf` → submit a flare run (location, frequency, time window, formulation);
  returns a job id. `GET /raidpy/v1/jobs/{id}` → status, then column absorption and the altitude
  profiles (the D-region explorer, for any event). Runs take tens of seconds or more, so they go
  through the Redis job queue with a worker container and a per-IP limit on queued jobs.
- **Prerequisite:** put raidpy under git and publish it (it is marked public). A public API repo
  cannot install unpublished code without publishing it inside the container image anyway.

**TRACE / hfpytrace** (MIT, but ray tracing calls PHaRLAP through the **MATLAB Engine**)
- Live ray tracing on the server needs MATLAB installed there and a licence that allows running
  it as a web service; PHaRLAP's own terms also apply. Until that is settled:
  `GET /trace/v1/library` and `GET /trace/v1/rays?...` serve **precomputed** ray-path sets
  (run on Shibaji's machine with his licence), and any pure-Python parts of hfpytrace (e.g. the
  FDTD examples) can run live after review.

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
- **Data licences.** GOES/SWPC (public domain) and INTERMAGNET data carry their acknowledgement in
  `provenance`; uploaded files are processed in memory and not kept.

## Steps

| # | Who | What |
|---|---|---|
| 1 | Claude | Create `research-api` repo locally; XRAP service + tests; `docker compose up` works on this machine |
| 2 | Claude | SCUBAS and GeoPulse services + tests; Caddyfile; `/status`; provenance; limits |
| 2b | Shibaji | raidpy: put it under git and publish it on GitHub (Claude can prepare the repo); TRACE: check whether your MATLAB licence allows server use |
| 2c | Claude | raidpy service with job queue and worker; TRACE precomputed-library service |
| 3 | Shibaji | Hetzner account, add SSH public key, create the server; tell Claude its IP |
| 4 | Shibaji | Cloudflare: `api` A (and AAAA) record → server IP, DNS only |
| 5 | Claude (with OK) | Bootstrap the server over SSH (user, firewall, Docker), first deploy, check HTTPS and docs pages |
| 6 | Shibaji | Add deploy secrets (SSH key, host) to the GitHub repo so pushes to `main` deploy automatically |
| 7 | Claude | Website: "run your own" panels on the flare and cable explorers, with fallback to precomputed data |
| 8 | Claude | Uptime check + ntfy alert; PROGRESS.md and README updated |

## Verification

- Unit tests per service compare API output with direct package calls (same numbers, e.g. the
  TAT-8 −373 V peak and XRAP's 49.0 dB at 20°N 30°E during the 2017 flare).
- Load check: ~20 concurrent map requests stay under the time limit on the chosen server size.
- From a browser: `https://api.shibajichakraborty.science/xrap/docs` loads with a valid certificate;
  the live panel and explorers still work with the API stopped (fallback).

## Open questions for Shibaji

1. raidpy: OK to publish it on GitHub (needed before it can be served)?
2. TRACE: does your MATLAB licence permit running it on a cloud server for public requests?
   If not, v1 serves precomputed ray paths only.
