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

## 2026-12-13 — Connect an app as yourself (docs-use)

Landed 967274e9 on githost main. It adds `docs/using/connect.md` (order 105), linked from the index, start/person, using/mcp and access. There are five queries in docs-queries.tsv; docs.test is 88/88.

Before writing, I tested the whole flow on a seeded host started with `OAUTH_CIMD_ALLOW_LOOPBACK=1`, using a loopback client metadata document:
- the 401 on /mcp carries `resource_metadata`;
- the consent page shows "Connect <app>?" and marks the app Unverified;
- Connect returns a code, and the token exchange gives `ghu_` tokens (1 h, with refresh, scope `mcp offline_access`);
- tools/list shows the read tools only;
- /api/v3/user answers 401;
- the Connections row lists the app.

Found: Settings › Connections renders `ends_at` (a future time) as "just now". I reported it to docs-lead for plat-git or design.

There are no ui-pages shots for consent or connections yet, so the page has no shots. If docs-build adds `oauth-consent` and `settings-connections`, name them on the page.

As of b70ac1f7, pr-type's signed-out browsing of public repos isn't on main. access.md and repositories.md still describe "pages need sign-in" and need updating when it lands.

## 2026-12-13 — Decide from a chat (docs-use)

Landed ba41212c on githost main. connect.md now matches plat-git's 91453488 (the connector's tools), da1048bd (show_decision / view_decide) and e39dbdf6 (client_name normalization). It adds the section "Decide from a chat", five troubleshooting entries, a link from program/decisions.md, and six queries; docs.test is 94/94.

I tested it with `$TMPDIR/tools/decide-try.ts`, which sets up a person, an agent and a repository, has the agent ask three decisions, and makes two connections. What I saw:
- A connection's tools are `repos program_status record project board decision search decide`. With the ui extension in a 2026 request's `_meta`, `show_decision` and `view_decide` are added.
- decide commits "Decided: ship" with `Via: claude-chat` and `Via-Client: Claude (test)`. view_decide commits "Decided: hold" with `Via: view`. Both commits are the person's, as author and committer.
- view_decide is refused as `stale` on a second tap, as `not_yours` through the other connection, and as "option must be one of those shown" for an option the view didn't show.
- show_decision for a decision that asks someone else gives binding "" and `not_asked`.
- commit_files gives JSON-RPC "unknown tool".

Bug, reported to docs-lead: once a decision is decided, the view's "Choose X instead" buttons reuse the stale binding, so the tap is always refused. The docs say to show the decision again, or use the page.

I described the view from pr-type's source (`apps/gateway/src/mcp/views/decision-view.ts`), since there's no MCP Apps host here.

Lesson: a raw `<option>` in prose is swallowed as an HTML tag. Quote a real example instead.
