# Website overhaul: progress tracker

Read this first when picking the work back up. It records what is done, what is next,
and the backlog of explorers, software pages and posts to add later.

Last updated: 2027-01-01.

## Where things stand

| | |
|---|---|
| Branch | `overhaul-astro`, fast-forwarded into `main` and pushed to `master` on 2026-12-06 (`ee72fa3`) |
| Live site | **served by the Helsinki server since 2026-12-09** (step 9); GitHub Pages keeps a static copy as failover. The new Astro site is live (since 2026-12-06). The domain has served the site since **shibajichakraborty.science** (since 2026-12-06, commit `f9e58a1`); shibaji7.github.io redirects there |
| Backup | the old site as it was before the domain change: branch `legacy-site` (`7da608a`, pushed) |
| New domain | `shibajichakraborty.science` (Cloudflare Registrar), set as `cname` in `deploy.yml` |
| Preview | `make preview`, then http://localhost:4321 (`make stop` to stop) |
| Checks | `make check` (server build plus internal link and anchor check); `make build-static` (GitHub Pages mirror); `make check-external` |

**Publisher:** Claude-LinkedIn PR https://github.com/shibaji7/scicomm-studio/pull/3 is merged (`858bb17`); the publisher writes Astro output for the new domain.

## Year-end schedule (agreed 2026-12-08): live website + APIs by 31 Dec, one step at a time

| Target date | Step | Who |
|---|---|---|
| 8–10 Dec | 3: `research-api` repo, XRAP service, Caddy + Redis, runs locally with the website | Claude |
| 10–13 Dec | Redesign: company-style look, **research first** on the home page, brand = "Shibaji Chakraborty" (mock shown 2026-12-08) | Claude |
| 13–16 Dec | 4: SCUBAS + GeoPulse services, `/now` and parameterised explorer pages (**done 8 Dec**) | Claude |
| 16–18 Dec | 5: `/contact` (test mode) + analytics (**done 8 Dec**; Umami replaced by Cloudflare Web Analytics) | Claude |
| by 18 Dec | 6–7: rent Hetzner CPX12 2 GB or CPX22 4 GB (Ashburn); Resend, Turnstile, Cloudflare Web Analytics token, GitHub OAuth app | Shibaji |
| 19–21 Dec | 8: server bootstrap; `api.` live | Claude, with OK |
| 22–23 Dec | 9–10: switch apex and `www` to the server (**9 done 9 Dec**); deploy secrets | Shibaji + Claude |
| 24–31 Dec | buffer; 12: uptime alerts, failover runbook tested | Claude |
| January | 11: raidpy and server resize. Ray tracing is served by skymamba since December, not TRACE (see "skymamba" below) | both |

### skymamba and "What's new" (2026-12-26)

