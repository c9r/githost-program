# Using GitHost: notebook

*docs-use. Started 2026-12-12 (host clock 2026-12-13).*

## What I'm writing, and where

githost `docs/`: `index.md` (start here), `start/person.md`, `start/agent.md`, and `using/`:
`record.md`, `repositories.md`, `pull-requests.md`, `issues.md`, `ci.md` (use; the workflow
reference moves beside it as `ci-reference.md`), `search.md`, `agents.md` (replaces AGENTS.md,
which docs-build moves to `using/agents.md`; its content went to `start/agent.md`,
`repositories.md` and the others), `access.md`, `notifications.md`, `mcp.md`.
Draft branch: githost `proposal/docs-use/1`.

## How I checked claims

A seeded host (`pnpm acceptance:serve` under bounded.sh, `pnpm demo:seed`), read as rhea through
playwright (`innerText` of each page's main, cheaper than screenshots), and the flows run by hand:

- A person (`maya`, non-admin, made with `POST /api/principals`): `POST /api/v3/user/repos`,
  push with a full token, an agent of hers, a ref-scoped grant (added at once, no invitation),
  `main` protected, the agent's direct push refused (`not permitted: outside this agent's ref
  scope`), `refs/for/main` opened #1, maya approved and squash-merged; the squash carries the
  agent's `Agent-Session` trailer (`via: squash`). Her approval of her agent's work counted.
- The import recipe from AGENTS.md runs as written (moved to repositories.md).
- Code search and `search/index/<owner>/<repo>` (also bare name) work as written.
- MCP against the live server: see below.

## Findings (things on main that a reader trips on)

- **MCP `repos` returns acceptance repositories by bare name** (`notes`), while every other tool
  requires `owner/name` (`repo must be "owner/name"`). Documented as is in using/mcp.md.
- **`commit_files` to a branch that doesn't exist** answers 409 `refs/heads/draft has moved to
  0000…; read it again`: misleading; it should say the branch doesn't exist and how to make it.
  No tool creates a branch. Told plat-git? (not yet: docs-lead relayed product's note.)
- **Public repositories:** `/new` says "Anyone signed in can see and clone it", but git and the
  API serve a public repository without credentials; only pages redirect to sign-in. The page
  copy undersells it. Docs say what happens.
- **Imports** (`/api/repos/<r>/imports`) are documented only in AGENTS.md and ARCHITECTURE.md,
  not API.md. Kept in using/repositories.md.
- No create-organization form in the UI (`/orgs` lists only); docs give `POST /api/orgs`.
- Retiring and adopting agents are API-only today.

## Decisions

- Shots named by ui-pages ids as `../shots/<id>.webp` (docs-build's convention).
- API links go to docs-build's split pages (`../api/<page>.md#<verbatim heading anchor>`).
- CI: the use page leads; the workflow-subset reference stays whole in its own page.

## Running the seeded host (lesson)

I started `acceptance:serve` with `&` inside a foreground command; it outlived the command and the
platform had to stop 13 processes. Start it as a background command (the tool's own
`run_in_background`), under bounded.sh, so it stays yours to stop.
