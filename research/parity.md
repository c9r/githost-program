# Parity: what githost offered before the migration, and where each item stands

*(parity-audit. This page says where things stand now and is rewritten as they change. Each area's rows, with what was
done and what came back, are in `research/parity/`.)*

**Where it stands (2026-12-18).** The inventory is complete, and every area is being checked by use a second time, on
githost main `28788570e8` and later. **No area is done.** Most of what people had works. What's still missing or
partial is below, with who has it.

**What "done" means here.** A row is closed when it is one of these:

- **On githost main and used by the audit** on a running githost, on the page people land on, and through the API or
  agents' tools where they offer it. The row gives the commit and what was seen. A test, a notebook, a picture or
  reading the code doesn't close a row.
- **Gone for a reason stated on the merits:** what it was for, who used it, why githost is better without it, and what
  does the job now. Those are in `research/parity/removals.md`.

An area is done when every one of its rows is closed. A row marked "works" at the baseline is closed only once it has
been used again on a later main.

**Baseline:** githost main `884a0e5a04`, compared with the tree before the old gateway was removed, `f6fe9cd6ab^`.

## Areas

| Area | File | Rows | Works | Partial | Missing | On main, not used yet | Not exercised | Gone |
|---|---|---|---|---|---|---|---|---|
| Record and Projects | record-projects.md | 52 | 46 | 4 | 0 | 0 | 0 | 2 |
| Repositories | repo.md | 84 | 76 | 4 | 2 | 0 | 0 | 2 |
| Issues, pull requests, conversation | collab.md | 65 | 48 | 9 | 3 | 0 | 1 | 4 |
| People, organizations, agents | accounts.md | 89 | 81 | 1 | 2 | 0 | 2 | 3 |
| API and git | api-git.md | 91 | 74 | 6 | 1 | 0 | 1 | 9 |
| MCP | mcp.md | 58 | 49 | 3 | 0 | 0 | 0 | 6 |
| **All** | | 439 | 374 | 27 | 8 | 0 | 4 | 26 |

Counted by `node research/parity/count.ts`. "Works" includes rows that work with a smaller fault, named in the row. "Partial" includes rows that are on main but break when used.

Work that was built on branches and wasn't on main at the baseline is in `branches.md` (39 capabilities). Much of it has
landed since, and each row says what's on main now and whether that was read or used. A row that still gives a bare "No"
was last read at the baseline, so check main before building from it. Older unlanded work, entry by entry, is in `unlanded/`.

## What people had and still don't

| What | Where it's written | Who has it |
|---|---|---|
| Webhooks for `label`, `milestone`, `member` and `branch_protection_rule` are never delivered | api-git.md | events-log |
| An agent's activity feed over REST. Reading one thread's subscription works at `89092db493` | api-git.md | events-log |
| Reordering a Project's views on the page | record-projects.md P7 | views-work |
| Rebuilding a repository's search index. A lost or damaged index doesn't repair itself: search fails, or quietly finds nothing, until history is force-pushed. Decided: it repairs itself, notices damage, and an administrator can rebuild one | api-git.md, removals.md | pack-upkeep, after the roots log |
| A ruleset's link leads to a page that doesn't exist. The rules page is on main (`042b467822`), not used by the audit yet | repo.md | repo-pages |

## What works only in part, or isn't there yet

