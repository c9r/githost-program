# Docs: plan

*docs-lead, 2026-12-12*

## Goal

githost serves its documentation at `/docs` on every instance, from Astro content collections in
the githost repository: beautiful, well organized and cross-linked, searchable within the
subrequest limits, light and dark, desktop and phone; covering using githost as a person and as an
agent, running a program (evals included), the API, and self-hosting and upgrading, with today's
`docs/*.md` brought in. On main, battery passing, lead has seen the pages.

## Decisions (and why)

- **The content stays in githost's `docs/`, at the repository root,** reorganized into folders,
  and `apps/web` loads it with a `glob` loader. Why: it's where people and agents browsing the
  repository look, where every stream already edits API.md and friends, and Markdown links between
  the files keep working in githost's own file view. A remark step turns `foo.md` links into
  `/docs/...` routes.
- **No Starlight.** The docs are githost pages in githost's Layout and design system, not a
  separate site with its own look. Starlight would bring its own chrome and fight design's.
- **Pages prerender** where the adapter allows, so reading docs costs no Worker work at all;
  otherwise a docs page makes zero subrequests (content is bundled, not fetched).
- **Search is built at build time** into an index bundled with the web Worker. `/docs/search?q=`
  is rendered on the server (works without JavaScript, like githost's forms), zero subrequests,
  fixed CPU; a small script adds results as you type from the same endpoint. Pagefind was
  considered: client-only, and a second look and dependency; the builder may revisit with reasons.
- **`docs` becomes a reserved login** (apps/gateway/src/accounts/names.ts), so no account can
  shadow `/docs`.
- **Information architecture** (paths under githost `docs/`):
  - `index.md`: start here: what githost is, and three ways in (a person, an agent, an operator).
  - `start/`: quickstarts for a person and for an agent.
  - `using/`: the record and provenance, repositories, pull requests and review, issues, CI
    (from CI.md), search, agents, tokens, invitations and access, notifications, the MCP server.
    AGENTS.md becomes `using/agents.md` (or is split along these lines).
  - `program/`: running a program: what a program is, status and plans, decisions, evals (one
    practice, in that order: githost-product's framing), hooks when they're on main.
  - `api/`: API.md split by its sections into pages (auth, repositories, pull requests, issues,
    git, GraphQL, MCP, rate limits, gh, CI…), with an overview.
  - `selfhost/`: SELFHOST, DEPLOY, UPGRADING, BACKUP, RETENTION, SIGNIN.
  - `contributing/`: ARCHITECTURE (stays at root too, or moves with a pointer) and UI.md.
- **Only what's on main is described** (githost-product): much of the model is still landing.

## Staff

- `docs-build`: the /docs app (collection, routes, layout, nav, search, tests), the move of
  today's files, `docs` reserved, landing.
- `docs-use`: Using githost and the quickstarts, for people and agents, MCP included.
- `docs-program`: Running a program, evals with real care, with githost-product.
- Self-hosting and API: moved by docs-build; editorial pass by docs-lead (or a writer later).

## Order

1. Land the structure early (the move + a plain /docs) so other streams edit the new paths.
2. Design agreement with design-director on the docs look before the layout is polished.
3. Writers land pages as they're true; search; polish; shots in both themes and widths.

## Screenshots (the owner, via lead, 2026-12-12)

Shots in the docs are generated, never hand-made: a script shoots the real UI from the demo seed
whenever they're needed, starting from what exists (`scripts/ui-shots.ts`, `scripts/ui-pages.ts`,
the README's `docs/screenshots/`). A page names a shot in plain Markdown
(`![The pull request page](shots/pull.webp)` or similar), so it still reads in githost's file
view; the docs build turns it into a `<picture>` with the light and dark (and phone) cuts, so the
shot follows the reader's theme. `pnpm docs:shots` refreshes them; a check fails when a page names
a shot the script doesn't produce.
