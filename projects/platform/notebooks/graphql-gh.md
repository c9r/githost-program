# graphql-gh: gh's commands against githost

## Where it stands (2026-12-19)

**On githost main and used live on githost.ai** (f44d1535a1): issue dependencies (REST, GraphQL, MCP, timeline,
webhooks, page), loops refused (`de6f22b746`), ids unique across githost and GraphQL's sub-issue mutations
(githost/githost#206 part 1, `37d8c7cee3`). Checked live with gh 2.107, REST, GraphQL, MCP and the page; the link
githost/githost#187 blocked by #206 was made there and stays (it's true).
**Used on a running build:** `gh pr view --json commits` (`b746b627a2`): unlanded-gateway walked it on :8811 (row 153),
both commits with their authors, matching REST.
**On main and live (e0d60709ce):** sub-issues across repositories of one owner (#206). Walked locally on 2026-12-19
with `node tests/gh/run.ts --serve --only issue`: `gh issue edit --add-sub-issue` with the other repository's URL, REST
by id, one order across both, a reader who can't open the other repository sees only the one here. The live walk
between githost/program and githost/githost waits on comment-author's file issues.
**REST ruleset ids unique across githost** (98dd9b730f, live at 28b68ca612). unlanded-gateway re-walked it on :8811
at 1474a8b77c: rules made before the move came across renumbered with bypass lists, patterns and links, old ids 404,
two repositories' first rules got different ids, a PUT changing the pattern kept the id.
**On main at `3c02c8eb3b`, not yet deployed:** blockers across repositories (#187), read by access-set. See
"Blockers across repositories: as built". The local gh walk passes a check across two repositories.
**On main at `2075472996`:** GraphQL `activeLockReason` (Lockable on Issue and PullRequest), `lockLockable`,
`unlockLockable`, for `gh issue lock`/`unlock` (unlanded-platform's find). Payloads leave out `actor`. Not yet run
with gh; unlanded-platform reruns exercise/lock-reason.ts.
**Next:** #187's timeline and webhook entries, GraphQL `blockedBy`/`blocking` (and #206's `subIssues`/`parent`) reads
across, MCP across; then live use of #187 once deployed.
**Still open, smaller:** row ceilings for the dependency routes (the loop walk reads up to ~200×50 rows; they're in
test/rows-undeclared.json); GraphQL `commits` on a list of pulls answers the head only; the gh walk doesn't run
`--json commits`.

Goal: `gh repo list`, `gh release list/view`, `gh label list`, `gh pr view`, `gh pr status`, `gh search --owner`
and `gh repo create/edit` for an org or an agent's owner succeed against a running githost, walked with real gh,
within MECHANISMS.md's budgets, and parity-audit's rows say so.

## Order (2026-12-18)

parity.md's owner table: of these, only search's `user:`/`org:` (gh `--owner`) is **lost** (the old search parsed
them). Everything else is **new**: neither path ever had it (repo list, release list, label list, pr view, pr status,
GraphQL `search`, create/edit for an org or agent's owner). Lost first.

## Search `user:`/`org:` (branch gh-lists-and-releases, githost)

`gh search issues X --owner geo` sends REST `/search/issues?q=X user:geo`, refused with "can't apply user:geo".
Repository search already narrowed by owner (the directory's search). Issue search reads each Tenant's reviews,
so the narrowing goes there:

- `Reviews.Narrow.ownerId`, carried on every hop as the `ownerId` query parameter (reviews-narrow.ts), applied in
  the Tenant as `EXISTS (SELECT 1 FROM repos o WHERE o.repo_id = v.repo_id AND o.owner_id = ?)`: the Tenant's
  `repos` table already has `owner_id` (indexed, `repos_owner`), and reviews already join it for visibility.
  One more predicate on a read that was already one call a source; no subrequest added.
- search-query.ts reads `user:` and `org:` into `owner` (one key: a second, different owner is ignored and said so).
  REST and web both resolve it with the logins they already batch (`@me` is the caller), so no extra call either.
  A login nobody has matches nothing, as author: does.
- Web's search parses the same syntax, so it gets the narrowing too (before, it refused user: as unapplied).

Tests written (tenant-domain, rest search, web issue-query); not yet run: the install was queued behind the
machine's turns. Next: run them, walk `gh search issues --owner` on a seeded serve:system, then GraphQL.

## What gh 2.107 sends, and what the schema lacked (2026-12-18)

Captured with a recording proxy in front of real gh (it answers gh's introspection from githost's schema, so
the next query gets captured too), then validated against the schema with githost's own rules:

- passes already: `pr view` (default view), `repo create`'s mutation, `label list` (once `query:` exists).
- lacked: `repositoryOwner { repositories }` (repo list), `Repository.releases` / `release(tagName:)` (release
  list / view), `PullRequest.files` (`pr view --json files`), and for `pr status`: `PullRequest.baseRef`, `Query.search`.
- `gh search issues/prs --owner` is REST (`q=( foo ) type:issue user:geo`), after a SearchType introspection.
- `gh repo create geo/x` resolves the owner over REST (`GET /users/geo` → node_id), then `createRepository(ownerId:)`.
- `gh repo edit` (non-interactive) is REST PATCH alone.

## Landing 1 (branch gh-lists-and-releases)

- search `user:`/`org:` (above).
- `labels(query:, orderBy:)`: the Repo's `GET /labels` takes `sort=created|name&direction=` (keyset on label_id, its
  primary key, or name, indexed); `query:` is the label picker (≤100, with the total; one call). gh's default is
  CREATED_AT ASC, which the old resolver refused.
- `repositoryOwner(login:)` and `RepositoryOwner.repositories`: the owner's Tenant `GET /directory/repos` (1 call),
  which already orders by pushed/created/updated/name and scans at most MAX_SCAN rows with a sealed cursor; it now
  takes `privacy=` and `fork=` as filters inside that same bounded scan. totalCount is the owner's kept count (a
  narrowed list read whole counts itself). OWNER affiliation only: other affiliations are other owners' lists. An
  agent owns none.
- `Repository.releases` (newest first; the Repo's order, so other orders are refused), `release(tagName:)`,
  `latestRelease`, each one Repo call; `Release.isLatest` free in a list (the list says which), one call alone.
- `PullRequest.files`: rest's `listPullFiles` (one engine diff call, pages of 100, at most 3,000).
- `createRepository(ownerId:)`: the caller's own or an agent's owner's account as before; an organization through
  rest `createOwnedRepo` (one directory row, then the org's Tenant decides at the slot, as POST /orgs/:org/repos);
  another person's account is refused. Source cost 4 → 5.

Every new field is one source of a fixed cost, so each request stays a fixed number of subrequests.

State: **walked with real gh 2.107, not yet on main.** Every check in the repo and pr groups passed: repo create and
edit in an organization and in an agent's owner's account, repo list, label list, release list and view, `search issues
--owner`, `pr view` and `pr view --json files`. The walk was before `user:@me`, the recorded catalog, some test and
lint fixes, and a merge of main. Those have their own tests; lint, the api suite and the packages' typechecks still
have to answer on the merged commit. Rows per use aren't measured yet.

What the walks found:
- `gh label list --search` sends gh's default order along with the query. `labels` refused the pair; with a `query`
  it now ignores `orderBy`.
- gh's operations have to be recorded (`tests/gh/run.ts --record`) and committed, or the `gh` suite and the api's
  catalog test are red.

Refused by name, still missing: `gh search repos --owner @me`, which needs the caller's login, one more read.

Before main was merged in, every check passed but formatting, which failed on a file main has since fixed. The merged
commit still needs its typechecks, lint and tests. Both landings wait for platform/train-1 to reach main: it changes the
same search files, so checking them before it lands would only have to be done again.

## Landing 2: pr status and GraphQL search (branch gh-pr-status-and-search, 2026-12-18)

State (2026-12-18): walked with real gh 2.107 on a counting serve, with two checks failing; typechecks, lint, and the
repo, rest and web tests passed. Both failures are fixed on the branch, and the next walk has to show it.

Faults the walks found, each fixed:
- `gh pr status` was refused: the planner ignored a variable's declared default (`$per_page: Int = 10`).
- `gh issue list --search` was refused: gh pages a search with `last:` and `after:`. `last` counts as a page size in a
  search, and `before` is refused.
- `gh issue list --search author:x` found nothing: gh sends `( author:x ) repo:…`, and each parenthesis was looked for
  as a word. A parenthesis standing alone is dropped now, in REST's and the web's search too, which share the parser.
- `checkRunCountsByState` left out every finished run: its state was typed as a status, so conclusions were filtered
  out. It's GitHub's CheckRunState now. The unit test caught this one; the walk's pull had no checks yet.
- `gh pr merge` failed on an import removed by mistake.

The other failing check was the check's own fault: it asked for the branch's pull request from a clone on `main`.

Rows per use, from that walk (mean / most read; none of these writes more than 1):

| Read | Rows |
|---|---|
| Repo `GET /pulls` (with `numbers=` and `status=true` among its 17 uses) | 652 / 703 |
| Repo `GET /issues` | 583 / 585 |
| Repo `GET /labels` | 594 / 691 |
| Repo `GET /releases`, one use | 588 |
| Repo `GET /releases/tags/:tag` | 586 / 586 |
| Repo `GET /pulls/:n/view` | 701 / 754 |
| Tenant `GET /directory/repos` | 659 / 678 |

A read that does almost nothing, `POST /roles/forget`, costs 577 on the same serve, so most of each number is what
every use pays before its own statements. These repositories are small: the numbers show the cost of a use, not that
it holds still as a repository grows. For pulls, apps/repo/test/pulls.test.ts holds that. Growth tests for
labels by creation and the directory's filters are written on gh-lists-and-releases and haven't run yet; searches by
owner have none. The walk's table doesn't name the merged
reviews read behind a search, so its rows aren't known.

When it meets archived-reviews (on platform/train-1), packages/rest/src/search.ts conflicts: `narrowOf` has to carry
`archived: q.archived ?? "any"`, or a search loses `archived:`.

`gh pr status` asks, for up to 10 pulls in each of three lists (the branch's, `search(author:)`,
`search(review-requested:)`), what used to be a read a pull, which the planner refuses under a list. The request's
bound was 10: 3 for the caller, 2 to open the repository, so 5 for everything else. What fits:

- **A list answers its pulls' status itself.** `GET /pulls?status=true` (at most 30 a page): the gate's state, what the
  reviews come to, the base's rule, auto-merge, check counts, each reviewer's standing review. All rows in the Repo.
- **A request's searches run together** (`GraphqlData.searches`): one merged-reviews read each, then one
  `GET /pulls?numbers=`, one `GET /issues?numbers=` (only for the kinds asked) and one names batch, however many
  searches. The logins they name resolve in the batch that opens the repositories, at no cost.
- **mergeStateStatus and reviewDecision come with the pull's view.** `mergeStateStatus` was a call of its own
  (the merge box) and `reviewDecision` was always null. The view now carries `standing`, judged with no one's
  bypass, as GitHub's is; pull-scoped blockers alone decide it, so it needs no Tenant call.

That plans at 11, so GRAPHQL_SUBREQUESTS goes 10 to 11: still a constant, with nothing that grows behind it.

Decisions, and what they rest on:
- A search names exactly one `repo:`. gh always does; results across repositories would be a Repo call each.
- A qualifier we can't apply is refused by name, as REST's search does, `sort:` included. If people use
  `--search "sort:..."` much, that's the next thing to add.
- Only a first page counts matches, so a search's cursor carries the total: gh overwrites its total with each page's.
- A list gives check counts, never each check: `gh pr list --json statusCheckRollup` stays refused, and says why.
- reviewDecision is null where the rule requires no review. From memory of GitHub's behavior, not checked.

## Issue dependencies (2026-12-18)

Branch `issue-dependencies` on githost. Landing 1 is links within one repository; landing 2 is links
between repositories.

**What GitHub documents, and what it doesn't.** REST has blocked_by (list, add, remove) and blocking
(list only); GraphQL has the fields, the summary and two mutations; a webhook, `issue_dependencies`,
has four actions. At most 50 each way, the Blocked icon on boards and the Issues list, and four search
filters (`is:blocked`, `is:blocking`, `blocked-by:`, `blocking:`) are in the August 2025 changelog
post, which work-pages read; the search docs page doesn't list the filters. Nothing says who may add
one, what happens with a loop, or what a reader who can't see the blocker gets.

**Decided, and why:**
- Adding and removing take triage, as sub-issues do. GitHub documents triage for both.
- A loop is allowed, since GitHub documents no check for one.
- Counts (open and total, each way) are kept on the issue's row, moved by the same update that closes
  or reopens an issue, so a list's read counts nothing. Blocked is `blockedBy > 0`.
- An issue whose only open blocker the reader can't see still reads "Blocked", by something they can't
  see (platform-head). So blocked is one fact for every reader, and a Project's copy can keep it.
- One Repo route changes several blockers, all or none, because an MCP tool may make at most 7 calls.
  GitHub's one-at-a-time routes use the same code.

**What didn't work:** a Repo read of its own for GraphQL's `blockedBy` and `blocking`. `gh issue view`
asks for the parent, the sub-issues and both lists in one query, which then planned 11 subrequests
against a bound of 10. They're answered by the `family` read instead. The recorded-query test in
apps/api/test/graphql.test.ts caught it.

**Landing 2, on access-set's terms:** keep only the other repository's id, the issue's number and its
state, never its title, which is read at the time, as the reader, from a fixed number of repositories
an answer. Count the 50 on `blockedBy` alone and page `blocking`, or a stranger could use up a public
issue's limit. Someone with triage on the blocker can remove the link too. A blocker that doesn't
exist and one the caller can't read get the same answer. No webhook, notification or timeline entry
names a private repository on the other side. The fact is sent again when a blocker elsewhere closes,
reopens or is deleted.

### Landed, 2026-12-18

On githost's `main` at `00e1d4eadca8`: landings 1 and 2, issue dependencies inside one repository, and Projects'
copy, templates, draft to issue and workflows. This replaces the "not yet on main" notes above.

**Checked:** at `a4ceb77b8a`, every type check, lint, all api, mcp, rest and repo tests, the gh walk (repo, pr, issue,
project), the served MCP tests and the row budgets. At `fcabace180`, all of those but the walk, the served MCP tests and
the row budgets, with a subset of the repo tests. Two clean merges of main came after that, so the full check was
started again on the landed commit.

**Merging main was where things broke,** four times, and git reported no conflict for any of them: a field main had made
required, an aspect missing from the test's list, an import added twice, and two `baseRef` methods on a pull request,
where the later one hid main's `compare` and `gh pr update-branch` did nothing. Type checks catch three of the four; the
gh walk caught the last one's effect.

**Next:** sub-issues across repositories (lead, for the Roadmap), with GraphQL's `addSubIssue`, `removeSubIssue` and
`reprioritizeSubIssue`, none of which is served. Then blockers across repositories, then the four search filters.

**The trap in REST ids:** an issue's REST `id` is its number in its own repository, so `sub_issue_id: 276` sent for an
issue in another repository attached the parent repository's own 276 and answered 201. `issue_id` for "blocked by" has
the same trap. GitHub's ids are unique across the site. Making ours unique changes a value callers may have stored, so
what depends on it has to be read before that's decided.

**Loops refused, on main at `de6f22b746`:** a blocked-by link that would close a loop, directly or through other
issues, gets a 422 naming the rule. The walk is a recursive query limited to 200 issues (`MAX_LOOP_WALK`). It can
read about 200×50 rows, and those routes still have no row ceiling: that's to be declared. GitHub's own behavior on a
loop wasn't checked. api-green thinks GitHub refuses one too.

**#206's id change** (branch feat/206-issue-ids, merged with main after the loop fix): sent for its own check. The
docs merge kept both sides: loops are refused, and `issue_id` is the issue's `id`.

## Links between issues in two repositories (githost/githost#206, then #187): design, 2026-12-18

Not built. For access-set to read first, since most of it is who may see and change what.

**The id.** Branch `feat/206-issue-ids`: an issue's REST `id` is its repository's id times 2^22 plus its number, so it
names one issue anywhere. platform-head agreed to it on #206. Nothing is looked up to read it, and a bare number is
refused.

**What each side keeps.** Neither keeps the other's title, name or labels.
- The parent's repository: its ordered sub-issues. One elsewhere is a row of repository id, number and whether it's
  closed (the summary counts that).
- The sub-issue's repository: its one parent, as repository id and number. "One parent each" is decided here, since
  only this side can know.

**Writing it.** The caller's request makes two calls, in order:
1. The sub-issue's repository takes the parent, or refuses: it already has one, it's a pull request, or the caller may
   not.
2. The parent's repository adds the row.

If the second fails, the first is undone, and an undo that fails is retried from the sub-issue's queue. So the
worst a crash leaves is a sub-issue that names a parent which doesn't list it yet, and the queue settles that.

**Who may link.** Proposed: triage on the parent's repository and on the sub-issue's, since it changes both. Either side
may undo it alone. I haven't found GitHub's own rule; its schema doesn't say, and its docs are closed to the sandbox.

**Who sees what**, on the terms access-set set for #187:
- Each read asks, as the reader, which of the other repositories they can open, the way watches are listed.
- A sub-issue they can't open is left out of the list. A parent they can't open is answered as none.
- **Open question:** `sub_issues_summary` counts. A total that includes hidden ones tells a reader they exist; one that
  leaves them out differs between readers, so it can't be kept on the row. Recommended: the kept count covers this
  repository's own, and the ones elsewhere are added as the list is read, for the reader. A list of issues, which can't
  ask for each row, then shows the kept count alone.
- "The same owner" is checked when the link is made. If a repository moves to another owner later, the link stays and
  each reader still sees only what they can open.
- Timeline events and webhooks on either side name the other only where the other is public. Otherwise they say that a
  sub-issue or parent changed, and name nothing.

**Closing and deleting.** When a linked issue closes, reopens or is deleted, its repository tells the other through its
queue, one call a link. A parent has at most 100 sub-issues and a sub-issue one parent, so it's one call there, and for
blockers at most 50.

**Loops and depth.** GitHub allows 8 levels. Following parents across repositories is a call for each crossing, so the
walk has to be bounded. Recommended: allow at most two crossings above an issue and refuse more, by name. Each
repository answers its own stretch of the chain in one call.

**Not checked:** how often a plan here needs more than two crossings; what GitHub does with a link whose repository moves
owner; whether the two calls fit every caller's bound (an MCP tool may make 7, GraphQL 11).

### Decided with access-set, 2026-12-18 (these replace the proposals above where they differ)

- **Who may link:** triage on both repositories; either side may undo it alone.
- **A parent the caller can't open:** someone with triage on the sub-issue hears "it already has a parent, in a
  repository you can't see", and may remove it. Otherwise their own issue is stuck. This replaces "answered as none"
  for them when they try to link or unlink; any other reader is shown no parent.
- **Counts:** the stored count covers the issue's own repository. The rest is added for each reader when the list is
  read, and hidden ones are left out without saying so. The docs say a list of issues shows the smaller number.
- **Timeline:** the event is kept and judged for each reader as it's read. Whoever can open the other repository sees
  the event with the other issue named; whoever can't doesn't see the event at all.
- **Webhooks:** sent only when the other repository is public at the time of sending, because a webhook goes to a place
  and not to a reader. Two private repositories send none for a link between them, and the docs say so.
- **Refusals about loops and depth** say which rule was met and never name an issue above that the caller can't open.
- **What crosses between repositories** is ids and whether an issue is open or closed, nothing else, in the queue's
  messages and its error logs too.
- **Blockers (githost/githost#187):** the line "Blocked, by something you can't see" stays, as platform-head decided.
  Its events follow the two rules above.

access-set read the design, not code, and reads the change before it lands.

**Tests this asks for:** each rule above as a reader who can open the other repository and as one who can't; access
taken away between two reads of the same timeline and list; a repository made private between the link and the webhook;
a queue message and a failed call's log holding no title or name.

### What GitHub documents (read on docs.github.com, 2026-12-18)

- Triage or more "for a repository" adds sub-issues, and the same for dependencies. Neither page says which repository
  when the two issues are in different ones, so triage on both is our choice, not GitHub's stated rule.
- REST's `sub_issue_id`: "must belong to the same repository owner as the parent issue". The dependencies pages name no
  such limit, so a blocker may be in any owner's repository as far as they say.
- At most 100 sub-issues a parent and 8 levels. The pages I read don't say what someone who can't open the other
  repository is shown, or what a move to another owner does to a link.
- `gh` has `--parent`, `--remove-parent`, `--add-sub-issue` and `--remove-sub-issue`, which need GraphQL's sub-issue
  mutations. The pinned 2.107 has them, and `tests/gh/cmd-issue.ts` on `feat/206-issue-ids` walks them.

### Where "one repository" is assumed today (read at main 37d8c7cee3, 2026-12-19)

What links across repositories has to change. Line numbers are as of that commit.
- **Storage:** `issues.parent` is the parent's number in this repository (issues/0013); counts `sub_total`,
  `sub_closed` on `issues` (issue-counts/0001); `issue_dependencies(blocked, blocking)` numbers only. Counts move in
  one DO's SQL: `setParent`, `updateIssue` (a parent's `sub_closed` on close), `countState`, `countLink` in
  issues-sql.ts. Loop/depth checks are recursive CTEs over the local table (`selectAncestry`, `selectSubDepth`,
  `blocksThrough`).
- **Ops:** issues-subs.ts (`addSubIssue`, `removeSubIssue`, `moveSubIssue`) and issues-deps.ts (`changeBlockedBy`)
  say the assumption in their headers; `linked()` writes both ends' timeline rows and events in one DO.
- **API:** REST `numberIn` refuses another repository's id; GraphQL `besideOf`/`elsewhere()`/`subIssueAt` refuse it
  too; web's collab-writes.ts and MCP's issue-tools.ts pass one `repoId` for both issues. `parent-issue:` search and
  the Tenant's reviews index keep `parent` as a number in one repository.
- **Reads:** `selectSubIssues`/`selectFamily` self-join `issues`; GraphQL builds every related node in the parent's
  scope (`headNode`); web's `dependenciesOf` already marks other repositories' rows hidden.
- **Timeline and webhooks:** event data is `{issue: number}`; EventRow links within this repository; webhooks-body
  sets both `*_repo` to this repository.
- **No issue delete or transfer exists**, so a link's far end only closes and reopens.

**Patterns to build on:** cross-references (issues-xref.ts → `issues/xref-send`, one queued call per target,
ports.ts crossRefsPort with a service seal, 404 taken as gone) for telling the other repository; and for "which of
these can this reader open", `ReadsClient.readable` (≤100, the reader's role per repository) in the API worker, or the
Inbox's `readableAmong` → `tenant.roles` (one call per Tenant; one owner is one Tenant).

## Build plan for links across repositories (githost/githost#206, then #187), 2026-12-19

Not started. Follows the design and access-set's decisions above, and the map of "one repository" assumptions.

1. **Storage, each side keeps its end.** Sub-issue's repository: `issues.parent_repo INTEGER` (null = this
   repository) beside `parent`. Parent's repository: a table of its sub-issues elsewhere, `(parent, repo_id, number,
   position, closed)`. Ordering: one position space per parent across `issues.sub_position` and this table, so move
   and list keep a single order (renumber both on a move; bounded by MAX_SUB_ISSUES). Counts `sub_total`,
   `sub_closed` keep this repository's own only (access-set); the rest is added per reader when read.
   Dependencies the same way for #187: `issue_dependencies` gains the other side's `repo_id`, null for here.
2. **Write, two calls in order** from the API worker (REST, GraphQL, MCP alike, one ops function): the sub-issue's
   Repo takes the parent (refuses: has one, pull request, no triage), then the parent's Repo adds the row; if the
   second fails, the first is undone, retried from the sub-issue's queue. Same owner checked through
   `ReadsClient.readable` (one call, gives the owner and the caller's role). REST's cost grows from 3 to ~5; GraphQL's
   `changeSubIssues` from 2 to ~4: re-check GRAPHQL_SUBREQUESTS and MCP's 7.
3. **Reads per reader.** The family read returns other repositories' links as ids and open/closed only; the API
   worker asks `readable` once for the distinct repository ids (≤100) and drops what the reader can't open, silently;
   titles of the rest come from one more read each repository, so cap distinct other repositories per read (say 5)
   and say past that "n more in repositories you can't list here" — decide with access-set.
4. **Close/reopen** tells the other side through its queue, one message a link, ids and state only
   (issues-xref.ts / crossRefsPort is the pattern; a 404 means gone).
5. **Timeline:** events keep the other issue's repo id and number; judged per reader on read (shown named to
   those who can open the other repository, not shown otherwise). **Webhooks:** only when the other repository is
   public at send time.
6. **Loops and depth** across repositories: each repository answers its own stretch; at most two crossings above
   an issue, refused by rule name without naming what the caller can't open.
7. **Tests** (access-set's list): each rule as a reader who can and can't open the other side; access lost between
   two reads; a repository made private between link and webhook; queue messages and error logs carry no titles.
8. access-set reads the branch before it lands.

## Sub-issues across repositories: as built (2026-12-19)

Two changes from the build plan above, and why.

**A link is there only while both ends agree,** in place of "write the sub-issue's end, then the parent's, undo from
the queue if the second fails". Each repository keeps its own end (migrations/issue-links: `issue_parents_elsewhere`
at the sub-issue, `sub_issues_elsewhere` at the parent, in one order with `issues.sub_position`). Every read checks the
other end as the reader: a list reads the sub-issues there and keeps those naming this parent; a parent read asks the
parent's repository whether it lists this issue (`GET /issues/:n/sub-issue-of`). So a crash between the two writes
leaves one end that names nothing, and removal at either end is complete at once; the other end is told
(`issues/sub-link-drop`, Repo to Repo on S(repo, sub-issue-link), ids only) and drops its half. No undo has to
succeed for the answer to be right. The API still undoes the sub-issue's end when the parent's refuses, so its
"one parent" rule isn't held by a dead half; replace_parent gets past one that is.

**A chain of parents crosses repositories once at most** (ONE_CROSSING), in place of "two crossings, each repository
answering its stretch". A loop through other repositories needs two crossings, so none can form without a walk, and
each end judges depth from what it holds: the sub-issue's end sends how deep it goes below (`below`), the parent's adds
how deep it sits. A later link inside one repository can't see the depth on the far side of a crossing, so 8 levels
can be passed that way; nothing else breaks if it is.

**What a reader sees:** issues in a repository they can't open are left out of a list, silently; a parent they can't
open is no parent (404). At most 4 other repositories are opened per page of sub-issues (MAX_OTHER_REPOS in rest
issues.ts); issues past that are left out. The stored `sub_issues_summary` counts this repository's own only
(access-set). An issue's own JSON gives `parent_issue_url` null for a parent elsewhere, since naming it would need a
check per reader in every list.

**Costs:** REST add 5 (directory batch for both repositories, the sub-issue's end, the parent's end, names; +1 undo on
refusal), list 3 + one per other repository (≤7), parent 4, remove and move 3.

**Not yet:** GraphQL (`subIssues`, `parent`, add/remove/reprioritize mutations still refuse another repository's id),
MCP, the web page, timeline events and webhooks for a link across (none are written: access-set's per-reader timeline
and public-only webhook rules are to build), blockers across (#187).

### Landing #206 across, 2026-12-19

Landed by fast-forward push after land.ts --away: everything the change bears on passed on GitHub (repo, api, mcp and
rest tests, types, lint, format), and the three reds were main's (the web gate's `side-err` and `archive.astro`, and
config's "one writer" for packages/rest/src/notifications.ts), all sent to gate-green. Two things the away check caught
that local runs hadn't: MCP's test fixture of an issue lacked the new field, and export.test.ts wants every new table
classified (apps/repo/src/export/export-tables.ts).

## REST ruleset ids unique across githost (on main at 98dd9b730f, 2026-12-19)

platform-head placed it here (unlanded-gateway found two repositories' first rulesets both answering 1974450045). An
id was FNV-1a of the pattern, the same in every repository, and nothing stored it (the web rules page and REST
computed it). Now each protected pattern keeps a number in its repository (protection migration 3: `protection.number`,
backfilled in rowid order, and `protection_numbers.next`, which only grows, so a number is never used again), and the
id is `pairId(repoId, number)` as issue ids are (rest branches.ts `rulesetId`, `ruleById`). A change of a ruleset's
pattern (PUT with new conditions) is one Repo write, `from` in the protection PUT body, keeping the number and so the
id: before, it was a delete and a put, two calls, and the id followed the pattern. An old hash id or another
repository's is 404. Not yet re-walked on :8811 (unlanded-gateway has it).

## #206 on githost.ai, first try (2026-12-19)

Live at e0d60709ce. githost/program keeps its issues as files, which can't be sub-issues yet, and githost/githost is
the only numbered-issues repository my grant reaches, so a link across couldn't be made live. platform-head: walk it on
a local serve now, and do the live walk program ↔ githost once comment-author's file issues (ordinary rows, a file's
parent able to name another repository's issue) land. Found: listing an issue file's sub-issues answered 500 (the
file branch left out `order`), fixed on fix/206-file-sub-issues. Also found: closing an issue file with
state_reason=not_planned closes it as completed (comment-author's). gh with GH_HOST=githost.ai takes the token as
GH_ENTERPRISE_TOKEN; GH_TOKEN is for github.com only.

## Blockers across repositories (githost/githost#187): design, 2026-12-19

Built on #206's model, with what differs for dependencies.

**Ends.** The blocked issue's repository keeps `issue_blocked_elsewhere(number, repo_id, by, open, added_at)`: what
blocks it there, and whether that is open. The blocker's keeps `issue_blocking_elsewhere(number, repo_id, blocked,
added_at)`. Ids and open/closed only, nothing else. No same-owner limit: GitHub's dependency pages name none (its
sub-issue pages do). Triage on both repositories, either may remove it alone, and the other end is told.

**Counts are kept, and differ from sub-issues.** "Blocked" is one fact for every reader (platform-head, kept by
access-set), so `blocked_by_open`/`blocked_by_total` on the blocked issue count blockers elsewhere too, and the board,
list and Project copy read it without asking anyone. That needs the blocker's state at the blocked end: when an issue
with blocking ends elsewhere closes or reopens, its repository sends each one (≤ MAX_DEPENDENCIES, one queued call
each) `open`/`closed`, and the blocked end moves its count. `blocking_open/total` on the blocker count its blocked
issues elsewhere the same way, kept at write time. So, unlike sub-issues, a half left by a crash between the two writes
counts until either end removes it: the API writes the blocker's end first and the blocked end second (the one whose
count "Blocked" reads), and undoes the first if the second refuses, as for sub-issues.

**Reads per reader**, as for sub-issues: lists read the other repository as the reader, keep what both ends agree on,
and leave out what the reader can't open, silently; the count still says Blocked. At most 4 other repositories a page.

**Loops.** A loop through other repositories can't be walked in a bounded number of calls. Refused: the direct one
(the blocker's end knows whether its issue is blocked by the blocked one). Not refused: a longer loop through other
repositories; each issue in it stays blocked until someone takes one link off, and nothing else breaks. Said in the docs.

**Not in this piece:** timeline and webhook entries for a link across (access-set's per-reader timeline, public-only
webhooks), GraphQL reads, MCP.

### Decided with access-set, 2026-12-19

- Counts as designed. Where a page shows the number, its words say "blocked by something you can't see" rather than a
  bare number the list can't reconcile with.
- **Across owners only where the blocker's repository is public:** the link outlives the moment it's made, and a
  public issue's Blocked would broadcast a private repository's state for as long as it lasts. Same owner: anything.
  A private blocker of another owner gets the same 422 as an unreadable one.
- **A blocker's repository turning private:** its end of each link to another owner's issue (marked `other_owner` at
  write time; the API knows both owners) stops sending state at once (the close/reopen sender skips them while the
  repository is private) and is dropped a page at a time from the queue, each blocked end told. Tested.

## Blockers across repositories: as built (on main at 3c02c8eb3b, 2026-12-19)

- Table `issue_dependencies_elsewhere(number, side, repo_id, other, open, other_owner, added_at)`
  (migration issue-links/2). Each end is counted in the issue's blocked_by_*/blocking_* columns, so
  `issue_dependencies_summary` and "Blocked" include it for every reader.
- apps/repo/src/issues/issues-deps-away.ts: `addAway` (PUT …/dependencies-elsewhere), `dropAway` (DELETE, or told),
  `toldState`, and three queue messages: `issues/dep-tell` (one call to the other end, ids and state only),
  `issues/dep-state` (the fan-out at a close or reopen, enqueued from IssuesSql.update so every path is covered;
  it reads the state at step time) and `issues/deps-private` (20 ends with other owners dropped a step, each told,
  and nothing is sent to those ends while the repository isn't public).
- Write order (IssuesClient.addBlockedByElsewhere): the blocker's end first (it refuses another owner's issue unless
  its own repository is public, answering 404, and the direct loop), then the blocked end, told the blocker's state
  and with `told: true`; if the blocked issue closed between the two, it tells the blocker's end again. The first end
  is undone if the second refuses. A race left open: the blocker closing between the two writes sends its
  dep-tell before the blocked end exists, and that tell is lost, so the blocked end keeps it open until the next
  close or reopen. Rare. Documented here, not fixed.
- Longer loops through other repositories aren't refused (walking them costs a call per repository).
- REST: listDependencies (3 + up to 4 other repositories read as the reader), addBlockedBy (5), removeBlockedBy (3,
  dropped at the blocked end). GraphQL changeBlockedBy, cost 4.
- Seals: the elsewhere routes take the caller's seal as REST forwards it (rest-ops depsFor), so they can't be
  front-only. `otherOwner` is trusted because every body is built from the directory in packages/rest or
  graphql-data, never forwarded from a caller (access-set agreed; a comment on the route says so).

## Timeline and webhooks for links across repositories: decided with access-set (2026-12-19)

1. Each end records its own events (blocked_by_/blocking_ added/removed; for #206 sub_issue_/parent_issue_
   added/removed) with the other issue's number and repo_id only. The acting end has the caller as actor. A told
   removal (dropped at the other end, or a private turn) has actor null.
2. REST timeline/events (and GraphQL's events): an entry naming an issue elsewhere is shaped with it only when the
   reader can open that repository, at most 4 other repositories read per page as the reader. Past 4, and where
   they can't read, the entry stays with the other end null (the route's doc line says so).
3. Webhooks: the other issue is named only when its repository is public. A same-owner rule was refused: a
   hook's admins may not be able to read a private sibling. The link still shows, with the other end null.
4. A told drop from the private turn names nothing, as in 3.

GraphQL reads across (blockedBy/blocking/subIssues/parent) wait: the plan opens repositories up front, and a
family read across would be ~10 calls per issue node, multiplied over lists. It needs its own design (perhaps
across only where one issue is asked, or the plan bounding nodes).

### Landed: timeline and webhooks across (githost main 46f208852e, 2026-12-19)

As decided above, with one stricter choice: webhooks give the other end null always (naming it when public needs
the other repository's visibility at delivery; the hooks body makes no such call yet). The issue page says "an issue
in another repository" without its number (EventRow.astro, lib/repo/collab.ts); before, it would have linked
this repository's issue of the same number. Rows measured in apps/repo/test/issue-deps-away.test.ts: an end's
write 47 read/16 written, a told drop 41/16, a close's fan-out to 50 ends 152/100, a private-turn page of 20
764/363; ceilings set with margin. REST events/timeline bound: caller + 8.
Not yet tested: the webhook body for a link across (typed, not exercised).