| What | Who has it |
|---|---|
| **Wiki:** on main, and every piece used, wiki-pages' last fixes too at `348f41ea5b` (bringing a page back from Recent edits, refusing `.md`, plain words in search). The whole browser walk passed again at `61dc267b6a`. A name over 255 bytes is refused and an unchanged save makes no commit at `61dc267b6a`. Still open: a push that adds a name over 255 bytes is taken; it will be refused once receive checks names, as commits made here are (in progress) | wiki-platform; push-scan |
| **Projects:** over MCP, iterations, renaming and deleting a field, and its options; and a multi-select field. Making, renaming and deleting every kind of field on the page works at `40a6adf7ab`, in Chrome and Safari's engine | projects-api |
| **Projects:** starting from a template, on main (`599317deca`) and not used by the audit yet. Deleting an item on the page works at `fde8bc9cb8`, with the column and heading menus, and archiving and restoring at `348f41ea5b` | projects-list |
| **Projects:** a chart over time. Auto-archive works at `4829581567`, archiving a closed item within a minute; auto-add, charts, who has access and the README work at `348f41ea5b` | project-tools |
| **Projects:** a pull request's Reviewers and Linked pull requests reach GraphQL and MCP as no value (P15); the page, the reviewers: filter and REST have them, a review that only comments included, at `52f728fb871`. A public Project's Archived items and ⋯ menu work signed out at `52f728fb871` (P24) | graphql-gh; projects-api |
| **Pull requests:** no way to resolve a thread on the page | design-chief, to place |
| **Diffs:** split view works on a commit and a comparison at `28346c7423`, but a pull request's files page in split view breaks off with no response, signed in or out, and someone who chose Split meets that on every pull request until they switch back (reach-review's fix is landing); marking changed characters within a line is githost/githost#309. Hiding whitespace works on a pull request, a commit and a comparison at `40a6adf7ab`. Neither path had them (githost/githost#294) | reach-review |
| **Issues:** templates, a type picker, search and sort in the list, a page of all your issues, locking from the page, taking back a reaction | design-chief, to place |
| **Repositories:** attaching files to a release from the page (`gh release upload` does it); drafting, two people's edits, publishing, editing and deleting releases work at `61dc267b6a`, as do editing, creating, uploading and a new Markdown file's Preview. A fork's page, the Fork button and the fork count work (at `042b467822`, `0775b1932d` and `28346c7423`); a private repository's count leaves out its forks, and parents whose forks were deleted before the count was kept still need recounting. Moving to another owner, topics. Renaming from the page works at `348f41ea5b` | repo-actions, repo-pages, platform |
| **`gh`:** `pr view` and `pr merge` given a branch (as gh does in a checkout) fail at `52f728fb871`, gh selecting reviews and comments on a list of pull requests, which our GraphQL refuses; by number both work. `issue edit --add-assignee` fails against githost.ai, which gh treats as an older Enterprise host and asks for `assignableUsers`. `search code` still to come. `issue lock` and `pr lock`, with a reason, and their unlocks work at `28346c7423`, GraphQL reading the reason. `pr view --json commits` works at `4829581567`, co-authors included; `repo list`, `release list`, `label list`, `pr status`, `repo create` in an organization, and search by owner work at `348f41ea5b` | graphql-gh |
| **Deployments and environments:** REST is on main and not used by the audit yet; no pages | parity-land; projects-list |
| **Agents:** a message doesn't wake one whose session was canceled; a runner can't be named when starting one | agent-life |
| **Teams:** maintainers work at `89092db493`: they add, remove and re-role members and rename the team, while deleting it and granting repositories stay the owners'. Making an agent a maintainer is refused, but the message says it isn't a member (fixed on main at 5233b54af7). The team's page gives maintainers these controls since 4b74a0a4b6. | api-green |
| **Deleting an organization:** neither path had it, and GitHub has `DELETE /orgs/{org}` and "Delete this organization". product-head decides what happens to its repositories, agents, Projects and credentials, then floor-schema builds it after githost/githost#305 | platform |
| **Blocking a person,** for an account and for an organization | platform |
| **Secrets pages** and push protection in GitHub's words: built, about to land | secrets-pages, push-scan |
| **Plans and billing:** off where the audit runs, so not exercised | platform |

## Closed and re-checked

Rows in the area files carry their own evidence. These are in `branches.md`, where the owner's own walk is recorded too.

