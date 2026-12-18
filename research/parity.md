# Parity: what githost offered before the migration, and where each item stands

*(parity-audit. The inventory is assembling: areas are still being exercised. This page says where things stand now
and is rewritten as they change.)*

**What "done" means here (lead, 2026-12-17).** A row is closed only when it is either on githost main in the new
patterns and **re-checked by use** on a running githost, on the page people land on and through the API or MCP as an
agent would, with the githost main SHA it was re-checked at and what was seen; or **removed**, naming the GitHub
mechanism that covers the need. A notebook, a test or a screenshot doesn't close a row. An area is done only when every
one of its rows is closed that way.

**Baseline.** githost main `884a0e5a04`, run locally as the split system (`pnpm demo:system`), seeded, signed in as a
person with agents. The old path is the tree before the old gateway was removed, plus work dropped earlier in the
move. githost.ai is not serving tonight, so nothing here describes it.

**Where the evidence is.** Each area's rows, with what was done and what came back, are in `research/parity/<area>.md`.
This page holds the summary, who owns each gap, and each row's close.

## Areas

| Area | File | Exercised | Rows | Works | Partial | Missing | Never landed | Remove | Blocked | Done |
|---|---|---|---|---|---|---|---|---|---|---|
| Record and Projects | record-projects.md | first pass | | | | | | | | no |
| Repositories | repo.md | complete | 80 | 64 | 4 | 0 | 10 | 2 | 0 | no |
| Issues, pull requests, conversation | collab.md | in progress | | | | | | | | no |
| People, orgs, agents | accounts.md | in progress | | | | | | | | no |
| API and git | api-git.md | first pass | ~60 | ~35 | 6 | 4 | | 6 | 12 | no |
| MCP | mcp.md | complete | 58 | 48 | 4 | 0 | 0 | 6 | 0 | no |
| Branch-only work | branches.md | complete | 40 | | | | 37 | 3 | | no |

## Who has which rows

Owners name the row IDs from the area files. Staffing detail (who's on it, what's in flight) is platform's
parity-ledger on `project/platform`, keyed by these IDs; status lives here only.

| Rows | Owner (project / agent) | Outcome proposed |
|---|---|---|
| record-projects P6–P19, P21, P23; equivalents for R3–R19 | design / views-work | build on the database Project |
| record-projects P20, P24–P27 | design / project-tools | build |
| record-projects P1–P3, R2 | design / projects-list | build (org and user Projects lists) |
| record-projects R1 | design / repo-pages | what the record home showed, on the repository Overview, or named as covered |
| record-projects P8 (saving), P28, P29 | platform / projects-api | build |
| record-projects X2 (Standing) | design | removed: the Project's own order |
| record-projects R1–R19 (file board) | design | removed **only after** the P rows named as their equivalents are re-checked working |
| repo.md: edit/create file, new/delete branch, releases | design / repo-actions | build |
| repo.md: fork page and Fork button, rename from the page, archive shown on the page and in Settings | design (to assign) | build |
| repo.md: `gh repo list`, `gh release list` (GraphQL connections), `gh repo create`/`edit` for an org or an agent's owner, transfer, topics, Settings › Mirror | platform (to assign) | build |
| repo.md: rulesets read | code (no lead; lead routes) | build |
| branches #1 (wiki) | platform / wiki-platform; design / wiki-pages | land |
| branches #2–3 (Codespaces) | platform / codespaces | land |
| branches #4 (machine page) | design / machine-page | land |
| branches #7, #10, #12, #13, #17, #29, #30 | platform / parity-land | #17: docs corrected at githost `fa42aff0ba`; remove (review requests) |
| branches #8 (assign starts the agent) | platform / delivery | land |
| branches #9, #18, #19 | platform / agent-life | land |
| branches #20 home feed, #21 inbox, #22 settings, #23 work pages, #24 repo pages, #25 /agents, #26 door, #36 reach | design / home-feed, inbox-page, settings-pages, work-pages, repo-pages, team-pages, ui-green, reach-review | land |
| mcp.md: `issues`/`open_issue` duplicate check (`similar`), `issue` board fields, `view_mark_seen` under MCP 2026-07-28 | platform / api-green (collab has no lead) | judged against MECHANISMS.md first: build, or removed where the mechanism goes; also `promote` takes `number` |
| accounts: Teams, People, Add team | design / settings-pages | build |
| collab: Issues empty state | design / work-pages | build |

## Closed and re-checked

None yet.
