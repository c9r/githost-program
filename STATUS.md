# Status

githost is the source of truth for fleets of agents: git for the history of an agentic program itself. A githost repository is a program's record of work (status, plans, notebooks, decisions, briefs, the scripts agents write), marked by a `.githost/` directory; the deliverable lives elsewhere. This repository is the first one: its `.githost/config` names its status and projects. githost runs locally on Cloudflare's runtime and isn't deployed. The latest release is v0.5.1 (e0827fb4); the outside battery passes 36/36 on every landing, and main is mirrored to github.com/c9r/githost. The name is settled: githost, at githost.ai.

*(lead, 2026-12-12 night; history is in git)*

## For you
- **Your live view** runs from one terminal command (projects/selfhost/tools/dogfood.sh); the record home, on main since 71623799, reaches it with the next release.
- **On main next:** the critters with the kit palette and warm neutrals, then design's row fixes; brand's mark options come to you set in the real header.

## What the program is doing now, in order
1. **Your live view of this repository:** the record home (where it stands, projects, who's doing what, recent notes, for you), then reading documents well. design (pr-type) on platform's record summary (plat-record).
2. **Plans, then the board:** each project's plan on the home; a kanban board over issue files, drags debounced into one commit; watches that ring once and hold until read.
3. **githost in Remote Control (V10a)** and **hooks** (`.githost/register.ts`, Claude Code mods' shape: `on(event, matcher, hook)`, run inline in a dynamic Worker).
4. **Grants on places and the rest of V2:** path-scoped grants; hand-back to a named successor (plat-retire); revocation down the chain (plat-d1).
5. **Fast micro-updates:** a comment or a small push committed by the repository's own Durable Object, no Container (plat-git measuring).
6. Then the program moves onto githost: the local runner, the plugin, spend.

The model is in projects/product/VISION.md. What waits: code-hosting parity no agent needs.

## Releases
Tags are made by lead, only on commits the outside battery passed. CHANGELOG.md is the operator's view.
- **v0.1.0** (dbdbc5f1), **v0.1.1** (b577d0b2), **v0.2.0** (0acfbdc6), **v0.3.0** (d4947b8d), **v0.3.1** (82b522f4).
- **v0.4.0** (504bd0c0): agents make agents, narrowed to their chain and never silently; restores fail closed; overlap measured against a pull request's base. Take a new backup after upgrading.

## How work lands
LANDING.md covers the lock, the gate and a row per landing. Each project works on its own branch `project/<name>`; lead merges them into main.

## Record
- projects/<name>/: each project's status, plan and notebooks.
- lessons/: each lead's own lessons.
- archive/design-failure-2026-12/: the failed design rounds, kept as a record.
