# Makefile — chakraborty.website (Astro)
# ─────────────────────────────────────────────────────────────
#  make serve   [PORT=4321]  live dev server (astro dev), background
#  make preview [PORT=4321]  build the real site and serve dist/, background
#  make build                build dist/ (Astro + Pagefind search index)
#  make check                build, then check internal links and anchors
#  make stop                 stop the background server
#  make sync    [MSG="..."]  stage → commit → push to GitHub Pages
#  make help                 show this message
# ─────────────────────────────────────────────────────────────

.DEFAULT_GOAL := help
.ONESHELL:
SHELL         := /bin/bash
.SHELLFLAGS   := -c

SITE_DIR := $(shell pwd)
PORT     ?= 4321
PIDFILE  := $(SITE_DIR)/.server.pid
MSG      ?=

.PHONY: merge-papers install build check check-external serve preview stop sync help

TICK := ✔
CROSS := ✘

# ── help ──────────────────────────────────────────────────────
help:
	@echo ""
	echo "  chakraborty.website — available targets"
	echo ""
	echo "  make install             install Node dependencies (npm ci)"
	echo "  make serve [PORT=4321]   live dev server (astro dev), background"
	echo "  make preview [PORT=4321] build the real site and serve dist/, background"
	echo "  make build               build the server version (dist/client + dist/server)"
	echo "  make build-static        build the static GitHub Pages mirror (dist/)"
	echo "  make check               build, then check internal links and anchors"
	echo "  make check-external      also check external links (slow)"
	echo "  make merge-papers        move papers added in the web admin into papers.bib"
	echo "  make stop  [PORT=4321]   stop the background server"
	echo "  make sync  [MSG=\"...\"]   stage, commit, push to GitHub Pages"
	echo ""

# ── install / build / check ───────────────────────────────────
install:
	@npm ci

node_modules:
	@npm ci

build: node_modules
	@npm run build

check: build
	@node tools/linkcheck.mjs

build-static: node_modules
	@npm run build:static

check-external: build
	@node tools/linkcheck.mjs --external

merge-papers:
	@node tools/merge_papers.mjs

# ── serve / preview / stop ────────────────────────────────────
define start_bg
	@if [ -f "$(PIDFILE)" ] && kill -0 $$(cat "$(PIDFILE)") 2>/dev/null; then kill $$(cat "$(PIDFILE)"); sleep 0.5; fi
	fuser -k $(PORT)/tcp 2>/dev/null || true
	cd "$(SITE_DIR)"
	nohup $(1) --port $(PORT) > .server.log 2>&1 &
	echo $$! > "$(PIDFILE)"
	echo ""
	echo "  $(TICK) http://localhost:$(PORT)   (log: .server.log, stop: make stop)"
	echo ""
endef

serve: node_modules
	$(call start_bg,npx astro dev)

preview: build
	$(call start_bg,npx astro preview)

stop:
	@if [ -f "$(PIDFILE)" ] && kill -0 $$(cat "$(PIDFILE)") 2>/dev/null; then
	  kill $$(cat "$(PIDFILE)"); echo "  $(TICK) Server stopped."
	else
	  echo "  $(CROSS) No running server found."
	fi
	fuser -k $(PORT)/tcp 2>/dev/null || true

# ── sync ──────────────────────────────────────────────────────
sync:
	@set -e
	cd "$(SITE_DIR)"
	if git diff --quiet && git diff --cached --quiet && [ -z "$$(git ls-files --others --exclude-standard)" ]; then
	  echo "  $(TICK) Nothing to sync — working tree is clean."
	  exit 0
	fi
	echo "  $(TICK) Staging all changes..."
	git add -A
	if [ -n "$(MSG)" ]; then
	  COMMIT_MSG="$(MSG)"
	else
	  CHANGED=$$(git diff --cached --name-only | head -6 | tr '\n' ',' | sed 's/,$$//')
	  COUNT=$$(git diff --cached --name-only | wc -l | tr -d ' ')
	  COMMIT_MSG="Update website: $$COUNT file(s) changed — $$CHANGED"
	fi
	git commit -m "$$COMMIT_MSG"
	echo "  $(TICK) Committed: $$COMMIT_MSG"
	echo ""
	echo "  $(TICK) Pushing to GitHub Pages (master)..."
	git push origin main:master
	echo ""
	echo "  $(TICK) Done! Site live at https://shibaji7.github.io in ~60 seconds."
	echo "  $(TICK) $$(git log --oneline -1)"
