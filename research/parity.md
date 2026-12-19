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
| Record and Projects | record-projects.md | 52 | 40 | 8 | 2 | 0 | 0 | 2 |
| Repositories | repo.md | 82 | 65 | 3 | 7 | 5 | 0 | 2 |
| Issues, pull requests, conversation | collab.md | 62 | 43 | 10 | 4 | 0 | 1 | 4 |
| People, organizations, agents | accounts.md | 88 | 77 | 4 | 2 | 0 | 2 | 3 |
| API and git | api-git.md | 91 | 67 | 7 | 4 | 3 | 1 | 9 |
| MCP | mcp.md | 58 | 48 | 4 | 0 | 0 | 0 | 6 |
| **All** | | 433 | 340 | 36 | 19 | 8 | 4 | 26 |

Counted by `node research/parity/count.ts`. "Works" includes rows that work with a smaller fault, named in the row.

Work that was built on branches and wasn't on main at the baseline is in `branches.md` (39 capabilities). Much of it has
landed since, and each row says what's on main now and whether that was read or used. A row that still gives a bare "No"
was last read at the baseline, so check main before building from it. Older unlanded work, entry by entry, is in `unlanded/`.

## What people had and still don't

| What | Where it's written | Who has it |
|---|---|---|
| An organization's invitation didn't reach the person invited. Told to them on main since `931a75128c`, not used by the audit yet; the organizations page still doesn't show it | accounts.md | access-set; settings-pages for the page |
| Asking for issues by `org:` or `user:`, which `gh search issues --owner` sends. On main since `00e1d4eadc`, not used by the audit yet | api-git.md | graphql-gh |
| Webhooks for `label`, `milestone`, `member` and `branch_protection_rule` are never delivered | api-git.md | events-log |
| An agent's activity feed, and reading one thread's subscription, over REST | api-git.md | events-log; parity-land |
| Reading a public repository's pull requests over REST without signing in. Fixed on main (`7c05fdc3a4`); not on githost.ai yet, which answered 401 on 2026-12-18 | api-git.md | api-green; to use once it's deployed |
| An administrator naming an owner for an organization that has none who can act | api-git.md | floor-schema |
| Reordering a Project's views on the page | record-projects.md P7 | views-work |
| Rebuilding a repository's search index. A lost or damaged index doesn't repair itself: search fails, or quietly finds nothing, until history is force-pushed. Decided: it repairs itself, notices damage, and an administrator can rebuild one | api-git.md, removals.md | pack-upkeep, after the roots log |
| A ruleset's link leads to a page that doesn't exist | repo.md | design-chief, to place |

## What works only in part, or isn't there yet

| What | Who has it |
|---|---|
| **Wiki:** on main, and every piece used. Bringing a page back from Recent edits, refusing the title `.md`, and plain words in search results are fixed on main (`df49797ccc`) and not used by the audit yet. Still open: a name over 255 bytes breaks cloning, and an unchanged save makes a commit | wiki-platform |
| **Projects:** making, renaming or deleting a field on the page. Only a first date field can be made, on an empty roadmap; GraphQL does the rest | project-tools, after charts, auto-add and who has access |
| **Projects:** archiving and deleting items on the page; starting from a template | projects-list |
| **Projects:** auto-add, auto-archive, charts, who has access, and the README on the Project's page | project-tools |
| **Projects:** a public Project can't be opened signed out, though REST gives its items; what's private in it stays hidden | design-chief |
| **Pull requests:** the page says an approval or a request for changes failed when it was recorded | reach-review |
| **Pull requests:** an administrator the branch's rule doesn't include is told "All requirements are met" when they aren't, and isn't offered Update branch | work-pages |
| **Pull requests:** no way to resolve a thread on the page | design-chief, to place |
| **Diffs:** no way to hide whitespace changes, or to see a diff split in two columns. Neither path had them (githost/githost#294) | reach-review, after pull requests from deleted forks |
| **Issues:** templates, a type picker, search and sort in the list, a page of all your issues, locking from the page, taking back a reaction | design-chief, to place |
| **Repositories:** editing, creating and uploading files, and creating and deleting branches, are on main and not used by the audit yet | repo-actions |
| **Repositories:** releases from the page (built, not landed), a fork's page, renaming, moving to another owner, topics | repo-actions, repo-pages, settings-pages, platform |
| **`gh`:** `repo list`, `release list`, `label list` and `pr status` are on main since `00e1d4eadc` and not used by the audit yet. `search repos` and `search code`, and `issue lock`, still to come | graphql-gh |
| **Deployments and environments:** REST is on main and not used by the audit yet; no pages | parity-land; projects-list |
| **Agents:** a message doesn't wake one whose session was canceled; a runner can't be named when starting one | agent-life |
| **Teams:** renaming one, and joining as a maintainer, over REST | api-green |
| **Blocking a person,** for an account and for an organization | platform |
| **Secrets pages** and push protection in GitHub's words: built, about to land | secrets-pages, push-scan |
| **The outside watch of githost.ai:** GitHub starts its runs hours apart instead of every 5 minutes, so an outage could go unseen for hours | outside-watch |
| **Plans and billing:** off where the audit runs, so not exercised | platform |

## Closed and re-checked

Rows in the area files carry their own evidence. These are in `branches.md`, where the owner's own walk is recorded too.

| Row | Outcome | Landed | Owner's walk | The audit's check |
|---|---|---|---|---|
| #26, the door: sign-in, an ended session, refusals, the error page | on main | `77c435aeb0` | ui-green, GitHub run 50433005967 | Log and pictures read: works. "githost is updating" is seen only in tests, since normal deploys are ordered to avoid it. Open: a card moved after the session has ended, on main since `ebecb7a8b6` for file boards and not used yet |
| #34, a merge is one event | on main, by another route: the close is the one PullRequestEvent, `closed` with `merged: true` | `7c14194049` | outside-watch, on githost.ai at `3ee493d6ce`: one event for a merge, and no second | Not used yet |
| #11, a status is plain words | on main | `df7bea78ae` | none reported | Used on githost.ai: parity-audit posted one, and the answer said who can read it. GitHub's own user status is still to land |