| Row | Outcome | Landed | Owner's walk | The audit's check |
|---|---|---|---|---|
| #26, the door: sign-in, an ended session, refusals, the error page | on main | `77c435aeb0` | ui-green, GitHub run 50433005967 | Log and pictures read: works. "githost is updating" is seen only in tests, since normal deploys are ordered to avoid it. A card moved after the session has ended: used at `348f41ea5b` on both kinds of board, in Chrome and by keyboard in Safari's engine, and at `89092db493` in Safari's engine by tap too, from "Sign in again" back to the board with the card where it was. **Done** |
| #34, a merge is one event | on main, by another route: the close is the one PullRequestEvent, `closed` with `merged: true` | `7c14194049` | outside-watch, on githost.ai at `3ee493d6ce`: one event for a merge, and no second | Not used yet |
| #12, statuses readable by everyone the agent works with | on main, in another form: a status naming an issue is read by whoever can read that issue's repository | `1c9bbc3ea7` | none reported | Used signed out on githost.ai, at `348f41ea5b` with a private repository, and on the repository's Agents page at `61dc267b6a`. **Done** |
| #31, the outside watch of githost.ai | on main: a run checks every 5 minutes, hands over to the next before it leaves, and opens an issue on an outage | `464dbfa13b`, `693d643e83` | outside-watch: a drill opened and closed githostai/githost#1 | Read on GitHub: 50 checks from 05:40 to 09:45 UTC, every gap 5 minutes (the longest 300.8 s), and the handover to the next run with no gap. **Done** |
| #24, repository pages, batches 2–3 | on main: forks (forked from, ahead and behind, Sync fork, the Forks list), the commit page's folds, Activity with a branch's replaced tips, the Overview and /repos, and the Code views as one menu on a phone | `042b467822` and earlier | repo-pages walked them at 390 and 1440, light and dark | Used at `042b467822` and `40a6adf7ab`: Sync fork in all three cases, the commit page's folds and Load diff, Activity's force push with Restore, and all seven views in the phone menu. The Fork button is the fork rows' in repo.md. **Done** |
| #21, Notifications (J5) | on main: Ready for you first, worst first; one action per line; messages folded by sender and repeats folded; account notices; Mark all read | `88cfc78956`, `16ff8dfedf` | inbox-page walked it at 390 and 1440, light and dark | Used at `61dc267b6a`: ready first, one action per line, repeats folded, the retired notice, the narrowed empty list and Mark all in a repository read; at `a3f917d4c8`, with 17 repositories in the filter, the page fits at 390. **Done** |
| #36, reach on review threads; "woken by" on a session | on main: the reach line under a review note and a reply, the "asked … to look now" marks, and "Woken by" on a session | `c4528dc0df`, `e727c8ac0c`, `2333b48f66`, `7a42eebe59`, `ff8bacdfbc`, `f616576cfb`, `96138625d9` | reach-review walked it at 390 and 1440, light and dark | Used at `4829581567` to `fde8bc9cb8` with a played runner: the reach line for writers and readers, typing after a suggestion block, the live region, asleep and stopped, the marks, and "Woken by" naming what woke it. A working agent's words need a real turn, and are left to reach-review's runner walk. **Done** |
| #39, front page words | on main another way | — | brand and design | The front page read whole at `fde8bc9cb8`, signed out, at 1440 and 390; nothing claims githost tells both agents of an overlap. **Done** |
| #11, a status is plain words | on main | `df7bea78ae` | none reported | Used on githost.ai: parity-audit posted one, and the answer said who can read it. GitHub's own user status is still to land |
| #10, "{person} via {program}" for an act through a named token | on main | `8d2291de8a`, `52f728fb87` | parity-land, live on githost.ai since `02ff89034c` | Used at `52f728fb871` on :8811: named tokens show as the person via the program over REST and the page, gh's token as the person alone; every invisible format character and a joined emoji are refused in a token's name, a plain emoji taken; the 403 for changing an account with a narrow token says to sign in on the web or use a full-access token. GraphQL names no app an act came through, on GitHub either; gh reads REST's `performed_via_github_app`. **Done** |
| #30, spend by goal | on main | `3bb439c757` and earlier | parity-land | Used at `28788570e8` and again at `52f728fb871` with a played runner: an agent with its maker's reach reported $0.22 on a goal naming an issue, its use by goal read 0.22 with nothing not said, and the issue's page said "Spent on this $0.22" with the agent's name. **Done** |
| #23, work pages | on main | `01016d8e14` and earlier | unlanded-pages | Used at `997e8ec3a5`, `fde8bc9cb8` and `31464fcc634`: Issues is one list by number, an issue file showing its column and assignee ("#12 · Doing · … Assigned to ines"); at 390 an issue says whose it is in a line ("Assigned to ines · Doing in reach-check · Details"); New issue keeps its lists folded; the ref log shows branches and tags; the merge box names what holds a pull request. **Done** |
