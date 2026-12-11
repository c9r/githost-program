# Copy audit against the stance

*design-sys (audit by subagent), 2026-12-10.*

Rule audited: people steer agents, they don't work for them. Copy states facts about the work, never who blocks whom or what a person owes; no urgency, guilt, "waiting on <person>", "needs you", "awaiting your verdict"; decisions are equal choices; counts are information.
Scope: apps/web/src (pages, components, collab, layouts, lib, islands) and the gateway strings that reach the UI (merge blockers, waiting_on, run approval). Paths are relative to the repo root; line numbers are from the land checkout.
Neutral facts were skipped. The front page's name "Needs you" is a separate rename (see Notes). "Tests" lists assertions that the "after" would break.

Owner streams: web = apps/web except collab; collab = components/collab and gateway collab/pulls/reviews/merge-blocker/waiting_on; ci = actions/runs/run approval; platform = accounts/agents/tokens/notifications API; code = repo/code pages.

## web

| # | where (file:line) | before | after | tests |
|---|---|---|---|---|
| 1 | apps/web/src/pages/index.astro:105 | `{me?.name}, here's what's waiting on a person.` | `Pull requests across your repositories.` (or omit) | |
| 2 | apps/web/src/pages/index.astro:109 | `Ready for you to merge` (h2) | `Ready to merge` | ui.test.mjs:162 uses id `ready-h`, not the text |
| 3 | apps/web/src/pages/index.astro:110 | `Nothing you've approved is waiting to merge.` | omit the empty state (no section when 0) | |
| 4 | apps/web/src/pages/index.astro:137 | `Awaiting a verdict` (h2, id await-h) | `Ready for review` | run.mjs:837, 843, 875 use id `await-h`; keep the id |
| 5 | apps/web/src/pages/index.astro:139 | `No pull requests are waiting. Agents open them with git push origin HEAD:refs/for/<branch>.` | `No open pull requests. Agents open them with git push origin HEAD:refs/for/<branch>.` | |
| 6 | apps/web/src/pages/index.astro:143 | `Open pull requests, longest waiting first` (sr-only caption) | `Open pull requests, most recently updated first` (and sort so; see Notes) | |
| 7 | apps/web/src/pages/index.astro:144 | column `Waiting` | `Updated` | |
| 8 | apps/web/src/pages/index.astro:166 | `Reject…` (link to #decide) | `Send feedback…` | |
| 9 | apps/web/src/pages/index.astro:164-166 | the `Approve` button next to a single `Reject…` | offer approve / send feedback / delegate as equal buttons (same variant; `btn-approve` is the loud one) | ui.test.mjs:163 asserts `Approve<span class="sr-only"`; run.mjs:214 asserts `Approve` |
| 10 | apps/web/src/pages/index.astro:168 | `Read` + sr-only title (non-decider) | `View pull request` + sr-only title | |
| 11 | apps/web/src/pages/index.astro:176 | `Showing the {CAP} longest-waiting.` | `Showing the {CAP} most recently updated.` | |
| 12 | apps/web/src/pages/index.astro:182 | `Blocked on conflicts` (h2, id blocked-h) | `Has conflicts` | ui.test.mjs:164, run.mjs:803 use id `blocked-h`; keep the id |
| 13 | apps/web/src/pages/index.astro:196 | `Ask to rebase` button; title and posted comment = rebaseNote | `Comment about conflicts` | ui.test.mjs:164 asserts `Ask to rebase` |
| 14 | apps/web/src/pages/index.astro:102 | rebaseNote: `This conflicts with main in x. Please rebase onto main and push a new revision.` | `This conflicts with main in x. A revision rebased onto main would merge cleanly.` | |
| 15 | apps/web/src/pages/index.astro:209 | `Waiting on the author` (h2, id author-h) | `With the author` (or `Has review comments`) | run.mjs:842-845, 871-874 use id `author-h`; keep the id |
| 16 | apps/web/src/pages/index.astro:212 | `Open pull requests whose author must answer before anyone decides` (sr-only caption) | `Open pull requests with review comments or failing required checks` | |
| 17 | apps/web/src/pages/index.astro:214 | column `Why` | `State` | |
| 18 | apps/web/src/pages/index.astro:221 | `a reviewer asked since the last push` | `a reviewer commented since the last push` | run.mjs:845 asserts `a reviewer asked`; update |
| 19 | apps/web/src/pages/index.astro:223 | `Read` + sr-only title (to #comments) | `View comments` + sr-only title | |
| 20 | apps/web/src/pages/index.astro:232 | `Nothing is awaiting your verdict: the open pull requests above are blocked or waiting on their authors. All pull requests` | omit; keep a plain `All pull requests` link when the page is otherwise empty | run.mjs (await-none id) check |
| 21 | apps/web/src/pages/index.astro:236 | `Since you last looked` / `Lately` | `New activity` / `Recent activity` | |
| 22 | apps/web/src/pages/index.astro:242 | `Mark all as seen` | `Mark as seen` | |
| 23 | apps/web/src/pages/index.astro:247 | `Nothing new since you last looked.` | `No new activity.` | run.mjs:821 asserts `Nothing new since you last looked` |
| 24 | apps/web/src/components/StateFilter.astro:15 | filter label `Needs action` (open,approved) | `Open and approved` | |
| 25 | apps/web/src/components/StateFilter.astro:18 | filter label `Rejected` | `Changes requested` | |
| 26 | apps/web/src/components/states.ts:27 and :52 (review.rejected, COMMON.rejected; no `word`) | badge text `rejected` | add `word: "changes requested"` (pulls pages already pass that label by hand) | |
| 27 | apps/web/src/components/EventItem.astro:33 | `rejected review N` | `requested changes on review N` | |
| 28 | apps/web/src/islands/ActivityFeed.tsx:53 | `rejected` (review.verdict) | `requested changes on` | |
| 29 | apps/web/src/pages/notifications/index.astro:147 | `You're all caught up` / `Nothing unread. New activity on … lands here.` | `No unread notifications` / `New activity on pull requests, issues and runs you take part in appears here.` | run.mjs:312 asserts `all caught up`; update |
| 30 | apps/web/src/pages/notifications/index.astro:148 | `Nothing you're part of` / `Threads you authored, … land here.` | `No threads you take part in` / `Threads you authored, were assigned, mentioned in or asked to review appear here.` | run.mjs:300 asserts `Nothing you`; update |
| 31 | apps/web/src/pages/notifications/index.astro:195 | button `Read` (aria-label `Mark “title” read`) | `Mark as read` | run.mjs:303 asserts `value="read"` (unchanged) |
| 32 | apps/web/src/pages/agents/[name].astro:110 | `You'll see the new token once and must hand it over.` | `The new token is shown once; hand it to the agent.` | |
| 33 | apps/web/src/pages/settings/tokens.astro:91 | `Copy it now: it's shown only this once.` | `It's shown only once.` | |
| 34 | apps/web/src/pages/-/ui.astro:232 | `Copy this token now.` (sample flash title) | `This token is shown once.` | |
| 35 | apps/web/src/pages/-/ui.astro:230 | `Reviews opened by agents show up in Needs you.` (sample flash) | follows the front-page rename | |
| 36 | apps/web/src/pages/-/ui.astro:169 | sample button variant label `Reject` (outline-danger) | `Send feedback` | |
| 37 | apps/web/src/pages/-/ui.astro:288 | sample sort menu item `Longest waiting` | drop; sample `Least recently updated` | |
| 38 | apps/web/src/pages/pulls.astro:28 | `Waiting on {author}` (attention: true) | `{author} is on the review comments` (no attention styling) | |
| 39 | apps/web/src/pages/pulls.astro:29 | `Waiting on review: names` / `Waiting on review` | `Ready for review` (names optional: `Review by names`) | |
| 40 | apps/web/src/pages/pulls.astro:30 | `Ready: names can merge` / `Ready to merge` | `Approved by names` / `Ready to merge` | |

## collab

| # | where (file:line) | before | after | tests |
|---|---|---|---|---|
| 41 | apps/web/src/components/collab/PullHeader.astro:40 | `Waiting on {author}, the author: required checks are failing` / `Waiting on {author}, the author` | `Required checks are failing` / `{author} is on the review comments` | run.mjs:1039 asserts `Waiting on builder, the author` |
| 42 | apps/web/src/components/collab/PullHeader.astro:41 | `Waiting on a review from names` / `Waiting on a review` | `Ready for review` | run.mjs:1039 asserts `!Waiting on a review` (still holds) |
| 43 | apps/web/src/components/collab/PullHeader.astro:42 | `Ready to merge: waiting on names to merge` | `Ready to merge; approved by names` | |
| 44 | apps/web/src/components/collab/MergeBox.astro:93 | `No approval at the current head; main is protected and needs one.` | `1 approval required to merge` | |
| 45 | apps/web/src/components/collab/MergeBox.astro:94 | `No approval at the current head; ` + gateway hint | the gateway hint alone (rows 58-59) | run.mjs:1037 asserts `needs 1 more approving review` exactly once |
| 46 | apps/web/src/components/collab/MergeBox.astro:49 | tail `{author} fixes and pushes.` after required check failing | omit the tail | |
| 47 | apps/web/src/components/collab/MergeBox.astro:49 | `Waiting for required checks` | `Required checks running` | |
| 48 | apps/web/src/components/collab/MergeBox.astro:109 | `It's a draft: it can't be merged until it's marked ready.` | `This is a draft pull request.` | |
| 49 | apps/web/src/components/collab/MergeBox.astro:111 | `Conflicts with main in x. The author needs to rebase onto main and push.` | `Has conflicts with main in x.` | |
| 50 | apps/web/src/components/collab/MergeBox.astro:142 | `Ask {author} to rebase` | `Comment about conflicts` | |
| 51 | apps/web/src/components/collab/MergeBox.astro:71 | rebaseNote `… Please rebase onto main and push.` | `This conflicts with main in x. A rebase onto main would merge cleanly.` | |
| 52 | apps/web/src/components/collab/ReviewForm.astro:26 | legend `Verdict` | `Review` | |
| 53 | apps/web/src/components/collab/ReviewForm.astro:28 | `Comment` hint `feedback without a verdict` | `feedback only` | |
| 54 | apps/web/src/components/collab/ReviewForm.astro:32 | `Request changes` hint `must be addressed before merging` | `asks for a new revision` | |
| 55 | apps/web/src/components/collab/ReviewForm.astro:24 | `Requesting changes needs a note saying what to change; the author reads it in their event feed.` | `A note says what to change.` | |
| 56 | apps/web/src/lib/collab-forms.ts:86 | `Say what to change when you request changes: the author reads your note and pushes again.` | `Requesting changes takes a note saying what to change.` | |
| 57 | apps/web/src/lib/collab-forms.ts:136 | `The merge conflicts in x. Ask the author to rebase onto the base branch.` | `The merge conflicts in x. A rebase onto the base branch would resolve it.` | |
| 58 | apps/web/src/lib/collab-forms.ts:137 | `Someone pushed to the pull request while you were looking. Review the new head, then merge.` | `The pull request has a newer head than this page shows.` | |
| 59 | apps/web/src/lib/collab.ts:330 | `It's a draft. Mark it ready for review first.` | `It's a draft.` | |
| 60 | apps/web/src/lib/collab.ts:332 | `It conflicts with main. The author needs to rebase or merge main into the branch.` | `It conflicts with main.` | |
| 61 | apps/web/src/lib/collab.ts:333 | `main is protected: someone other than the author has to approve and merge.` | `main is protected: it is approved and merged by someone other than the author.` | |
| 62 | apps/web/src/lib/collab.ts:334 | `main is protected: approve the current head yourself, then merge.` | `main is protected: merging takes your approval of the current head.` | |
| 63 | apps/gateway/src/pulls/gate.ts:83 | hint `mark it ready for review first` (draft) | `it's a draft` | |
| 64 | apps/gateway/src/pulls/gate.ts:86 | hint `the author rebases onto main and pushes a new revision (conflicts: x)` | `has conflicts with main: x` | |
| 65 | apps/gateway/src/pulls/gate.ts:116 | hint `X requested changes: push a fix and ask them to review again (or a maintainer dismisses the review)` | `X requested changes; a new revision or a dismissed review clears it` | |
| 66 | apps/gateway/src/pulls/gate.ts:124 | hint `main is protected: it needs N more approving review(s) of head abc from someone with write access other than P, who pushed it` | `N approval(s) required to merge` | run.mjs:1037 (`needs 1 more approving review`), tests/api/protection.mjs:146 (`2 more approving reviews`) |
| 67 | apps/gateway/src/pulls/gate.ts:144 | hint `approval needed from @x or @y` | `approval required from @x or @y` | |
| 68 | apps/gateway/src/pulls/gate.ts:157 | hint `N review conversations are unresolved: resolve them (PUT …) once answered` | `N review conversations unresolved` | |
| 69 | apps/gateway/src/pulls/gate.ts:165 | hint `required checks failed at abc: lint; fix and push` | `required checks failing at abc: lint` | tests/api/ci.mjs:1318 asserts `checks failing` (reason, unchanged) |
| 70 | apps/gateway/src/pulls/gate.ts:168 | hint `waiting for required checks at abc: lint` | `required checks running at abc: lint` | |
| 71 | apps/gateway/src/pulls/gate.ts:174 | hint `the head is behind main: merge or rebase main into it and push, so checks run on what will land` | `main has moved on; updating the branch re-runs checks on what will land` | |
| 72 | apps/gateway/src/pulls/gate.ts:180 | hint `on a protected branch an approver merges, never the author` | `on a protected branch someone other than the author merges` | |
| 73 | apps/gateway/src/pulls/gate.ts:181 | hint `approve the current head yourself, then merge` | `merging here takes your approval of the current head` | web collab.ts:301 shows `hint`; tests/api/collab.mjs:296 asserts reason `approval required` (unchanged) |
| 74 | apps/gateway/src/pulls/store.ts:96 and web index.astro:49 (comments only) | `the author owes a fix` | comment text; the `waiting_on.kind: "author"` field stays, never rendered as a sentence | none |
| 75 | apps/gateway/src/api.ts:700 plus apps/web/src/pages/index.astro:20 | `order: "waiting"` (oldest update first) drives the front page | front page requests `order: "recent"`; keep the API value for clients | |

## ci

| # | where (file:line) | before | after | tests |
|---|---|---|---|---|
| 76 | apps/web/src/pages/[owner]/[repo]/actions/runs/[id].astro:106 | Flash title `This run waits for approval.` | `This run is from a fork and hasn't started.` | run.mjs:430 asserts `This run waits for approval.` |
| 77 | apps/web/src/pages/[owner]/[repo]/actions/runs/[id].astro:107-108 | `…who can't write to this repository, so its workflows don't run until someone who can approves them. Read the pull request's changes first: approved, they run with no secrets and a read-only token, but they run.` | `…who can't write to this repository, so its workflows run once someone with write access approves them. Approved, they run with no secrets and a read-only token.` | |
| 78 | apps/web/src/pages/[owner]/[repo]/actions/runs/[id].astro:130 | Flash title `Waiting for a runner.` | `No runner yet.` | run.mjs:461 asserts `Waiting for a runner.` |
| 79 | apps/web/src/pages/[owner]/[repo]/actions/runs/[id].astro:150 | job meta `waiting` (queued) | `queued` | |
| 80 | apps/web/src/pages/[owner]/[repo]/actions/runs/[id].astro:151 | `needs lint, test` | `after lint, test` | |
| 81 | apps/web/src/islands/JobLog.tsx:203 | `Waiting for the runner to start this job.` | `Queued: no runner has started this job yet.` | joblog.test.mjs (check) |
| 82 | apps/web/src/components/states.ts:42 | run state word `action required` | `not yet approved` | |
| 83 | apps/gateway/src/ci/store.ts:637-638 | check output title `This run waits for approval`; summary `…don't run until someone who can approves them: Approve on this run's page…` | title `This run is from a fork and hasn't started`; summary `…its workflows run once someone with write access approves them: Approve on this run's page or the pull request, or POST …` | |
| 84 | apps/gateway/src/ci/store.ts:851 | 403 `This workflow run is waiting for approval; approve it to run it` | `This workflow run has not been approved yet` | |
| 85 | apps/gateway/src/ci/store.ts:660 | 403 `This workflow run is not waiting for approval` | `This workflow run has no pending approval` | |

## platform

| # | where (file:line) | before | after | tests |
|---|---|---|---|---|
| 86 | apps/gateway/src/api/v3-orgs.ts:32 | `You must be an organization owner` (hint `ask an owner of the organization`) | `Only organization owners can do this` (hint: `organization owners`) | |

## code

| # | where (file:line) | before | after | tests |
|---|---|---|---|---|
| 87 | apps/web/src/pages/[owner]/[repo]/index.astro:184 | sidebar `Waiting on review` (list of open pull requests) | `Open pull requests` | |
| 88 | apps/web/src/pages/[owner]/[repo]/pulls/index.astro:50 | `Waiting on {author}` (attention: true) plus `: required check X failing` | `{author} is on the review comments` / `required check X failing` (no attention styling) | run.mjs:1042 asserts `Waiting on builder` plus the check text |
| 89 | apps/web/src/pages/[owner]/[repo]/pulls/index.astro:52 | `Waiting on review: names` / `Waiting on review` | `Ready for review` | |
| 90 | apps/web/src/pages/[owner]/[repo]/pulls/index.astro:53 | `Ready: names can merge` / `Ready to merge` | `Approved by names` / `Ready to merge` | |

## Counts

web 40 (rows 1-40), collab 35 (41-75), ci 10 (76-85), platform 1 (86), code 4 (87-90). Total 90. Row 74 is a comment-only change, kept for completeness.

## Notes

- Front-page name: sections.home label in apps/web/src/lib/nav.ts:44, `<Layout title>` and `<h1>` in pages/index.astro:104-105, AppHeader.astro:49 (aria-label `githost, Needs you`), pages/404.astro:12 and pages/500.astro:15 (`Go to Needs you`), pages/-/ui.astro:204 and :230. Excluded here; one rename covers all. Tests: ui.test.mjs:43 and run.mjs:214 assert `Needs you`.
- Rows tests assert on: 4, 9, 12, 13, 15, 18, 20, 23, 29, 30, 41, 45, 66, 76, 78, 88 (files: tests/web/run.mjs, apps/web/test/ui.test.mjs, tests/api/protection.mjs). Section ids (`ready-h`, `await-h`, `blocked-h`, `author-h`, `await-none`) are asserted; keep the ids when retitling. run.mjs test names at :824 and :856 describe the old framing ("waiting on the author", "awaiting a verdict") and should be reworded with the copy.
- Equal choices (row 9): the front page renders Approve as a primary-looking `btn-approve` beside a plain `Reject…`. Copy alone doesn't fix it; style the three choices alike. The same holds for ReviewForm's order (Comment, Approve, Request changes), which is already reasonable.
- Styling that carries the stance without words: `attention: true` and the `.wait.attention` rule (pulls/index.astro:117-118, pulls.astro), `.waiting-author` in PullHeader.astro, and the `wait`/`bad` classes in MergeBox. A failing check or a draft is information, so a quiet style fits.
- Counts (`<span class="count">` in the four front-page h2s, the Open/Closed counters in SubNav, `openPulls` on the repo tab) are information as long as they sit beside a fact and never on a "needs you" header; row 2/4/12/15 heading renames remove the pressure. No change proposed to the counters themselves.
- `waiting_on` and `waitingOn` (kind author/reviewers/merger/nobody) are API data and the GitHub-compatible blocker `rule`/`reason` values (`approval required`, `checks failing`, `checks pending`, `draft`, `conflict`) are asserted by tests/api (protection.mjs:145-252, ci.mjs:1315, collab.mjs:296). Only the human `hint` text is proposed for change, not the field names or reason codes.
- The check named `Approval required` (ci/store.ts:637 area, asserted in tests/api/ci.mjs:547, apps/gateway/test/ci.test.ts:340, run.mjs:431) is a GitHub-style name; renaming it (for example `Approval pending`) is a bigger API change, left out.
- Stray neutral facts kept: `Approve and run` button (names its effect), `authors can't approve their own pull request` messages (collab.ts:321, viewer.ts:62, api.ts:454/475, routes.ts:764), `Changes requested by X`, `Approved by X at the current head`, and notification REASON words. Activity wording `opened review` / `review N` (EventItem, ActivityFeed) uses "review" where GitHub says "pull request"; not a stance issue, noted for the name pass.
- Validation errors in gateway ci/api/issues/accounts (`X must be a string`, `name is required`) are API-contract text and were not treated as tone problems.
- No code was edited. Line numbers drift once rows are applied; apply by string, not by number.

## What landed in the copy change (design-sys, 2026-12-10)

Branch `proposal/design-sys/copy`, first commit 7758c90 on main f2e0116. Strings only: no rename, no restyle, ids and classes kept. Where it differs from the "after" column above:

- Ready rows (38–40, 88–90): the `ready` logins are people who can merge, not approvers, so "Approved by names" would be wrong. It's "Ready to merge: names", parallel to "Ready for review: names".
- Author with a failing required check (41, 88): the list row reads "Required check <gate> failing" on its own, and the headline reads "Required checks are failing". "X is on the review comments" appears only when no check is failing.
- The `attention` styling on the author rows stays (that would be restyling). It is carried to the rollout, as Notes says.
- Kept on purpose: "Ask the author to rebase" (an action button; it names its effect), "Since you last looked" / "Lately" / "Mark all as seen", "Copy it now", the sort order, and the "Needs you" name (the Overview rename waits on the owner).
- Not in this change: the gateway hints (63–75, collab; 83–85, ci; 86, platform). collab-lead and ci-lead have been told; the change is theirs to make.
- docs/UI.md gains a "Voice" section: the principle plus the before→after table.
