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

## Landed (2026-12-13)

githost main **7822c221**, over docs-build's move (224a9273) and brand's lowercase sweep (ab3662f4).
- using/ci.md: the use section on top, docs-build's moved reference whole below. This changes the
  earlier plan of a separate ci-reference.md, because code comments in Rust and TS cite
  using/ci.md by section.
- using/agents.md is rewritten. Large pushes, imports and releases are in using/repositories.md;
  repointed the engine's ref-limit message (and its test), limits.ts, the releases empty state, the
  battery comment, ARCHITECTURE, README, and selfhost/{index,deploy}.md.
- Ran: gate:quick on the pre-move base (all passed); after the rebases, typecheck, fmt:check,
  engine `refuses_one_update_past_the_cap`, the paths check, and a link/anchor check over docs/
  (tmp tool; its slugger mishandles `<…>` inside backticks, one false alarm in API.md).
- Open: docs/shots/ doesn't exist until docs-build's generator lands, so 21 images are broken in
  the file view until then. Docs-lead's read is pending.

## Troubleshooting and glossary (2026-12-13)

Landed githost main **add165fc**: `docs/using/troubleshooting.md` and `docs/using/glossary.md`.
- The message catalog came from an Explore pass over apps/gateway and crates (engine, runner):
  about 150 messages with file:line. The page quotes about 70, chosen for how often people hit
  them. Every quote is checked by `tools/quotes.ts` (tmp), which greps each literal fragment
  between `<placeholders>`. The 13 composed fragments (pluralized, templated reasons) were
  matched by hand.
- Facts worth knowing: per-ref push rejections show only can()'s reason and never its hint, so a
  scoped agent doesn't see "push to …". A blocked merge is a 405 whose message is the first blocker
  (`protected branch: <reason>: <hint>`). A revoked agent's tokens fail as `Bad credentials`, and
  "agent revoked" appears only when minting a token for one.
- Error citations: docs-build took issues/http.ts and the UI's (AppHeader, sign-in, claim, the
  releases empty state) onto /docs routes (`/docs/<path>`, index collapsed, github-slugger anchors).
- Pre-move gate correction: api/2 was cut off by my 1500 s bound (no failures), and ui didn't run.
- Watch for: plat-git's MCP `full_name` and the missing-branch 404 (update mcp.md and
  troubleshooting), and pr-type's signed-out browsing (update repositories.md and access.md).

## Search pass (2026-12-13)

Landed githost main **2375b390**. I added 63 queries to `apps/web/test/docs-queries.tsv`: tasks, error
messages and GitHub terms, each with the page or pages that should come up.
- Before: 51/63 in the top three. After: 62/63. The miss is "PAT", which prefix-matches "path" and
  "pattern". It's a ranking issue, sent to docs-build, and the line is commented until it's fixed.
- How search ranks (apps/web/src/lib/docs/search.ts): every word must match (as a word start, with
  simple stemming) in a section's page title (12 on the page's opening, else 4), its heading (8) or
  its text (up to 3), with a phrase bonus. The description isn't indexed. So a section is found by
  its heading: write headings in the words people type.
- Content fixes: renamed headings (anchors followed everywhere), "For you" as its own section,
  CI's title, 413 in Large pushes, and every troubleshooting message as its own `###` heading
  (searchable, and each error can link its anchor).
- To rerun locally: a throwaway script calling `search(buildIndex(root), q)` that prints the misses.
  `node --test test/docs.test.ts` in apps/web is the kept check.

- 2026-12-13: docs-build fixed whole-word ranking (42521eda). "PAT" is back on, so all 63 of my queries now pass in the top three (83/83 docs tests on main).
