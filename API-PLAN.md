# Plan: REST API server for Shibaji's research code

Status: **draft for review** (2026-12-06). Nothing is built or bought yet.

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
                ├─ /geopulse/v1/... FastAPI container  (later)
                └─ /status          health of every service
              Redis   (cache: GOES downloads, repeated requests)
```

- **One container per package.** Each service pins its own package version and can be updated,
  restarted or scaled on its own; a crash in one does not take down the others.
- **The website stays static.** Explorers call the API for "run your own" features and fall back
  to their precomputed data if the API is slow or down, so no page ever breaks.
- **Interactive docs for free.** FastAPI serves OpenAPI docs at `/xrap/docs`, `/scubas/docs`, etc.

## Hosting

| Item | Choice | Cost (approx., confirm at purchase) |
|---|---|---|
| Server | Hetzner Cloud, 2 vCPU / 4 GB, Ubuntu 24.04. Location: Ashburn, VA (closest to US users) or Falkenstein/Nuremberg (cheapest) | about €4–8 / month |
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

**Later (each needs its own check):** GeoPulse case studies; pynasonde ionogram processing
(upload a file, get scaled parameters); raidpy when it is public; TRACE ray paths only as
precomputed results (PHaRLAP itself is not redistributable).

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
| 2 | Claude | SCUBAS service + tests; Caddyfile; `/status`; provenance; limits |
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

## Decisions for Shibaji

1. Server location: Ashburn (US) or Germany (cheaper).
2. Repository name and whether it is public (recommended: public, like the packages).
3. Open the API to other sites and scripts, or to the website only.
4. Which services first (recommended: XRAP, then SCUBAS).