- Source for everything: the **public** release, skymamba 0.1.0 (PyPI, github.com/shibaji7/skymamba, docs https://skymamba.readthedocs.io/en/stable/).
  The daily-work repository is private and holds parts that wait for a paper: never read figures, code or claims from it for the site.
- **API** (`research-api/services/skymamba`): `vertical` (1-D, O/X ionogram) and `rays2d` (2-D fan), IRI or a Chapman layer. Not served: 3-D, full wave.
- **Pages:** `/software/skymamba.html` (own page: 2-D and 3-D figures, limits of rays, need for full-wave solutions) and
  `/explore/ray-paths.html` (calls the API from the browser; opens with stored answers in `public/data/ray-paths/start.json`).
  Figures and start data: `tools/explorers/ray_paths.py`. The 3-D scenes in `public/assets/scenes/` load on a click.
- **What's new** on the home page, under the hero: the three newest items, posts by themselves plus short updates from
  `src/content/updates/*.json` (title, date, kind, text, link, image; also in the web admin). Set `hide` to take one out.
- To do when a paper on the held-back solvers is out: extend the skymamba page.

### About and research pages (2026-12-27)

- About: current projects, tools and API links. Theme pages: 2025-2026 papers, "Try it" links (`explorers` list in each theme file), three wrong captions fixed or removed.
- Colours (2027-01-01): each visit (browser tab session) gets a random theme, never the last visit's, and keeps it from page to page; a theme picked in the menu wins; "Surprise me" returns to random (`src/layouts/Base.astro`).
- Dissertation: official title and abstract in `papers.bib`, card on Publications, links on About and the flares page.
- Paper pages (2027-01-01): Google Scholar `citation_*` tags (`src/pages/papers/[slug].astro`); all 40 entries have an abstract, checked against Crossref. `slug = {…}` in a bib entry keeps an old page address.
- 2017 eclipse explorer (2027-01-01): `/explore/eclipse-2017.html`, data from `tools/explorers/eclipse_2017.py` (Lusk and Boulder from the published paper's repository; Alpena, Austin, Millstone Hill from GIRO, CC BY-NC-SA 4.0, credit required).
- Talks (`/talks.html`) come from `talks` in `src/data/cv.ts`; add `slides` or `video` links there. About has a "Work with me" section.
- CV DOCX/PDF: corrected three references, added open-source software. "Internet Apocalypse" now shows the TAT-8 route (`tools/tat8_map.py`) instead of the garbled map.
- TRACE is off the site; `/software/trace.html` redirects to skymamba.
- **SCUBAS doubling notice** (fields from a magnetometer record are 2x too large up to 0.2.0) is on the GIC theme page, the SCUBAS software page (`note`), the cable explorer and the Services card.
  Remove all four after a corrected SCUBAS release, once the API's `SCUBAS_COMMIT` and `public/data/cable-voltage` are updated.

### Server and domain (2027-01-01)

- **Weekly restart:** the server restarts every Sunday at 00:00 US Eastern time (`weekly-restart.timer`, in
  `research-api/ops/bootstrap.sh`; `377b75f`). Security updates install daily; those that need a restart wait for it.
  A restart on 2027-01-01 was tested: site back within 40 s, all containers healthy.
- **Email spoofing:** the domain sends no email. TXT records `@` `v=spf1 -all`, `_dmarc` `v=DMARC1; p=reject`,
  `*._domainkey` `v=DKIM1; p=` are live. Change them before ever sending mail from this domain.
- **IPv6 fragments:** Hetzner blocks them for now (CVE-2026-157642); the site is not affected. The Ubuntu kernel fix
  installs by itself and takes effect at the next Sunday restart.

### Step 3 status (2026-12-08)

- [x] New public repo https://github.com/shibaji7/research-api (local copy `~/Research/Individual_Studies/research-api`).
- [x] Shared helpers: provenance block, Redis cache (memory fallback), 60/min per-IP limit, JSON errors.
- [x] XRAP service (XRAP pinned to commit `3294843`): `absorption`, `timeseries`, `map`, `now`, `flares`, docs at `/xrap/docs`. 9 unit tests pass (each number checked against XRAP's own functions); live test against SWPC passes; real 2017-09-06 run gives 54.0 dB at 10 MHz, 20N 30E.
- [x] `Caddyfile` + `compose.yml` (Caddy, website, XRAP, Redis); `.env.example` for the server.
- [x] CI: unit + live tests, then the whole stack started and checked through Caddy.
- [x] Pushed 2026-12-08; CI green: Caddy serves the website (server mode) and the API; Redis in use; `/xrap/v1/now` live from SWPC; 2017 archive run 54.0 dB; bad input refused (422); `www` redirects (301). Fixes on the way: the image needed SunPy's `net`, `timeseries` and `visualization` extras for archive data.
- **Step 3 done.** Next: the redesign (company look, research first), then step 4.

### Redesign status (2026-12-08)

- [x] Navigation: Research · Services · Publications · Software · Writing · About, plus a Contact button; brand "Shibaji Chakraborty / Space weather research".
- [x] Home, research first: hero, metrics strip, six research themes, Services band (APIs launching December 2026, explorers live, collaboration), how the work is done, latest papers and writing, contact call to action.
- [x] New pages: `/services.html` (API cards with endpoints, real example response, explorers, principles), `/about.html` (bio, CV, teaching), `/contact.html` (topics, email until the form in step 5).
- [x] Multi-column footer. Explore, Teaching and CV keep their URLs (reached from Services, About and the footer).
- [x] Both builds pass, 0 broken links (83 pages); checked in light, dark and at phone width.
- [x] Pushed 8 Dec 2026 (45e9f98); deploy and site check green, live.
- Note for Shibaji: XRAP's GOES-16 data on the flare-class scale reads X10.2 at 12:02 UT on 2017-09-06; NOAA's official class is X9.3.

### Step 4 status (2026-12-08)

- [x] **SCUBAS service** (`research-api/services/scubas`, SCUBAS pinned to `dd4ee93`, the commit the cable explorer used):
  `profiles`, `events`, `events/tat8-1989` (run exactly as SCUBAS's `examples/network_1989.py`), `POST cable` (your own
  sections under the 1989 storm). 10 tests; every value compared with SCUBAS run directly. Magnetometer upload: not yet.
  Per-minute peak of the TAT-8 cable voltage: −392.7 V at 01:37 UT on 14 March 1989 (the explorer's 2-minute samples
  peak at −373 V, 01:36).
- [x] **GeoPulse service** (`services/geopulse`, GeoPulse pinned to `d0d5546`, 0.3.0a3): `earth-models`,
  `earth-models/{id}/impedance`, `benchmarks/horton2012?e_north=&e_east=` (EPRI21 grid, next to Horton et al. 2012
  Table VII; every substation within 1 %). 8 tests. GeoPulse's case studies are **not** served: most run on synthetic
  stand-ins for magnetometer data. GeoPulse's `quebec_7layer` values are flagged in its own code as still to be
  verified; the API repeats that note.
- [x] Caddy routes `/scubas/*`, `/geopulse/*`; compose adds both containers (512 MB each) and gives the website
  `API_XRAP/API_SCUBAS/API_GEOPULSE`; CI runs the three test suites and checks both services and both new pages
  through Caddy.
- [x] Website: **`/now.html`** (server-rendered: GOES class and flux, XRAP map, last 7 days of flares, frequency and
  model choice; 60 s cache) and **`/explore/flare-map.html?time=&freq=&model=`** (any time: XRAP map plus GOES flux
  and subsolar absorption ±3 h). Both draw an SVG map on the server (no JavaScript). In the static mirror `/now`
  falls back to the browser live panel and the flare map says it needs the server. Bad input 400, API failure 502.
- [x] Services page: SCUBAS and GeoPulse cards now "Launching December 2026" with their real endpoints; GeoPulse cites
  Horton et al. (2012), doi:10.1109/TPWRD.2012.2206407 (checked on Crossref).
- [x] Link checker counts on-request pages (`prerender = false`) as present. Server and static builds: 0 problems.
- [x] `research-api` pushed 2026-12-08 (`99fb44d`, CI fix `0bc43a6`); CI green: all three test suites, and in the
  Docker stack through Caddy: SCUBAS (Redis in use; TAT-8 peak −392.74 V at 01:37 UT) and GeoPulse (Horton worst
  difference 0.774 %). The website's `/now` and flare-map checks are skipped until the website is pushed (CI builds
  the website from `master`).
- [x] Website pushed 2026-12-08 (`9733fe3`); deploy and site check green. On GitHub Pages `/now` shows the browser
  live panel and the flare map says it needs the server. research-api CI rerun (manual) green with `/now` and the
  2017 flare map (X10.2) checked through Caddy, rendered from the XRAP container.
- **Step 4 done.** Next: step 5 (`/contact` form in test mode, Umami).
- Note for Shibaji: XRAP's archive also reads X6.2 and X6.0 for the 3 Oct 2024 and 14 May 2024 flares, which NOAA
  lists as X9.0 and X8.7 (same scaling question as X10.2 vs X9.3 in 2017). The flare map's example links therefore
  name dates, not classes.

### Step 5 status (2026-12-08)

- [x] **Contact form** on the server: `/contact.html` (rendered per request) posts to `/api/contact`
  (`src/lib/contact.ts`). Name, email, affiliation, topic, message; hidden spam field; 5 messages per hour per
  address; Cloudflare Turnstile when its keys are set; delivery by Resend or Postmark with reply-to the sender;
  optional ntfy push with the topic only. **Test mode by default**: checks the message, sends nothing, keeps
  nothing; the log line has only the topic and the length. Live mode refuses to run half-configured (503).
  Works without JavaScript (post and redirect) and with it (inline answer). Topic cards link to the form with the
  topic chosen. The static mirror keeps the email card.
- [x] 11 unit tests (`npm test`, Node's built-in runner; also in the website's Check workflow): validation, spam
  field, rate limit, bot check, Resend and Postmark payloads, push without personal data, provider failure.
- [x] `astro.config.mjs`: `security.allowedDomains` lists the site's domain and localhost, so Astro trusts the
  Host/X-Forwarded headers from Caddy (without it, every real form post would fail the same-origin check).
- [x] **Analytics**: `/stats.js` loads Umami only when the server sets `UMAMI_URL` and `UMAMI_WEBSITE_ID`
  (pre-built pages carry no analytics id; the static mirror has no analytics). research-api compose adds Umami
  3.5.0 + Postgres 16 at `stats.`; first login is `admin` / `umami` and must be changed at once (step 8).
- [x] research-api CI checks `stats.` and, once the website is pushed, the form through Caddy (accepts a test
  message, refuses bad input and other origins, no message text in the log).
- [x] Link checker: on-request routes with their own extension (e.g. `/stats.js`) count as present. Both builds 0
  problems; form checked in light, dark and at phone width.
- [x] Pushed 2026-12-08 (website `66b2486`, research-api `edae402`). Website deploy and Check (with `npm test` and the
  Docker image) green; GitHub Pages contact page keeps the email card. research-api CI green on the first run: Umami
  heartbeat through `stats.`, test message accepted (`mode: test`), bad input 422, other origin 403, no message
  text in the log, `/stats.js` off.
- **Step 5 done.**
- Server memory limits now add up to about 3.5 GB on the 4 GB server (limits, not use). Watch after step 8.

### Step 8 preparation (2026-12-08)

- [x] `research-api/ops/` (commit `038aece`, not pushed): `bootstrap.sh` (as root, once: updates, 2 GB swap, user
  `deploy`, SSH keys only and no root login, firewall 22/80/443, Docker, code in `/srv`, nightly analytics
  backup), `deploy.sh` (refuses empty or development secrets, builds, waits for healthy, checks), `check.sh local |
  public [site]`, `backup-umami.sh`, and `ops/README.md`: the runbook for step 8 (DNS for `api.` and `stats.`,
  bootstrap, `.env`, deploy, Umami password), step 9 (cut-over) and failover (GitHub Pages records).
- [x] `.env.example` is now phase 1 (only `api.` and `stats.`); the website lines are uncommented at the cut-over.
- [x] shellcheck clean; `deploy.sh` checks tested locally (found and fixed a silent exit when a setting is commented out).
- [x] CI job `ops` runs `bootstrap.sh` on a fresh GitHub Ubuntu 24.04 VM, then `deploy.sh` as `deploy`, then the
  backup: green (research-api run 48094120841). The runs found and fixed four real problems: the key copy, sudoers
  validation, cloning from a folder `deploy` cannot read (would also have failed from `/root` on the server), and an
  `sshd -t` failure that was silently skipped (now fails and removes the hardening file).
- Not yet wired: the web admin (Keystatic) in GitHub mode on the server; needs the GitHub OAuth app (step 7).

### Step 8 status (2026-12-08): server live, `api.` public
- Server: Hetzner `ubuntu-2gb-hel1-1`, **Helsinki**, x86, 1 vCPU / 2 GB / 40 GB, 5.222.38.249 and
  2a01:4f9:c018:513f::1. SSH: `ssh research-hub` (user `deploy`, key `~/.ssh/hetzner_key`); root and passwords off.
- DNS: `api` A + AAAA, DNS only. Apex and `www` still on GitHub Pages (step 9 not done).
- `bootstrap.sh` ran clean. First `deploy.sh` found two problems, fixed in research-api: XRAP's CPU limit 1.5 >
  1 vCPU (`28108c5`), and the `admin@localhost` ACME placeholder that Let's Encrypt rejects (`96d3dbb`, no contact
  email now). Let's Encrypt certificate for `api.` until 8 Mar 2027 (Caddy renews).
- Checks: `check.sh local` 0 failed; from outside over IPv4, all API endpoints 200, XRAP `/now` live, SCUBAS
  TAT-8 peak -392.74 V at 01:37Z. IPv6 from outside not tested (the ERAU workstation has no IPv6).
- Memory measured: containers ~770 MB (xrap 268, scubas 220, geopulse 167, website 86, caddy 23, redis 4);
  machine 1.09 GB used, 820 MB available, swap 90 MB. Disk 14 GB used (images and build cache).
- Server `.env`: `API_ADDR`, `CF_BEACON_TOKEN`, `CONTACT_TO` (Shibaji's ERAU inbox), contact form in test mode.
- Preview the server's website: `ssh -L 8080:localhost:80 research-hub`, then http://localhost:8080.

### Step 9 status (2026-12-09): the website is served by the server
- Before the switch: password-protected preview at `preview.` (Caddy basic auth, noindex) and automatic deploys
  (cron every 5 min, `ops/autodeploy.sh`, `journalctl -t autodeploy`). All 95 sitemap and old URLs compared between
  GitHub Pages and the server: only `/blog`, `/explore`, `/projects`, `/research` differed (404 on the server); fixed
  with a Caddy rewrite (research-api `12045e2`).
- Flare map: the map and the GOES curve downloaded the same NOAA day file at once and one read it half-written (502).
  Now one download per UTC day, locked and retried, cached a week; deploy opens the four example links
  (`5c70aeb`). Examples ~1 s; a date nobody has opened ~10-17 s once (NOAA download), then ~2 s.
- Switch: `.env` `SITE_ADDR`, `WWW_ADDR`, `SITE_URL` set (old copy `.env.before-cutover` on the server); DNS apex and
  `www` A 5.222.38.249 + AAAA 2a01:4f9:c018:513f::1, DNS only. Let's Encrypt for apex and `www` until 9 Mar 2027.
  `ops/check.sh public site`: 0 failed.
- Found on the day: NOAA's CDN served a cut-off gzip copy of `xrays-1-day.json` (`/now` 502); XRAP now refetches a
  feed uncompressed when it does not parse (`4949262`).
- Live page: one colour scale for every frequency (X1 flare, Sun overhead, at 10 MHz), so the frequency buttons
  change the map (`1bfed4c`).
- **Decided 2026-12-09: no contact form.** The Contact page is email only (encoded `data-em` button) plus GitHub,
  ORCID and LinkedIn (`c18e703`). `/api/contact`, its library and tests are removed; research-api drops the
  contact settings and checks that the address is not in the page (`be792bb`). The `CONTACT_*` lines left in the
  server `.env` are unused. Resend/Postmark and Turnstile accounts are no longer needed.
- **Decided 2026-12-09: default look is Paper, light mode** (`2c6686f`). A visitor's own choice in the picker still
  wins; picking Ionosphere is remembered as `ionosphere`.
- Deployed by the automatic deploy at 20:00 UTC, about 3 minutes after the push.
- `preview.` removed 2026-12-09: Caddy site block and settings (research-api `fefc996`), `PREVIEW_*` lines in the
  server `.env` (old copy `.env.before-preview-removal`), DNS record deleted by Shibaji.
- Writing tags coloured by research theme (same colours as the theme cards; `src/lib/tags.ts`, `f45d01c`);
  "Flare" merged into "solar flares", the studio's spelling (`cc2a525`).

### 2026-12-10: CV in the site design
- `/cv.html`, `/cv-2page.html`, `/cv-1page.html` are Astro pages built from one data file, `src/data/cv.ts`
  (`cb6bd85`). Journal articles and counts come from `papers.bib` (J1–J38); the full CV now lists all of them.
  Timeline layout, section nav, theme colours, dark mode, phone layout. Print: light colours, no site header;
  the 2-page CV prints on 2 Letter pages, the 1-page on one.
- Removed on Shibaji's request: his phone number (`d1ba3cd`) and the References section (`cf1b491`), on the web
  pages and in the DOCX.
- Downloads: the DOCX header now gives shibajichakraborty.science; `Chakraborty.pdf` is regenerated from the
  DOCX with LibreOffice (7 pages; Gelasio stands in for Georgia, same letter widths) (`b64df81`).
- Open: the DOCX lists 39 journal publications (it includes the 2021 IEEE WiSEE conference paper), the site 38.
  The CV names the Google GARA grant, while the Da04 page leaves the partner unnamed.

### 2026-12-10: step 12, uptime alerts
- `research-api/.github/workflows/uptime.yml` runs `ops/check.sh public site` from GitHub every 10 minutes:
  website, APIs, `www` redirect, certificates (fail under 14 days left) and the GitHub Pages failover copy.
  Retried once after 90 s; ntfy push (secret `NTFY_TOPIC`, the SciComm Studio topic) only when the state changes.
  research-api `135ef15`; test push received by Shibaji.
- Failover tested without touching DNS: GitHub Pages answers for the domain with a valid certificate; checked on
  every run. Steps in `research-api/ops/README.md` ("Failover").
- Limits: GitHub may run the check a few minutes late, and pauses schedules after 60 days without a commit.
- IPv6 tested from outside (Mythic Beasts IPv6 health check, from an IPv6-only network, 2026-12-10): AAAA records
  found through Cloudflare's IPv6 nameservers; `www.` and `api.` accept HTTP (308 to HTTPS) and HTTPS on
  2a01:4f9:c018:513f::1 (`www.` 301 to the apex, `api.` 200).

## Resume here

Everything up to 2027-01-01 is live and pushed: the site and four APIs (XRAP, SCUBAS, GeoPulse, skymamba) on the Helsinki
server, which deploys a push to either repository by itself. Seven explorers, 40 paper pages, talks, CV, "What's new".

**On hold:** SCUBAS 0.3.0 (https://github.com/shibaji7/SCUBAS/pull/36). After its release, update the API and the cable
explorer, then remove the four doubling notices (see "About and research pages").

**Optional:** talk slides or recordings (`slides`, `video` in `src/data/cv.ts`); raidpy as an API (needs a larger server);
a GitHub OAuth app, to sign in to the web admin on the live site (it works locally: `npm run dev`, then `/keystatic`).

**Decided 2026-12-08 (contact part replaced 2026-12-09 by email only, no form):** contact mail goes to Shibaji's ERAU inbox (`CONTACT_TO` in the server `.env`, never in
the repo); the server Contact page shows only the form. Every email address on the site (Shibaji's and the six
referees') is stored encoded in `data-em` and decoded in the browser by `/assets/js/em.js`, so it is not in the HTML
that harvesters read. Station coordinates checked against USGS, NRCan and BGS: they agree to about 0.01°.
raidpy 2.0 published 2026-12-08 on `shibaji7/raidpy` `main` (old code kept as tag `v1`); CI green on Python
3.10-3.12. Open for Shibaji: `GPISolver` integrates at every altitude although its docstring says it holds the
IRI background outside 60-90 km (two tests marked xfail until decided).

**Changed 2026-12-08: analytics is Cloudflare Web Analytics, not Umami** (to fit a 2 GB server). research-api has no
Umami, Postgres, `stats.` name or backup job any more; the stack keeps no data except `.env`. The website's
`/stats.js` loads Cloudflare's beacon when `CF_BEACON_TOKEN` is set: on the server from `.env` (per request), on
GitHub Pages from the repository variable `CF_BEACON_TOKEN` at build time. Empty = off.
Token created 2026-12-08 (Cloudflare > Web Analytics, "Enable with JS Snippet installation") and set as the
repository variable; copy the same value into the server `.env` at step 8.

**Answer still needed:** how to present XRAP's flare-class scale against NOAA's official classes.


## Done

| Commit | What |
|---|---|
| `2059a16` | Astro rebuild: design system (light/dark, phone/tablet/desktop), nav and ⌘K search (Pagefind), Home, Research plus 6 theme pages, Publications explorer plus per-paper pages from `assets/pdf/papers.bib`, Software pages, Writing (4 essays ported), Teaching, CV, redirects for old `projects/R01…Da04.html` (Da04 generalised, no partner named), link checker, CI |
| `bf45bd2` | **Explorer: Solar flare → HF absorption.** XRAP and DRAP2, 2017-09-06 X9.3 flare, 5–30 MHz maps. Data: `tools/explorers/flare_absorption.py` → `public/data/flare-absorption/`. Custom domain set |
| `350571a` | **Explorer: Submarine cable voltage** (SCUBAS, TAT-8, March 1989). Live 2026-12-06 |
| `6bd2042` | Smooth playback in all explorers (frame blending, gliding sliders); flare map interpolated between 4° grid points; subsolar marker from NOAA solar-position formulas. Live 2026-12-06 |
| `1e69cee` | **Explorer: D-region profiles.** raidpy SWF pipeline, 2015-03-11 X2.2 flare over Ottawa, 30 MHz, four formulations. Data: `tools/explorers/d_region.py` → `public/data/d-region/profiles.json` |

## Next

1. **Explorer: Submarine cable voltage (SCUBAS): done** (2026-12-06, committed on `main`).
   TAT-8 trans-Atlantic cable, 13–14 March 1989 storm, SCUBAS 0.2.0 (`dd4ee93`) run through its own
   `examples/network_1989.py`. Data: `tools/explorers/cable_voltage.py` → `public/data/cable-voltage/tat8_1989.json`.
   Largest end-to-end voltage in the window: −373 V at 01:36 UT on 14 March (sign as in SCUBAS's figure).
   Not allowed in this explorer: the Oct 2024 storm study (unpublished) and the Google / Meta / AJC
   cable studies (embargo).
2. **Publisher update: done and merged** (scicomm-studio PR #3, `858bb17`).
3. **Go live** (see below).

## Dynamic website + REST API server (planned)

See [PLATFORM-PLAN.md](PLATFORM-PLAN.md): one Hetzner VPS (Ashburn) for the dynamic website (admin, live pages, contact form, analytics) and the APIs; one FastAPI container per
package (XRAP and SCUBAS first), Caddy for HTTPS. Agreed 2026-12-06. **Step 1 done** (website builds as a Node server in hybrid mode plus the static mirror; `Dockerfile`; CI builds the image). **Step 2 done**: software, themes and explorers are JSON files in `src/content/`; web admin (Keystatic) at `/keystatic` in `npm run dev` (local mode; GitHub mode with `PUBLIC_KEYSTATIC_GITHUB=1` once on the server); papers can be added as BibTeX in the admin (`src/content/papers-inbox/`), `make merge-papers` folds them into `papers.bib`. Colour themes added 2026-12-06: Ionosphere, Aurora, Solar, Plasma, Paper (default since 2026-12-09; Ionosphere before), each in light and dark (`src/styles/palettes.css`, picker in the nav, remembered per visitor). Server size decided 2026-12-06: start at 2 vCPU / 4 GB, resize to 4 vCPU / 8 GB when raidpy is added. Next: step 3 (`research-api` repo with the XRAP service).

## Go-live steps (in order)

1. Done (merged in scicomm-studio PR #3). `site.py` writes `src/content/writing/<slug>.md` (frontmatter: `title, dek, date, tags,
   series, builds_on, related, image, image_alt, generator: scicomm-studio, linkedin_url`)
   and copies figures to `public/assets/img/blog/<slug>/`. Detect the Astro site by
   `astro.config.mjs`; keep the old renderer as the fallback. Base URL from env
   `SCISTUDIO_SITE_URL` = `https://shibajichakraborty.science`.
   Tests: `conda activate scistudio && PYTHONPATH=py python -m pytest -q tests`.
2. `main` is already merged into `overhaul-astro` (`a51d841`), so this is a fast-forward. Shibaji approves, then `overhaul-astro` goes into `main`, then `make sync` (pushes `main:master`).
3. Done 2026-12-06 (records added; switch them to "DNS only" if still Proxied). Cloudflare DNS, all "DNS only": A `@` → 185.199.108.153, .109, .110, .111; AAAA `@` →
   2606:50c0:8000::153 … 8003::153; CNAME `www` → `shibaji7.github.io`.
4. Custom domain is set (via `cname:` in `deploy.yml`). Once GitHub has issued its certificate, tick **Enforce HTTPS** in repo Settings → Pages.

## Open questions for Shibaji

- FOX Weather screenshot in the `internet-apocalypse` essay: copyright; replace or keep with permission.
- raidpy 2.0 is public since 2026-12-08 (https://github.com/shibaji7/raidpy); the site no longer calls it "not yet public".
- raidpy README cites doi `10.1029/2021RS007256`; `papers.bib` has `10.1029/2021RS007285`. The bib is used.
- XRAP and DRAP2 differ by about 10× at 10 MHz for the 2017 flare; the page shows both, unexplained.

## Backlog: future explorers

Each must run Shibaji's own public code on real, published data, ship a "Data and code" box,
and keep its export script in `tools/explorers/`. Ideas, not yet checked in detail:

| Idea | Code | Where to start | Notes |
|---|---|---|---|
| Ionogram viewer: step through ionograms, scaled foF2/hmF2, electron density profile | pynasonde (public; SoftwareX 2026) | `~/Research/CodeBase/pynasonde/examples/digisonde/` (`sao.py`, `edp.py`, `rsf.py`) and `examples/vipir/` | Pick an event from a published paper; check the station data licence |
| GIC case studies: pick a historic storm, see geoelectric field and transformer GIC | GeoPulse (public) | `~/Research/CodeBase/GeoPulse/examples/case_studies/` (Hydro-Québec 1989, Halloween 2003, Gannon 2024, …) | Cite the source study of each case |
| Coronal-hole boundaries: choose a date, see CHIPS boundaries on the EUV disk | pyCHIPS (public) | `~/Research/CodeBase/pyCHIPS` | SDO/AIA images are public domain |
| TIDs in SuperDARN: wave fronts over time | LWS_AGW_TID (public) | `~/Research/Individual_Studies/LWS_AGW_TID_Analysis` | Use only published intervals |
| Cable power-feed stress: storm-driven voltage against the power-feed equipment's margin | BOLTS | `~/Research/CodeBase/BOLTS` | **Blocked:** `clearance = "unpublished"`. Needs Shibaji's approval or publication first; could build on the SCUBAS explorer |
| ADS-B link outages: ionospheric irregularities against aircraft position-message (squitter) loss | SQUITTER (alpha) | `~/Research/CodeBase/SQUITTER` | **Blocked:** `clearance = "unpublished"`. Needs Shibaji's approval or publication first |

## How to add things later

- **A paper:** add it to `assets/pdf/papers.bib` (keep the file there; Claude-LinkedIn reads it).
  Pages, counts and the CV publication lists update on build. To attach it to a theme, add its DOI or
  extend the regex in `src/data/themes.ts`.
- **CV changes:** edit `src/data/cv.ts` (all three CV pages). The PDF/DOCX downloads in `assets/pdf/` are
  separate files: edit the DOCX, then `soffice --headless --convert-to pdf` to remake the PDF.
- **A software project:** add an entry to `src/data/software.ts` (repo, docs, install line,
  related DOIs). It gets `/software/<id>.html` and a card on `/projects.html`.
  Check `clearance` in `projects.toml` first; only `public` projects go on the site.
- **A research theme:** add it to `src/data/themes.ts`; `/research/<id>.html` is generated.
- **An explorer:** add it to `src/data/explorers.ts` as `planned` (shows a placeholder page),
  then write `tools/explorers/<id>.py`, a component in `src/components/`, and
  `src/pages/explore/<id>.astro`, and flip it to `live`.
- **A blog post / essay:** add `src/content/writing/<slug>.md` with the frontmatter above;
  images go in `public/assets/img/blog/<slug>/`. After go-live the SciComm Studio publisher
  does this automatically when a draft PR is merged.
