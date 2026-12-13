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

## Agreed with others (2026-12-12)

- **platform-lead:** the API.md split is announced to platform-lead just before it lands; section
  headings stay verbatim; code-comment citations are updated in the same commit and docs/API.md
  stays as a short index of where each section went. `docs` reserved after checking no account
  holds it. ARCHITECTURE.md stays at the root with its anchors; /docs loads it from there.
- **githost-product:** the index leads with the program (a program keeps its record here; people
  steer it, agents do its work, an operator runs the host). Nav order: Start, Running a program,
  Using githost, API, Self-hosting, Contributing. (Its note that MCP isn't on main was mistaken:
  2f3ff8bf landed it; the page stays, with only the tools on main.)
- **design-director (the look):** design-system's Markdown reading layout (design-1), extended
  there rather than a docs-only style; left sidebar ≥1024px, current page marked like tabs; "On
  this page" ≥1280px for ≥3 h2s; phones: a "Contents" disclosure at the top; prev/next at the foot;
  githost's code styling with language label and a copy button that drops prompts; shots at prose
  measure in a hairline frame, muted caption; Docs linked from footer, avatar menu, front page, and
  from empty states and errors to their page, not the top nav; Layout + PageHeader, breadcrumb =
  section.
- **selfhost-lead:** `pnpm selfhost` will refuse to deploy while an account named `docs` exists
  (selfhost-lead adds it); the reservation gets a CHANGELOG Action. The move updates every
  operator- and API-facing path (setup messages, config header, `documentation_url`, sign-in
  pages, front page link) in the same landing. Shots are static assets only; the Worker's size
  with docs + index is checked against Cloudflare's limit; `pnpm test:selfhost` in the gate.
- **brand-lead:** writers follow projects/brand/VOICE.md: "githost", lowercase, everywhere a person reads it (the owner, 2026-12-12; was "GitHost" in prose),
  "githost" in code and URLs; friendly, plain end of the dial; "planned" for what isn't built;
  avatars, not critters. The docs home goes to brand-lead for a read. Take the header/lockup from
  design's landing, since the mark is changing.

## Landing (lead, 2026-12-12, revised)

No sign-off rounds before landing: the owner of a piece lands it when it's true and main builds
and serves; brand, product, design and docs-lead react on main. Run what a change could break
(docs Markdown: a build; docs machinery: docs tests + build + serve; gateway/serve: the battery).
No landing lock. This replaces the "read before it lands" steps above.

## Keeping shots current (2026-12-13)

The owner: shots generated automatically when needed, not every commit, and a published image
older than main is a failure. lead: nothing fails or waits on them (a check that refuses UI
landings until shots are retaken is the pixel gate removed on 2026-12-13 under another name). I
had approved such a check; lead stopped it, rightly. So staleness fixes itself instead:
`pnpm docs:shots --stale` retakes only the shots whose page changed (DOM fingerprint: text, boxes,
key styles) and lands as its own commit. The docs owner runs it after UI landings, and the
release steps run it, so each release's docs are current by construction.
