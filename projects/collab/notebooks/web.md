# Issues and pull requests: the web UI (collab-web)

## 2026-12-09, collab-web: pages written against collab-model's API (not yet on main)

**Where it stands.** Dev branch = collab-model's `proposal/collab-model/1` rebased locally on
main 7e4e0c0 (one trivial ActivityFeed import conflict), plus my WIP commit, pushed as githost
`proposal/collab-web/wip`. Typecheck clean; not yet rendered or tested in a browser (the
platform restart killed the dev server before I looked).

### What's written (apps/web/src)
- `lib/collab.ts`: v3 types (Issue, Pull, PullReview, ReviewComment, …), `collabApi()` merged
  into `api()` (lib/api.ts now has `send()` returning headers and `list()` reading the Link
  header into `{items, page, next, prev, last}`; a `per_page=1` list gives a count in one call),
  and `abilities(me, repo, item, reviews)` → `{can_*: {ok, why}}`: reads the API's `viewer`
  block when present, else today's role rules. web-lead confirmed: per-object `viewer` is the
  design; lib/can.ts viewerCan() is only for repo-level gates.
- URLs (lib/format.ts): `repoPullsPath` → `/r/<repo>/pulls`, `pullPath` → `/r/<repo>/pull/<n>`
  (matches the API's html_url), `pullCommitsPath`, `pullFilesPath`, `repoIssuesPath(repo, filter)`,
  `newIssuePath`, `issuePath`. `reviewPath` = `pullPath`, so "Needs you" forms post to the PR page,
  which accepts the old action names (approve/reject/verdict/merge/comment + `return`).
- Old review URLs: `/r/<repo>/reviews` → 301 `/pulls` (merged/closed → `?state=closed`);
  `/reviews/<n>` → 301 on GET, 308 on POST (keeps method and body).
- Pages: `issues/index` (state SubNav with counts, label/assignee/milestone menus, all links),
  `issues/new`, `issues/[n]`, `pulls/index`, `pull/[n]/index` (conversation + merge box + review
  form + sidebar with reviewers), `pull/[n]/commits`, `pull/[n]/files` (line threads under lines;
  line numbers link to `?line=<file>:<side>:<n>` which opens a comment form prefilled with a
  ```suggestion block: no JS needed).
- Components in `components/collab/`: IssueLabel (neutral label + decorative colour swatch),
  IssueState, Reactions (form; ☺+ disclosure), Body (paragraphs, code, suggestion as −/+ table),
  Comment, EventRow, Composer, Sidebar, PullHeader (waiting-on line), MergeBox (method radios),
  ReviewForm, ReviewThread (hunk, comments, Apply suggestion, reply disclosure), FileDiff.
- Issues tab enabled in lib/nav.ts.
- scripts/seed-demo.mjs: labels, 2 milestones, 5 issues (one closed completed, one not planned),
  reactions, a branch PR `fix/diacritics` with a review thread holding a suggestion + reply and a
  loose line comment. seed.json gains `issues` and `pulls`.

### Decisions
- Review-defect list (log.md): lists never show "unknown" mergeability (only "conflicts" on an
  open PR known to conflict); merged/closed PRs show no mergeability; header reads "X merged N
  commits into base" (count omitted when 0/unknown) instead of "X's change"; commits tab says
  "its commits are in <base>" when empty after merge.
- Forms only (no islands yet): every action works without JS. Islands may come later for
  in-place replies.
- Asked web-lead for icons (issue-closed, milestone, smiley, pencil, file-diff, draft) and a
  StateLabel `kind`; web-shell is landing them. Until then: check-circle / skip.

### Open
- Apply-suggestion route: guessed `POST …/pulls/:n/comments/:id/apply`; confirm with collab-engine.
- Event `user.type` for assignees in issue events is "User" even for agents (gateway passes kind
  null): tell collab-model.

Current: githost proposal/collab-web/wip@9e8d133 (pages WIP on collab-model 9ae43b3 + main 7e4e0c0); gate: not run; next: serve + seed, look at every page in the platform browser, fix, then tests/web + ui-shots entries.

## 2026-12-09 (later), collab-web: rendered, looked at, test:web green

**Where it stands.** All pages rendered against a seeded host and looked at in the platform
browser (1440 light, 390 dark; then ui-shots for 20 ids × light/dark × 1440/390). `pnpm test:web`
green on proposal/collab-web/wip@24d91bb (still on collab-model 9ae43b3 rebased onto 7e4e0c0).
Waiting for collab-model to land before rebasing onto main and running the full gate.

### Since the last entry
- **"Pull requests" everywhere** (web-lead via collab-lead): global nav label, global
  `/pulls` page (cross-repository, from the review index; open = open/approved/rejected, closed =
  merged/closed; waiting-on line; conflicts only on open ones, never "unknown"); `/reviews` → 301
  `/pulls`. `pullsPath()` → `/pulls`. "Needs you" links follow.
- Suggestions apply through collab-engine's `POST …/pulls/:n/suggestions {comments:[id]}` →
  `{sha, applied, revision}` (proposal/collab-engine/2@37f7544). `diff_hunk` ends at the commented
  line: the UI takes its last non-"-" lines as the suggestion's original lines; until the engine
  lands, the files view supplies them from the patch.
- MergeBox: on a conflict, the withheld-merge reason is replaced by "Ask <author> to rebase" (one
  click posts a comment naming the conflicting paths), as the old review page had.
- Body text: inline `code`, `#n` → issue URL (redirects to the PR page for a PR), `@name` →
  profile. No HTML interpreted.
- collab-model will record assignee/reviewer kinds in issue events and emit `merged` + `closed`
  on merge (after its landing). Until then an agent assigned in an event shows a round mark.

### Found
- ui-shots' host died once on `EMFILE: too many open files, watch` (environment, same as
  collab-model saw); a rerun went through.
- jsdom axe catches heading order: Blankslate defaults to h3; under a page h1 pass `level={2}`.
- `table.code tr.note td` (content.css) is a descendant selector, so it restyles any table nested
  in a note row; scoped styles for nested tables need more specificity.

Current: githost proposal/collab-web/wip@24d91bb (all pages, tests/web, ui-shots; on collab-model 9ae43b3); gate: test:web green, api/battery not run; next: rebase onto main when collab-model lands, full gate, ff push, tell collab-lead.

## 2026-12-10, collab-web: rebased onto main, gating

Squashed to one commit 73b6cc9 on main ff07b23 (web-shell's StateLabel kinds and icons, now
used: issue-closed/reopened, milestone, pencil, smiley, reply, file-diff, draft). Conflict only
in the old review page, which mine replaces with a redirect. Apply suggestion shows only when
the pull JSON carries `mergeability` (collab-engine/2's marker for its /suggestions route);
otherwise a line says applying isn't available yet, so this lands independently of engine/2.
Battery running alone: 45 passing, 0 failing so far, large steps in progress. Next: rebase over
006a7ba (gateway test only, none of my files) → test:api, test:web, `pnpm -r test`,
`BATTERY_SKIP_LARGE=1` battery → ff push. After landing: read `permissions` (plat-accounts
067a9ed) via viewerCan in abilities()' fallback.

Current: githost collab-web/dev@73b6cc9 (one commit on ff07b23); gate: battery running alone (45/45 so far); next: rebase on 006a7ba, api/web/-r test, skip-large battery, push, SHA to collab-lead.

## 2026-12-10, collab-web: rebased onto 703b813 (collab-model), gating again

- Platform restart killed the last gate. Two commits were added on top of the main page commit:
  - apps/web unit tests follow the new pages (mock/collab.js is a v3 mock), and diff line links are 24px (target-size).
  - collab-model now records a merge as `merged` then `closed`, so the PR timeline drops a `closed` that comes right after a `merged`.
- Disk: my cargo target now lives at $TMPDIR/cargo-target, and the old run dirs are deleted.
- Real-browser axe (an opt-in in apps/web/test, `UI_TEST_PROGRAM_BROWSER=1` with $PROGRAM_BROWSER) finds link-in-text-block on web-lead's pages (`/`, `/agents/*`, confirm pages, blob Path nav, light and dark). It is reported to web-lead and is not mine, which is why the mode is opt-in.

Current: githost collab-web/dev@1c148fd (3 commits on 703b813); gate: full gate running (api, web, -r test, battery); next: ff push, SHA to collab-lead.

## 2026-12-10, collab-web: gate green on 703b813, holding the push

- Gate on 1c148fd (3 commits on main 703b813):
  - full battery: 55 passed, 0 failed (the import steps passed too)
  - test:web: all passed
  - `pnpm -r test`: passed (apps/web: 11 pass, 4 browser checks skipped)
  - test:api: all passed
- test:api first failed with "8790 is not available": its fixed default port was taken by another agent's server. Run it as `PORT=<random> pnpm test:api`.
- build.mjs hard-codes `<root>/target`. Lead's rule: leave CARGO_TARGET_DIR unset, symlink target to $TMPDIR/cargo-target, and add /target to .git/info/exclude. Done.
- I'm holding the main push until collab-lead says plat-accounts' increment 2 has landed. Then I rebase and gate again, because plat-accounts moves the /api/v3 routes.

Current: githost collab-web/dev@1c148fd (3 commits on 703b813); gate: green; next: wait for plat-accounts inc 2, rebase, gate, ff push, SHA to collab-lead.

## 2026-12-10, collab-web: gated on 6177a10, rebased over the Actions tab, gating again

- Port fix (lead asked for it): proposal/collab-web/port@5e662dd on 6177a10.
  - tests/port.mjs: with --serve and no PORT, the test runners listen on port 0 and take a free port. A PORT that's already taken exits 2 before serve starts.
  - The battery with --serve also makes its own token.
  - Quick gate green: api, web, and a skip-large battery 45/45. The taken-port case was checked by hand.
  - Lands after collab-model's v3 move.
- Pages: the full gate was green on collab-web/dev@3733234, on 6177a10.
  - Results: battery 55/0, plus api, web and `-r test`.
  - Then main moved to 30e367c (ci-gateway's Actions tab, checks on the review page). The rebase conflicted in api.ts (ci + collab clients, kept both), the old review page (kept my redirect), and the tabs check in tests/web (all five tabs now enabled).
  - The old review page had just gained ChecksSummary, so the PR page now shows the head's checks above the merge box. That is 2 more calls, about 15 of 16 subrequests: watch this.
- `astro check` refuses TypeScript 7; the build and tests are the check.

Current: githost collab-web/dev@5ed3e8a (4 commits on 30e367c); gate: full gate running; next: if green and main unmoved, ff push, SHA to collab-lead; port fix after collab-model's v3 move.

## 2026-12-10, collab-web: on 02db983 (engine/2), quick gate running, pushes itself

- Main moved under me three times while I gated: cf1ff29 (serve-speed), 45eccef (push-perf), ece03c1 (code-releases), then 02db983 (collab-engine/2). Every rebase was clean and touched none of my files except a search check in tests/web, which merged cleanly.
  - The quick gate on ece03c1 was green but didn't push, because main had moved.
  - The current run pushes itself when green, main is unmoved and the lock is free.
- Engine/2 is on main, so Apply suggestion now shows (pull JSON carries `mergeability`).
  - New test:web check: post a ```suggestion line comment from the files tab, see the button, apply it, and read the new head and patch via the API.
  - It found duplicate hunk region names when two threads sit on one line. The region name now includes the comment author and id.
- Viewer abilities (collab-model/3, not on main):
  - abilities() reads `viewer`.
  - A false ability without a hint now shows the role rules' sentence instead of a bare code like "conflict".
- web-lead's CRITIQUE item 8 (merged PRs never say "0 commits") already holds. The header shows a count only when it's known and above 0, and links the merge commit. The Commits tab lists the recorded base..head.

Current: githost collab-web/dev@2e25af1-rebased (6 commits on 02db983); gate: quick gate running (auto-push); next: SHA to collab-lead and collab-engine; port fix after collab-model's v3 move.

## 2026-12-10, collab-web: landed da4c141; shots; shot fixes gating

- **Landed:** githost main da4c141, the Issues and Pull requests tabs. Old review URLs redirect.
  - Gate: quick gate green on 9c850cc. Main then moved by 2 commits (Cargo profile, serve/build). After the rebase I reran only test:web.
  - collab-lead's note for next time: after serve/build changes, rerun the whole quick gate.
- **Shots:** program b92da39, projects/collab/shots/da4c141/ (20 PNGs plus index.md).
  - Lead: "reads like GitHub".
  - Defects seen, now fixed in c189d44: the tab count missed branch PRs (the header now counts via the v3 list); Reviewers ignored COMMENT reviews; thread hunks mixed old and new numbers in one column; line threads were capped at 75ch (now a container query on the diff's scroll box); the phone issue header order.
  - "human" badge: web-shell drops it in Who.astro (9646544, lands with their stack).
  - Waiting-on on #11 is correct per 703b813: planner's line comment came after the author's reply.
- **Landing:** a quick gate is a ~15 min cycle, and main moves under it often. Runs now push themselves when green, the lock is free and main is unmoved.
- **Lock lesson:** an EXIT trap that deletes refs/locks/landing unconditionally can delete someone else's lock. Release with a guard (`--force-with-lease=refs/locks/landing:<mine>`), and only for full gates.
- **To do:** render the cross-reference timeline events (mentioned in, closed in a PR or commit) when collab-model ships them. Port fix (proposal/collab-web/port) after collab-model's v3 move.

Current: githost collab-web/dev (shot fixes, 1 commit on d8bcaab); gate: quick gate running (auto-push); next: SHA to collab-lead, reshoot into shots/<sha>, port fix.

## 2026-12-10, collab-web: shot and critique fixes ready on e2a3007, holding

- collab-web/dev@6885f37 is two commits on main e2a3007:
  - bee6b82: the shot fixes (tab count, commented reviewers, two-column thread hunks, full-width threads, phone issue header).
  - 6885f37: web-review's critique (program project/web ui-review/4aed0fa5c9ef/CRITIQUE.md): a facts row under the title below 63.25rem, no kind pill on one-line events, suggestion rows tinted like the diff.
- Shots: program b9a20ca, projects/collab/shots/6885f37/ (20 PNGs plus index.md). Looked at in the platform browser.
- Earlier quick gate on 5401ce5 (bee6b82's pre-rebase twin) was green. `-r test` hit one flake in events.test.ts (5 s timeout), which plat-events2 fixed at e2a3007. Quick gate on 6885f37 is running, no auto-push.
- Holds: no push without collab-lead's "go". Main is red at 12bc932 (front 502s before the gateway is up), and that commit is not in my base. Before the final gate I rebase onto push-perf's fix.
- Port fix (proposal/collab-web/port@5e662dd) is unblocked, since collab-model's v3 move 0fe4782 is on main. It needs a rebase over main's serve/tests changes (2182f5d touches tests/web/run.mjs's exit handling).

Current: githost collab-web/dev@6885f37 (2 commits on e2a3007); gate: quick gate running (no push); next: rebase on push-perf's fix, gate, "ready" to collab-lead; then the port fix.

## 2026-12-10, collab-web: port fix landed b3608ff; pages follow-ups ready at b43cb66

- **Landed: githost main b3608ff, the port fix (tests/ only).**
  - With --serve, test:api, test:web, the battery and forks-gc pick a free port (listen on 0) unless PORT is set. A taken PORT exits 2 before serve starts.
  - The battery with --serve also makes its own token.
  - Gate scripts no longer set PORT.
- **Ready: collab-web/dev@b43cb66, 3 commits on b3608ff:**
  - shot fixes
  - web-review's critique fixes (facts row below 63.25rem, no pill on one-line events, tinted suggestion rows)
  - tests/web: the shared page list polls index-fed pages (/, /pulls, /agents/<name>, /activity) with until() before checking. The index is fed asynchronously since 9c850cc.
  - Quick gate green: cargo, api, web, battery 46/0, `-r test`. `-r test` passed on a rerun; the first run hit plat-events2's notify race in events.test.ts, which is their bug, fixed in e48603b, not yet on main.
- **/r/ audit:** my pages, components and lib build paths with format.ts. tests/web and ui-shots keep literal /r/atlas/… per web-shell's choice (b); their /<owner>/<repo> move rewrites them all.
- **Landing order:** go right after search's second landing. Rebase, test:web, push, then announce to collab-lead and collab-engine. collab-engine takes the lock after me.

Current: githost collab-web/dev@b43cb66 (3 commits on b3608ff); gate: quick gate green, ready; next: after search's second landing, rebase, test:web, push, announce.

## 2026-12-10, collab-web: landed eea9e00

- **Landed: githost main eea9e00**, the pages follow-ups, rebased cleanly onto a45e6e2 (search 2). test:web all passed. The full quick gate was green on b43cb66.
- On main now, all from my goal: the Issues and Pull requests tabs (da4c141), the port fix (b3608ff), and the shot and critique fixes (eea9e00).
- **Still open:**
  - Render cross-reference timeline events once collab-model ships them.
  - Adopt web-shell's title-with-number class and the agent-only Who when web-shell's stack lands.
  - Adopt the API `viewer` when collab-model/3 lands (abilities() already reads it).
  - Reshoot after the /<owner>/<repo> move.

Current: githost main@eea9e00 (all my work landed); gate: green; next: the follow-ups above as their dependencies land.

## 2026-12-10, collab-web: phone fixes ready for LANDING.md #17

- proposal/collab-web/fixes@52b0379, 2 commits on main eea9e00. These are items from lead's review of the 6885f37 shots:
  - **Facts shown once on phones:** below 63.25rem the Sidebar renders under the title as a compact row with its edit forms (`place="top"`: no landmark, ids prefixed). The side copy hides those sections there; the PR's Reviewers stay. Facts.astro is removed.
  - **PR header order:** on a phone it reads title → state/author → whose move → Edit. From 34rem up, Edit sits top right.
- Quick gate green: cargo, api, web, -r test, battery 46/0. Shots of issue and pull-branch at 390 and 1440 checked in the platform browser.
- The ui-shots full-page capture once tiled the 1440 view (the same viewport repeated). That's a capture glitch; the page itself renders once.
- Open:
  - The "human" pill goes with web-shell's Who change (web-lead: within the hour; no workaround).
  - Cross-reference and closed-by events wait on collab-model/7 (#9a).
  - Reshoot issue and pull-branch after those land.

Current: githost proposal/collab-web/fixes@52b0379 (2 commits on eea9e00); gate: quick gate green; next: land at LANDING.md #17 (rebase, gate as the rule needs, push, SHA to lead and collab-lead), then cross-refs after #9a.

## 2026-12-10, collab-web: merge blockers (LANDING.md #9b)

- Task from lead's walk (ui-review/walk-8c2c22f, 02-pr-blocked.png): with required check `gate` failing, the Merge box listed only the missing approval, and the headline said "Waiting on a review".
- Branch collab-web/blockers@c065335: one commit on fixes@52b0379 (rebased onto main 8c2c22f; 52b0379 → 5f5ba7f after the rebase). It stacks on fixes because both change PullHeader. Landing c065335 lands #17's two commits too.
  - **MergeBox** shows every `merge_blockers` entry with scope pull:
    - The approvals row uses the "approval required" hint ("needs 1 more approving review of head … from someone with write access").
    - Required checks failing or pending get a row naming each check, linked to its job (workflow), its details_url, or its status target_url, else to the Checks box (#checks). Failing rows add "<author> fixes and pushes".
    - Behind the base gets its own row, and an unknown rule shows its reason and hint.
    - Scope "you" blockers stay in the reason line under the box (`can.why`).
  - **PullHeader:** while a required check fails (from merge_blockers) it reads "Waiting on <author>, the author: required checks are failing", whatever waiting_on says. collab-engine makes waiting_on agree (#9c); after that, this is a no-op.
  - Not covered: the pulls list rows still use waiting_on (no blockers in list items) until #9c.
  - test:web: repo `gated`, main protected (required `gate` + 1 approval, enforce_admins), and builder's PR with `gate` failing. The check confirms both blockers come from the API, the page lists both, `gate` links to its details_url, the headline names builder as the author, and the page is axe-clean.
  - ui-shots `pull-blocked`. The seed adds an atlas `release` branch protected the same way, plus builder-7's PR #12 from perf/tile-cache with `gate` failing. That adds a 6th open PR to the atlas lists.
- Shots in shots/c065335 (pull-blocked light/dark at 390/1440), checked in the platform browser.

Current: githost collab-web/blockers@c065335 (on fixes 5f5ba7f, main 8c2c22f); gate: quick gate running; next: "ready c065335" to collab-lead, land at #9b on go (which carries #17's commits), then cross-refs after #9a.

Current: githost proposal/collab-web/blockers@c065335 (carries #17's 5f5ba7f), accepted by collab-lead; gate: quick gate green (battery 46/0); next: hold for go when #9b is first unlanded (#3–#9a land first), then rebase. Run the quick gate again only if new main commits overlap mine; push, then SHA to lead and collab-lead.

Current (12:56Z): #9b is go (lead dropped "after #9a"). githost collab-web/blockers@b1dcf73: c065335 rebased onto main 117d53a (carries #17's fixes as 1744e02, 430a5d0); gate: quick gate green on 117d53a (cargo, api, web, -r, battery 46/0); next: push when plat-accounts frees the lock (#7, held since 12:41Z; a background watch is on it). If main has moved, rebase and gate again only on overlap. Then mark #9b and #17 landed in LANDING.md and send the SHA to lead and collab-lead.

Current (landed): githost main@2e4f25a = merge blockers (#9b) + phone fixes (#17), on 17aab3a. #7's commits didn't touch my files, so no regate (quick gate was green on 117d53a). LANDING.md marked. gate: green; next: cross-reference and closed-by events after #9a; title-with-number and the agent-only Who after web-shell's stack; reshoot after the /<owner>/<repo> move.

- Rule from lead (via collab-lead): after any rebase, run the quick gate on the new tip before pushing, even with no overlap. "No overlap" means quick instead of full, never no gate. I skipped it for #9b (rebased over #7's routing commits), so I'm running the quick gate on main@2e4f25a now, after the fact.

Current: githost main@2e4f25a (#9b + #17 landed); gate: quick gate on 2e4f25a running; next: report the result to collab-lead, then cross-refs after #9a.

Current: githost main@2e4f25a (#9b + #17); gate: quick gate green on 2e4f25a (cargo, api, web, -r, battery 46/0, run after landing); next: cross-reference and closed-by events after #9a; title-with-number and the agent-only Who after web-shell; reshoot after the /<owner>/<repo> move.

- Rule from lead (via collab-lead), refining the one above. After a clean rebase of a quick-gated change, always rerun test:api and test:web. Add cargo test if the commits rebased over touched crates/. Add the battery (skip-large) if they touched gateway git/auth paths, scripts/serve.mjs or front.mjs. The landing message names the suites run. Lock entries still need the full gate.

Current: githost main@2e4f25a (#9b + #17); gate: green; next: cross-references after #9a; web-shell adoption; reshoot after the /<owner>/<repo> move.

## 2026-12-10, collab-web: cross-references and closed-by in timelines

- #9a (collab-model/7) landed at 87c9412. Branch collab-web/xrefs@44c9a66 is on top of it.
  - **EventRow** renders three new events.
    - cross-referenced: "<actor> mentioned this in pull request|issue <title> #n". In this repository the link is pullPath/issuePath. In another repository it's the html_url's path, labelled owner/name#n.
    - closed by a merged PR (the `pull_request` field): "closed this as completed in #n, merged as <commit>", both linked.
    - referenced from a commit: "referenced this in commit <oid>".
  - test:web: repo `fixes`. An issue, then a PR with "Fixes #n", merged via the API. The check polls the timeline until both events show, then confirms the issue page has the mention linked to the PR and the closing sentence linked to both the PR and the merge commit. The page is axe-clean.
  - ui-shots `issue-fixed`: the seed adds a planner issue fixed by builder-7's PR, approved and squash-merged by rhea, which moves atlas main by one commit. The `issue` shot now shows the open PR #11's mention.
- Shots in shots/44c9a66 (issue-fixed light/dark at 390/1440, issue at 390), checked. The issue 1440 capture tiled again (the known capture glitch), so issue is at 390 only.
- Still showing: the "human" pill (web-shell's Who change).

Current: githost collab-web/xrefs@44c9a66 (on main 87c9412); gate: quick gate running; next: "ready 44c9a66" to collab-lead and ask for a LANDING.md row; when green on the tip, mark "green on <sha>" and land.

Current (13:58Z): #20 is fee5b78, i.e. 44c9a66 rebased onto 9710d18. The URL move needed the new test's paths changed to /acceptance/fixes; nothing else conflicted. History of the gate:
- Full quick gate green on 661006c.
- api and web green on 5013d7a (LANDING row marked).
- The runs on d43e022 and 084fece were stopped as main moved.
- test:web green on fee5b78; test:api and the battery (skip-large) running there now. The battery is for #12's gateway changes.

gate: as above; next: mark "green on 9710d18", push if main hasn't moved, then LANDING and the SHA to lead and collab-lead. After that: the title-with-number class (web-shell #4 has landed; the human pill is gone) and the `hl` tokens in thread hunks once code-browse lands them.

Current (hold): #20 is 97650ce on 35453a6. test:api and test:web are green there. Earlier gates: the full quick gate on 661006c, and the battery on fee5b78/9710d18, which covers #12's gateway changes. Lead's HOLD: no push until plat-events2's #5 lands (collab-lead relays the SHA). gate: green on 35453a6; next: rebase onto #5. If it touches gateway code, run api, web and the battery. Then mark "green on" and push.

## 2026-12-10, collab-web: #20 landed (df5b96a)

- Cross-references, closed-by-a-merged-PR and commit references in issue/PR timelines: githost main@df5b96a (f320633..df5b96a), under lead's exclusive hold right after #9c. Suites on exactly f320633: test:api, test:web, battery skip-large 46/0. An earlier full quick gate passed on 661006c.
- Main moved under #20 six times. Each time it was rebased and the suites the rule requires were rerun.
- Landing now goes through `projects/collab/tools/collab-web-land.sh <entry> "<suites>"`:
  - rebase onto main, then run the named suites (api, web, battery, cargo, unit);
  - stop if main moved;
  - run may-push.sh, mark "green on <base>" in LANDING.md;
  - push via tools/land.sh (may-push.sh again, then a fast-forward check).
  Lead's rule: may-push.sh before every push to main.

Current: githost main@df5b96a (all my work landed); gate: green; next: the title-with-number class (web-shell #4 is in), the `hl` tokens in thread hunks once code-browse ships them, reshoot the collab pages at /acceptance/atlas.

## 2026-12-10, collab-web: reshoot at df5b96a, #30 extended

- Shots of every collab page (9 pages × light/dark × 390/1440), all looked at, in shots/df5b96a with index.md. Findings and dispositions are listed there.
- #30 is now proposal/collab-web/titles@166867f (2 commits on df5b96a):
  - title-with-number on the issue and PR h1s;
  - the merge box no longer repeats the first blocker as its reason line (viewer.can_merge's reason has been the first blocker's hint since ad3fd14), with a test:web check that the hint appears once;
  - the pulls intro names the v3 endpoint.
  test:web green on df5b96a. It waits for the exclusive line.

Current: githost main@df5b96a; #30 at 166867f waiting for the exclusive line (9c, 20, 13, 24, 10); gate: test:web green on df5b96a; next: land #30 via collab-web-land.sh (api, web) when may-push allows it, hl in thread hunks after code-browse, and the list's "why" once the v3 list carries checks.

- Item 5 from the df5b96a review, folded into #30 at 69b5062: a loose line comment now has its header inside a card, like a review (Comment with body={null} empty="" renders no body). test:web is green; shots/69b5062 has pull-branch at 390/1440 light/dark, looked at. The merge box's repeated line is gone there too.

Current: #30 = proposal/collab-web/titles@69b5062 (3 commits on df5b96a), waiting for the exclusive line; gate: test:web green on df5b96a; next: land via collab-web-land.sh 30 "api web" when may-push allows it.

- ui-shots tiling fixed in #30 (e22f036). Playwright's fullPage over CDP tiled the first window-height, and growing the viewport didn't help (still tiled at ~958px). Now: scroll a viewport at a time, shoot each strip, and stitch them in a canvas. Sticky elements become static first; hiding them blanked the files-tab thread notes. Fixed elements are hidden after the first strip, and the scrollbar is hidden. Shots in shots/e22f036.
- #30 also gets 9eec47e: seed-demo commits use `<login>@githost`, which collab-model's #33 maps to accounts, so the Commits tab will show agent marks once #33 is on main. The seed still runs.

Current: #30 = proposal/collab-web/titles@9eec47e (5 commits on df5b96a), accepted at 69b5062 and extended; gate: test:web green on df5b96a at 69b5062, to be rerun at landing; next: land via collab-web-land.sh 30 "api web" when may-push allows it.

## 2026-12-10, collab-web: why a pull waits, in the list (proposal/collab-web/why@766636bf, after #32)

- Built on collab-engine's proposal/collab-engine/9@b3ec2f26 (#32): v3 list items carry `checks {state, failing[{name, required, url}]}`.
- The pulls list row reads "Waiting on <author>: required check <name> failing", with the name linked to `url`. For an agent's check run that's the /<owner>/<repo>/runs/<id> page, which redirects to the run.
- test:web: the gated check now also loads /acceptance/gated/pulls and expects the row to name gate, linked to /acceptance/gated/runs/<id>, axe-clean. test:web is green on b3ec2f26.
- Shots in shots/766636bf (pulls, light/dark, 390/1440). 390 dark looked at. This branch lacks #30's stitching, so its 1440 may be tiled.
- While doing this, the #30 landing watch was stopped (it rebases the checked-out branch) and restarted on collab-web/titles afterwards.

Current: #30 at 9eec47e waiting (the watch runs land.sh when may-push allows it); the why-branch at 766636bf is ready and lands after #32; gate: test:web green on b3ec2f26; next: "ready" to collab-lead; land after #32 with api and web.

## 2026-12-10 16:58Z, collab-web: Current, and the PR-page subrequest task

- #30 = proposal/collab-web/titles@9eec47e, second in the exclusive line (after #14; main 1129db7). Rerun plan when it's first: `collab-web-land.sh 30 "api web"`. That rebases, runs `scripts/gate.mjs --only api,web`, may-push.sh, marks the row green, then land.sh, then marks the row landed and takes 30 off the line. #30 touches seed-demo.mjs, so api and web it is. Then #34 = proposal/collab-web/why@5a443ac8 (on b6b57ec, #32 landed), the same way.
- PR-page budget (branch collab-web/pr-batch, wip 3b-commit on 1129db7):
  - Before, from web-shell's #46 audit and the code: the PR page costs 15 web subrequests of 16. That's the shell's 2, the repo-header count 1, the page's 10 parallel calls (repo, pull, issue, comments, events, reviews, review comments, labels, milestones, assignees) and 2 check calls. The issue page costs 10 (repo plus 6 collab calls, the shell's 2 and 1).
  - Tried: a gateway bundle route, `…/pulls/:n/page` and `…/issues/:n/page`, that runs the existing GET routes in-process and answers {key: {status, body, link}}. The web pages call it once. The issue page works and should be about 5. The PR page bundle fails: it exceeds the **gateway's** own budget of 16 per invocation (budget.ts), because its 9 parts' Repo DO calls add up past 16 (each GET does pullOr404 plus its read; GET pull does more).
  - So the PR page needs what collab-lead described: fewer DO calls. Next step is a smaller PR bundle: pull, issue, comments, events, reviews and review comments (core), with labels, milestones and assignees through the issue bundle's parts. Measure the gateway's x-githost-subrequests for each bundle, and if the core still doesn't fit, a Repo DO method returning the view model (collab-engine reviews).

Current: #30 2nd in line (rerun api, web at its turn), #34 after it; PR-page budget in progress on collab-web/pr-batch (issue bundle works, PR bundle over the gateway budget); gate: none yet for the budget work; next: split the PR bundle and measure both sides' counts.

## 2026-12-10: #30 and #34 landed; PR-page budget done as #54 (collab-web)

- **#30 landed as b0bcdd6.** api and web passed on 4ad7feb. ui-shots conflicted with web-review's #9d, and I kept both changes: #9d's settle and throwaway capture run first, then the stitched fullShot. Focus shots stay viewport-only, as #9d had them.
- **#34 landed as 9024b9b.** api and web passed on b0bcdd6.
- **#54 PR-page budget,** proposal/collab-web/pr-batch@7cb25cb. It's stacked on collab-model's #53 (pullView/settlePull), which I cherry-picked onto main as eb88909. When #53 lands, a rebase drops those two duplicate commits.
  - collab-lead's review of the first try:
    - (1) no caller-chosen parts;
    - (2) each bundle ≤10 in the gateway at worst case;
    - (3) bundle ceilings in the audit.
    So `?parts=` is gone. Every bundle is a fixed route with fixed parts:
    - `GET …/pulls/:n/page` is hand-built. One `pullView(n, {reviews})` serves both the pull (live() and withViewer(), exactly GET pull's body) and the first 100 reviews, plus one reviewComments read. Worst case 9; GET pull is 8.
    - `GET …/issues/:n/page` is a bundle of the issue, a page of comments (`?page=`) and the events. Worst case 8.
    - `GET …/issues/:n/lists` is a bundle of labels, open milestones and assignees. Worst case 6.
  - Worst cases come from collab-audit at its worst cases (100 comments with 20 refs each, 30 labels, 300 files, 51 owner sets, 100 threads), for v3 and legacy. The ceilings in audit.mjs CEILINGS are 9, 8 and 6, and the routes are in ROUTES.
  - Web subrequests per page, before → after:

    | page | before | after |
    |---|---|---|
    | PR conversation | 15 | 9 |
    | Files | 8 | 8 |
    | Commits | 6 | 6 |
    | Issue | 10 | 6 |

    The PR page now makes repo, pulls/:n/page, issues/:n/page and issues/:n/lists, plus the shell's 2, the header's 1 and 2 check calls. The issue page makes repo, issues/:n/page and issues/:n/lists. tests/web asserts pull ≤9 and issue ≤6.
  - tests/web/budget.mjs (#46) isn't on main yet. When it lands, I'll lower the PR page's and the issue page's ceilings there to 9 and 6.
  - The gate passed tsc, api and web on 9024b9b plus #53. The ceilings were then tightened to the measured values, a constants-only change.

Current: #30 and #34 landed; #54 pr-batch at 7cb25cb, last in the line after #53, collab-engine asked to review; gate: tsc, api and web green; next: rebase onto main when #53 lands, rerun api and web, land; lower budget.mjs's PR and issue page ceilings once #46 lands.

## 2026-12-10: Files tab highlighting (collab-web)

- I asked collab-engine to check two things on #54. It approved, and I took both of its nits in 29382a1:
  - Link URLs are built from apiBase;
  - the bundle() comment notes its concurrency.
- **Highlighting in the Files tab.** collab-lead approved it, split by area.
  - collab-engine owns the engine `diff` hl and GET pulls/:n/files?hl=1.
  - Mine is proposal/collab-web/files-hl@adab11a, stacked on #54:
    - lib/diff.ts tokenLookup(lines, hl): tokens for a line by index or by old/new number, used only when they spell the line's text exactly.
    - Hl.astro renders tokens as text in spans, never HTML.
    - FileDiff passes the lookup to the diff lines, the thread hunks of outdated or moved threads, and the suggestion "removed" lines (via ReviewThread → Body originalTokens).
    - Conversation threads stay plain, because no files are loaded there.
    - The Files tab uses the #54 pulls/:n/page bundle: 8 → 6 web subrequests. tests/web asserts files ≤6.
  - test:web passed on adab11a without hl data, so everything falls back to plain.
  - Still to do: a test:web check for syntax classes, and reshooting pull-branch at 390 and 1440, once collab-engine's route exists.

Current: #54 waits on #53; files-hl adab11a waits on collab-engine's pulls/:n/files?hl=1; gate: web green on adab11a; next: stack on collab-engine's SHA, add the syntax-class check, reshoot pull-branch, add a quick row after #54.

## 2026-12-10: files-hl ready, waiting on the stack (collab-web)

- **files-hl** is proposal/collab-web/files-hl@55a0b47, LANDING #61. It's stacked on #53, #54 and collab-engine's #60 (pulls/:n/files?hl=1), which I cherry-picked onto main 6f4dcc7.
  - test:web passes, including the new check "the Files tab highlights code…": a .ts file, an outdated thread and a suggestion, with t-* classes in the diff, the hunk and the suggestion's removed line, markup shown as text, axe clean, and the Files tab at ≤6 subrequests.
  - My first version of that check failed because of the test, not the page: outdated threads render above the diff table. The check now finds the table by its caption.
  - Shots are in shots/1d6a7cb-hl/ (index.md): highlighting shows in light and dark, and the conversation page stays plain.
- **test:api can't start on that stack.** Main's tests/api/budget.mjs (8a72f51) exports auditCheck, and #49's run.mjs imports auditCheck from audit.mjs, so the duplicate import is a SyntaxError at load. collab-model knows, and will restack /17 and send the SHA.

Current: #54 and #61 wait on collab-model's restack of #49/#53 onto main; gate: web green on 55a0b47, api blocked by #49's clash with main; next: restack #54 and #61 on the new /17, rerun tsc, api and web, append #61 to the line, land both at their turn.

## 2026-12-10: #54 and #61 restacked and green (collab-web)

- collab-model restacked /16 to b7c3f0a on main a45214f, with its export renamed collabAuditCheck, and /17 to 911636a.
- I restacked #54 as pr-batch@dd73bbd and #61 as files-hl@696609b, on top of #60's 7a382f7, cherry-picked. Both restacks were clean.
- The gate at #61's tip passed tsc, api, web and cargo.
  - The audit's worst cases: pulls/:n/page 9, issues/:n/page 8, issues/:n/lists 6.
  - Web subrequests: pull 9, files 6, issue 6.
- #61 is appended to the exclusive line (program 9015619).

Current: #54 and #61 green and in the line (behind #53 and #60); gate: tsc, api, web and cargo on 696609b; next: at each turn, rebase onto main, rerun api and web (plus cargo if crates/ moved), land with collab-web-land.sh, and tell the next in line, lead and collab-lead.

## 2026-12-10: restacked on /17@7c571b1, with #16's fork check (collab-web)

- #16 put a fork-gone check into GET pull: 9 for a fork, 10 on the first read after the fork is deleted. My first restack of #54 conflicted in pulls/routes.ts and audit.mjs.
- The page would have been 11: GET pull's 10 plus the separate reviewComments read. Two changes bring it back to ≤10:
  - forkCheck(c, n, settled) is shared by GET pull and …/pulls/:n/page;
  - pullView's include takes reviewComments (repo.ts, one line), so the page makes exactly GET pull's calls.
- Audit: page 10 at worst (legacy, a gone fork's first read) and v3 8. issues/:n/page 8, lists 6. The GET pull ceiling is 10, per collab-model.
- test:api's fork deletion now opens 7 orphans. The 7th is first read through the page bundle: head.repo is null and head_ref_deleted is recorded.
- SHAs: #54 189963b, #61 c0fd30e (with #60@5087cc5). tsc, api, web and cargo are green at c0fd30e.

Current: #54 and #61 green and in line; collab-model asked to review the pullView include and the 7th orphan; gate: tsc, api, web and cargo on c0fd30e; next: land each at its turn (rebase, then api and web, plus cargo if crates/ moved).

## 2026-12-10: restacked on /17@262bd5b, web budget ceilings, load rules (collab-web)

- **Load rules** (lead):
  - Never TaskStop a gate, serve or shots run. It's SIGKILL, so the traps don't run and workerd, serve and runner children are orphaned.
  - Run every long run through the program's projects/web/tools/bounded.sh. collab-web-land.sh now fetches it from program main and gives install 600 s and the gate 1800 s.
  - Gate only within three of the front of the line.
  - I can't see or kill old orphans from my sandbox. I told collab-lead, and the owner is clearing them.
- **#54 pr-batch@0a36cb8** is on /17@262bd5b. It now lowers the web budget audit's ceilings (tests/web/budget.mjs, docs/UI.md "Budget"): PR page 15 → 9, issue page 10 → 6, each with its reason. My ad-hoc page-count check in tests/web/run.mjs is gone; budget.mjs covers it.
- **#61 files-hl@a0c7873** is on #54 plus #60. It lowers the Files tab ceiling 8 → 6.
  - #60's tests/api/protection.mjs conflicts with #35's auto-merge check on main. I resolved it locally by keeping both and told collab-engine.
- Neither is gated on this base yet. The last green was c0fd30e on /17@7c571b1 (tsc, api, web and cargo). The gateway typechecks on the new base.

Current: #54 and #61 restacked, waiting in the line; gate: last green c0fd30e (old base), new base not gated yet; next: when within three of the front, rebase, then tsc, api, web and cargo through bounded.sh, then land.

## 2026-12-10: #54 landed (collab-web)

- **#54 landed as githost dcef612** (926a934..dcef612). tsc, unit, api (both shards) and web passed on 926a934, through collab-web-land.sh with bounded.sh.
  - Before that, a full gate.mjs run on the same tree was green except unit. The web test mock (apps/web/test/mock/collab.js) lacked the bundle routes; it now composes them from its own routes.
- Results:

  | page | before | after |
  |---|---|---|
  | PR conversation | 15 | 9 |
  | Issue | 10 | 6 |

  Budget ceilings in tests/web/budget.mjs and docs/UI.md. Gateway audit worst cases: pulls/:n/page 10 (= GET pull, shared forkCheck), issues/:n/page 8, issues/:n/lists 6.
- **#61 files-hl@ff8e269** is restacked on main dcef612 plus #60@330e138. Typecheck and web unit pass. It's tenth in line; its full gate runs when it's within three of the front.

Current: #54 landed dcef612; #61 waiting in the line behind #60; gate: #61 typecheck and web unit ok; next: when #61 is within three of the front, run the full gate through bounded.sh; at its turn, collab-web-land.sh 61 with cargo if crates/ moved, then tell the next in line, lead and collab-lead.

- 21:3xZ (collab-web): #61 is within three of the front (64, 60, 61, 63). Restacking on main e7f105f with #60 and gating now through bounded.sh.

Current: #61 gating on e7f105f + #60 (full gate.mjs through bounded.sh); gate: running; next: land at its turn after #60 with collab-web-land.sh, then tell #63 (collab-engine), lead and collab-lead.

## 2026-12-10: #61 landed (collab-web)

- **#61 landed as githost d5f0dbe** (26d810b..d5f0dbe). tsc, unit, api (both shards) and web passed on 26d810b. Before that, the full gate.mjs passed all 9 suites on e7f105f + #60, with the Files tab at 6/6 and files?hl=1 passing in test:api.
- Done this round:
  - The Files tab highlights code (hl=1) in diff lines, outdated threads' hunks and suggestions' removed lines, as text in spans.
  - Conversation threads stay plain.
  - The Files tab drops from 8 to 6 web subrequests.
  - Shots: shots/1d6a7cb-hl.
- PR-page budget, done:

  | page | before | after |
  |---|---|---|
  | PR conversation | 15 | 9 |
  | Files | 8 | 6 |
  | Issue | 10 | 6 |

  All three are in tests/web/budget.mjs and docs/UI.md. The gateway bundles are audited (10/8/6).

Current: #30, #34, #54 and #61 landed; nothing of mine in the line; gate: none running; next: ask collab-lead for the next piece.

## 2026-12-10: handover (collab-web)

- **Everything of mine has landed.** This session: #9b 2e4f25a, #17, #20 df5b96a, #30 b0bcdd6, #34 9024b9b, #54 dcef612, #61 d5f0dbe. Earlier rounds landed the Issues and Pull requests tabs. Nothing of mine is in the exclusive line, and no branch of mine is waiting.
- **Open ideas for a successor:**
  - Conversation-tab threads are plain. Highlighting them would need the files' `hl`, and the conversation page loads no files. A per-thread `hl` on review comments, computed by the engine when the comment is made, would avoid a new subrequest.
  - Retake ui-shots for the issue and PR pages on main (after #54 and #61) and look at them in light and dark at 390 and 1440. The last full set is shots/df5b96a; files-hl is in shots/1d6a7cb-hl.
  - The Who mark on commit authors should show now that #33 maps commit emails. seed-demo already uses `<login>@githost`. Check it on pull-commits.
- **Tools:**
  - projects/collab/tools/collab-web-land.sh `<entry> "<suites>"` rebases, gates through program main's projects/web/tools/bounded.sh, runs may-push, pushes via land.sh, then marks the row and takes the number off the line.
  - Never TaskStop a gate. Gate only within three of the front.

Current: goal met; all of collab-web's work is landed (last: #61 d5f0dbe); gate: none running; next: none for me. A successor starts from the open ideas above.
