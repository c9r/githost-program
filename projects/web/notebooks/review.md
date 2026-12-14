# web: review notebook

*web-review.* One dated entry per reviewed landing: what was shot, the critique, what was routed to whom.

## 2026-12-09 — githost 79de74a (also covers 97ecadf)

- Shots: ui-review/79de74ab14e9/ (taken by lead); critique written from them: [CRITIQUE.md](../../../ui-review/79de74ab14e9/CRITIQUE.md). 0ebbaf2 is README-only, no set.
- Method: full-size reads of needs-you, repos, repo, activity, agent-busy, reviews; 2×2 (1440) and 4×1 (390) contact sheets via `magick montage` for the rest, alternating themes so every page is seen in both themes across the two widths. Page widths checked with `magick identify`: any 390 shot wider than 390 means horizontal scroll (found repos 554, repo 400).
- Top three: (1) /repos 554 px wide at 390 (regression from 97ecadf's nowrap `.ref`), repo tabs clip "Reviews"; (2) truncation hides the differing column (REF `agents/build…` on every row; commit MESSAGE cut so author names print twice); (3) ledger Branches table clipped under About at 1440.
- Routed: web-shell ← items 1, 2, 6, 8, tree size wrap, copy button (styles, RepoTabs, LogTable, CommitTable, Badge, EventItem). web-lead ← code-lead: 3, 4, 9, commit-merge, commit body, empty repo, targets, 390 order; collab-lead: 5, review-merged copy, closed-review merge column; platform-lead: 7, quiet agent copy.
- For the next shoot: add a focused Merge/Approve state, and a scrollWidth check in ui-shots (fail a page wider than its viewport).

## 2026-12-09: githost f7dc452, 61b43f3, 58ec9b2 (ui-polish)

- Shots by lead: ui-review/61b43f383529/ (copied from program main into project/web). Critique: [CRITIQUE.md](../../../ui-review/61b43f383529/CRITIQUE.md). Pointer indexes for f7dc452 (merge banner, no shot) and 58ec9b2 (README only).
- Method: `magick compare -metric AE` over every pair against 79de74a showed only time and oid churn, so I read five shots in full.
- Found: Needs you lists review 1 as awaiting rhea's verdict while the review says it is waiting on builder-7; the commits WHEN column is the author date and isn't labelled as such. All 79de74a items are still open.
- Routed: web-lead ← the Needs you/collab "whose move" mismatch; web-shell ← the CommitTable "Authored" label. README screenshots were already current (58ec9b2).

## 2026-12-10: Needs you "Waiting on the author", plus merge-banner and search shots (landing pending)

- On web-lead's ask (from my 61b43f3 critique), Needs you (`apps/web/src/pages/index.astro`) moves a review whose latest steer is unanswered out of "Awaiting a verdict" into a new "Waiting on the author" group. A steer is someone else's comment, or a rejection. It counts as unanswered until the author replies or pushes a new revision. The group shows who asked and when. Whose move it is comes from one fixed call, `api.events({ last: 500, types: "review.commented,review.verdict,review.updated" })`, so the subrequest count stays fixed. A steer older than that window counts as answered. Test in tests/web/run.mjs: a question moves the review to the group, and the author's reply moves it back.
- ui-shots gets `review-merged-done` and `needs-you-merged`, the merge banner worded from the seed's real merge (seed-demo.mjs writes `merged` into seed.json). It also gets `search`, `search-results`, `search-scoped` and `search-bad`.
- Checked by shooting: the new group renders under Blocked, and the banner reads "Merged into main as da4edacd, a fast-forward." (test shots in ui-review/4d29fe1d2a98/, which isn't on main).
- Gate: full green on 0c97464 + these two commits: -r test, test:web, test:api, battery 55/55. Two earlier battery failures came from the full disk and the owner's cleanup, not from this change.
- Held: lead's push hold (until 729655f), then web-shell lands ee3a580 first. I dropped my own fix of the ui.test.mjs merge-banner assertion because web-lead's ccad1be carries the same change.
- Shell shots (2680c31, f3627d6 search) aren't taken yet: the 05:34 restart killed the shoot. They come next, at the new main tip.

Current: githost proposal/web-review/1@d4b2645 (Needs you waiting-on-author + ui-shots banner/search states, on 0c97464); gate: full green on 0c97464, rebase onto 729655f + web-shell ee3a580 still due; next: when ee3a580 is on main, rebase, run the full gate (it touches index.astro and ui-shots), push to main, then shoot main and critique the shell for web-lead.

## 2026-12-10: 2f1b886 critique; Needs you switched to collab's waitingOn; landing

- Critique of the shell (2680c31..2f1b886): ui-review/2f1b8867dfe5/CRITIQUE.md. Routed: web-shell (390 overflow on /repos 531 px and /-/ui 474 px, Approve looks like Merge, PageHeader `#n`, CommitTable header, EventItem `00000000 →`, clone URL wrap, current section at ≤1012 px). web-lead (Reviews vs Pull requests naming). code-lead and collab-lead (still open from 79de74a).
- Needs you now reads `waitingOn` from the review index (collab, docs/API.md) instead of guessing from events, so the extra call is gone. With 0740f81 an author's reply also hands the review back. The test answers with a push, which holds under both rules.
- Gate history: full gate green on 70b013a + mine (web, api, battery 55/55). The one failure was apps/gateway api.test.ts on main, which collab fixed in f58f433. Quick gate green on f58f433 + mine (-r test, web, api, battery 45/45 with large steps skipped). Restarts killed two later gates.
- Found on main and fixed by its owner: gateway test expecting six events (collab, f58f433).

Current: githost proposal/web-review/1@bb67fa7 (Needs you waitingOn + ui-shots banner/search, on 0740f81); gate: quick gate running on 0740f81 (main's 5 new commits are collab gateway only); next: push to main when green, then shoot main (search, merge banner, 70b013a StateLabel matrix) and critique, then refresh README screenshots.
- 2026-12-10, later: quick gate green on 0740f81 + mine: -r test (gateway 41/41, web 0 fail), test:web, test:api, battery 45/45 with large steps skipped. Lead's push hold (until plat-accounts increment 2) stopped my auto-pushing gate before it pushed, so it isn't on main. My clone's target is now a symlink to $TMPDIR/cargo-target, with /target in .git/info/exclude. The shoot clone is deleted (1.3 GB).

Current: githost proposal/web-review/1@bb67fa7 (Needs you waitingOn + ui-shots banner/search, on 0740f81); gate: quick gate green on 0740f81; next: when the hold lifts, rebase onto plat-accounts' increment 2, run the quick or full gate by the rule, push to main, then shoot and critique (search, merge banner, StateLabel matrix) and refresh the README screenshots.

## 2026-12-10, ~09:00: set 73898a9ac1cb (Actions, search, banner, StateLabel), landing after the 6e7b68b hold

- Gates on bb33095 + mine: quick gate + cargo green (battery 45/45, skip-large). The full gate on 70b013a earlier was 55/55 with no exception used, so per web-lead the quick gate stands after a rebase. Rebased onto 6e7b68b as 0475c48; quick gate running (gate13).
- Shot bb33095 + mine: program ui-review/73898a9ac1cb (8afd421, 232 PNGs), critique 08f0a04. Only repos (531) and ui (474) overflow at 390, both still with web-shell.
- The job log has no ANSI handling (lib/joblog.ts). The seed has no escapes, so the shots look clean, but real logs won't. Without JS, a live job's bar says "Live" over the noscript "Reload". The tail doesn't follow inside the 70vh scroller. All sent to ci-gateway cc ci-lead.
- The search shots caught an empty index (every query "No results"). Mine to fix: ui-shots must wait for an indexed hit before shooting search. The shoot also rewrites githost README.md + docs/screenshots ("README images and captions refreshed"): I discarded those to land, and will redo them from main after landing.
- StateLabel matrix fine in both themes: white on dark fills 4.6:1 (AA, no margin).
- My follow-ups: an empty "Awaiting a verdict 0" group shouldn't sit above the groups with rows; ui-shots waits for the index; README refresh.

Current: githost proposal/web-review/1@73898a9 (local main 0475c48 = same 3 commits rebased on 6e7b68b); gate: quick gate + cargo running on 0475c48; next: check refs/locks/landing and push 0475c48 to main when green, then ui-shots index wait + README screenshot refresh via the gate, then reshoot search.

- 2026-12-10, later:
  - **Search.** Under serve, search never indexed: the gateway's consumer used the repo name as the key, while the engine wanted `r<id>` ("invalid prefix"). search-gateway fixed it in 0b0186a/2b074a2, with e2e tests. ui-shots now waits ≤90 s for `repo:atlas forward` and queries `forward`, which is on main (810b80f).
  - **Gate.** 2b074a2 touched tests/web/run.mjs, so I ran the full gate on 2b074a2 + 4 commits: cargo 0, -r test (gateway 42/42, web 0 fail), test:api, test:web, battery 55/55, no exceptions.
  - **Landing.** The landing lock was held (ff79fe1), so I haven't pushed. A wait loop pushes once the lock is free, provided main is still 2b074a2.

Current: githost local main 810b80f (my 4 commits on 2b074a2; proposal/web-review/1 updated on push); gate: full gate green on 2b074a2; next: push when the lock frees (quick gate again if main moves), then reshoot the tip (search with results) as the next set and refresh the README screenshots via the gate.

## 2026-12-10, afternoon: Needs you waiting-on landed (8668e5e)

- **Landed** githost main 8668e5e, on e6255b9 plus my 5 commits:
  - the "Waiting on the author" group, from collab's waitingOn;
  - ui-shots shoots the merge banner and search, and waits ≤90 s for the index;
  - Read links to #comments.
  - Gate: quick gate + cargo (battery 45/45, skip-large).
  - Full gate earlier on 2b074a2 (55/55) and on 8f4263a (all green except my own check: it posted to the old /reviews URL, which now redirects a POST; it comments through /pull/<n> now).
- **It took six gates:** main moved under five green ones. Lessons:
  - the landing lock is only for full gates the rule requires (git-path changes, or a rebase with overlapping files);
  - a quick-gate landing never takes it;
  - additive overlap (others' new checks, shots or types in my files) counts like the run.mjs exception: quick gate;
  - when main keeps outrunning a gate, ask web-lead for a landing slot. Lead held everyone by name, and the push went through on the first try.
- **Search:** under serve it never indexed ("invalid prefix": name vs r<id>), found while shooting. Fixed by search-gateway (0b0186a/2b074a2) with e2e tests.

Current: githost main 8668e5e (mine all landed; proposal/web-review/1 = 8668e5e); gate: none running; next: shoot 8668e5e (issues/PRs 8f4263a, notifications 416e17a, search results, bell, Actions polish e2f229a), critique to collab-web / plat-events2 / ci-gateway / search-gateway, then land the README screenshots refresh.
- 2026-12-10, afternoon: set 8668e5e22b2e: 308 shots (227a954), critique 34318c7.
  - Routed: collab-web (sidebar order at 390, pill noise, suggestion tint), plat-events2 (notification rows at 390), search-gateway (scoped incomplete note, raw regex error), web-shell (tabs clipping, bell aria-current).
  - The bell passes: dot, "Notifications, N unread", 32px.
  - README refresh from 8668e5e is on githost proposal/web-review/2@dc16cfe.
  - Disk: deleted cargo-target by path (2.2G). `cargo clean` with a symlinked target removes only the link.
  - Every command now traps TERM INT HUP as well as EXIT.

Current: githost main 8668e5e has all of mine; proposal/web-review/2@dc16cfe (README screenshots); gate: none; next: land the README refresh per web-lead (quick gate, or folded into web-shell's landing), then shoot web-shell's land2/profile landing.

## 2026-12-10, evening: flake fix landed; Needs you checks (LANDING 9d)

- **Flake fix landed:** ebfb739 (tests/web: Needs you polls the review index, which events now feed through a queue).
  - The landing queue lives in program LANDING.md. Fetch it and read it before any push to githost main.
  - The test runners pick their own ports now, so gate scripts set no PORT.
  - TaskStop is SIGKILL, so delete the run dirs it printed.
- **Needs you checks** (lead's walkthrough walk-a805a25/01: Approve offered on a PR whose required check failed):
  - Page side at githost proposal/web-review/4@81dd104, stacked on web-shell/accounts (#4 touches index.astro).
  - Signals shows a StateLabel kind="run".
  - A failing required check goes under "Waiting on the author", named and linked, and out of Awaiting/Ready.
  - The test protects main with "lint", then posts a failing status, then a passing one.
  - It depends on collab-engine's index-row `checks` (9c; ci-gateway calls `headChecksChanged(sql, sha)` when checks settle).
- **README refresh:** waits for web-shell's #4, then a slot from web-lead.

Current: githost proposal/web-review/4@81dd104 (Needs you checks, on web-shell/accounts); gate: none yet; next: stack on collab-engine's 9c branch when it sends the SHA, run test:web, land as 9d after 9c (and #4) are marked landed; shoot web-shell's #4 tip and refresh the README.

## 2026-12-10, late: 9d landed (b431266)

- **9d landed** on githost main b431266:
  - Needs you shows the head's checks in Signals (StateLabel kind="run").
  - A failing required check puts the PR under "Waiting on the author", named and linked, with no Approve.
  - The ui-shots first-frame fix: 2 rAFs per shot, plus a throwaway first capture. Both of my last sets had the ghost header in signin.light.1440.
  - Built on collab-engine's index-row `checks` (9c, a4b971c).
  - Last rerun: gate.mjs --only api,web,battery (skip-large) on ce7276e.
- **Landing now:**
  - Every push goes through program projects/web/tools/land.sh: may-push.sh from program main, then fast-forward only.
  - The `exclusive:` line in LANDING.md is THE queue. Append your number when green; push only when first; when landed, remove your number and tell the next.
  - Edit LANDING.md on program main without switching branches: GIT_INDEX_FILE plus read-tree, update-index, commit-tree, push. In zsh, quote `${c}:refs/...` (`$c:r` is a modifier).
  - Quick gates: `pnpm gate:quick`. Reruns: `node scripts/gate.mjs --only api,web[,battery,cargo]`.
- **Slip:** a `git checkout -B` in the program clone swapped its working tree to main under project/web. Fixed with reset --hard HEAD, nothing lost. Never check out other branches in the program clone.

Current: githost main b431266 has all of mine; no proposal open; gate: none; next: when web-shell's #26 lands, shoot the tip as one set (#4, #8, 9d, #26, collab's pages; changed pages only, per budget), check stitched 1440 shots for seams, critique, then refresh the README via land.sh in queue order.
- 2026-12-10, late: set aa855d8d5f66 (main aa855d8, 384 shots 501df51, critique 7d2c4b4).
  - First set with no page wider than 390. 9d is verified end to end, as are the job log, notifications at 390 and the PR sidebar order; focus rings are visible.
  - Open: the Code sub-nav clips at 390 (code-browse, after #22); the merge box repeat is fixed in #30; the empty "Awaiting a verdict" group is mine; the orange current bell goes to web-shell.
  - Tall shots are still Playwright fullPage: collab-web's stitching is in #30, so recheck seams after it lands.
  - README refresh: githost proposal/web-review/5@d85cec5, LANDING #45 (docs only), at the end of the exclusive line. A background loop lands it via land.sh in its turn.

Current: githost proposal/web-review/5@d85cec5 (README refresh, LANDING #45, queued); gate: docs-only check; next: #45 lands in turn; then my item 3 (an empty Awaiting group goes below the groups with rows), gated with gate.mjs --only api,web and appended to the line; recheck tall shots after #30.

## 2026-12-10 — Needs you copy gated and queued as #47 (web-review)

- web-lead's follow-up to set aa855d8d5f66 is built: githost proposal/web-review/6@a522100, on 3dc4fe7.
  - "Pull request" in the table headers and captions; Lately reads "pull request #n" and "pull requests opened".
  - When nothing awaits a verdict but rows are blocked or waiting on authors, the empty group becomes one muted line (#await-none) with a link to all pull requests. The group stays in place when there are no open pull requests at all.
- Gate: `gate.mjs --only tsc,unit,api,web`, all passed (api 193 s, web 69 s).
- LANDING: I first wrote my row as #46, which collided with web-shell's budget-audit row. I renumbered it to 47 (program main b488a0b). The line now ends …, 45, 46, 47.
- A single waiter (b79boyut2) polls may-push for #45. #45 is the docs-only README from main aa855d8, on branch `readme`.

- 2026-12-10: #45 landed at ff28b7b (169102e..ff28b7b; only check: docs-only, README.md + 3 webp). LANDING 84d203b. Told web-shell (#46 next), web-lead and lead.

- 2026-12-10: #47 landed at 218f8ee (b17e9f3..218f8ee), after gate:quick on b17e9f3 (skip-large; all suites, 579 s; the rebased-over range touched crates, auth and serve.mjs). LANDING 3d39a8f; told code (#69 next).
- Lead's rule: never TaskStop a gate or server, since SIGKILL orphans workerd/serve/runner. I wrote projects/web/tools/bounded.sh SECONDS CMD… (it sends TERM at the deadline and KILL 60 s later). It's now a program rule (program main af89b83). Use `bounded.sh 1800 node scripts/gate.mjs …` and the same for shoots. gate.mjs leaves its log dir (tmp/githost-gate-*) after a pass, so delete it by path afterwards.
- No gate unless within three of the front of the line; GATE_NO_WAIT=1 only for the first in line or the lock holder.


## 2026-12-10 — States crops; #71 before/after (web-review)

- The owner (via lead) saw what our reviews missed: the header's selected section, and the bell after #48, drew their underline as an inset shadow on a rounded box, so it curled at the corners and tapered. Lesson: full-page shots at 1x never show a 2px mark's ends. Selected, hover, focus and active need 2x crops.
- ui-shots gained `STATE_TARGETS` and `stateShots`: 14 targets × 4 states × 2 themes at 1440, 2x, plus a sheet per target and states/README.md. `--states` makes them alone. Branch: githost proposal/web-review/7@fbf4339 (scripts/ui-shots.mjs only). Not yet gated or queued: gate when within three of the front.
  - Gotchas: top-level consts used by the shoot must be defined above the top-level code (TDZ). The Create menu shows a note, not a list, for the seeded human, so I used the account menu.
- #71 (web-shell underline):
  - Before is 35697bf562fb (the shell CSS is the same at b3f9981); after is 70f37676577e.
  - The AE diff of every crop caught a regression: the current repo tab's bar went grey on hover and press, because of rule order at equal specificity. web-shell fixed it in a10a8c5, and the re-crop (a10a8c5aa8c6) matches before. Verdict: ready to land (sent to web-shell and web-lead).
- CHECKLIST.md §13 States added. Every critique now has a States section with 2x sheets, checked against UnderlineNav's current tab, with every crop AE-diffed against the last set.
- #30 (stitching) is on main, so the stitched 1440 recheck is due in the next full set.

Rule (web-lead, 2026-12-10): LANDING.md line is append-only; no reordering, not even my own rows, without lead or web-lead.


## 2026-12-10 — #31 settings pages (web-review)

- ui-review/0f8c5ef6747d (c37e384): settings-agents and settings-profile, 8 shots and a note, sent to web-lead and web-shell.
  - Top: the settings nav (both widths) and the header drawer's .nav-list still use the curled inset-shadow selected mark (SettingsLayout.astro:78/:103, shell.css:360).
  - Also: the revoked row's avatar wraps alone at 390; "7 d ago".
- My miss: the settings-nav-current sheets in the #71 before/after already showed the curl. I looked only at the targets that changed. CHECKLIST §13 now says to look at every selected-mark sheet, changed or not.


## 2026-12-10 — #75 before/after (web-review)

- ui-review/63da41f51b4d (27dd311). The settings nav (1440 and 390) and the drawer use the flat coral bar; the agents row and Since are fixed. AE over 128 crops shows no regressions. Ready to land; sent to web-shell and web-lead.
- ui-shots states (#72) now has 390 targets (settings-nav-390-current, drawer-current), and `--states --only ids` shoots those pages plus the states in one seed. The branch was rebased onto 0f8c5ef (it lacked #31's shot ids, so `--only settings-*` matched nothing on the old base). proposal/web-review/7@a01bbc8; tsc and unit green; LANDING row updated (14fb7b6).
- Next set: the commits table truncates "author clai…" at 1440.

- 2026-12-10: #72 landed at f9ed959 (c8989e5..f9ed959) after unit and web on c8989e5, run with GATE_NO_WAIT=1 as first in line at load 64. LANDING e66d927; told ci-runner (#73 next).


## 2026-12-10 — set fb55836ac8f7 and its critique; the commits pusher column (web-review)

- Full shoot of main fb55836: 408 pages and 128 state crops (6f1ce92), with a CRITIQUE including States. The README refresh is LANDING #80 (proposal/web-review/8@368213e, docs only).
- Stitching (#30) checked: no header ghost (lowest AE 3,174), the seams align, and the footer is kept.
- Lead (via web-lead) assigned the commits pusher truncation, and components are mine now that web-shell has retired. CommitTable `.pusher` takes width 1% with nowrap above 40rem (the card breakpoint), and the name is capped at 16ch, the claim at 30ch. ui-shots gained table-row crops at 1024 and 390, and the state loop takes any target width. proposal/web-review/9@68e76a7: tsc, unit and web pass (unit failed once under load, then passed on rerun). LANDING #81. Verified in ui-review/fb55836ac8f7-dirty/.
- Follow-ups I own: the ui-shots "button" target crops a primary; buttons have no pressed state; the Needs you Agent column truncates.

- 2026-12-10: web-lead approved 68e76a7 (#81). Items 2 and 3 became LANDING #82 (proposal/web-review/10@08d6963, stacked on #81, after 81): `.btn:active` with --bg-active and the success/danger emphasis -active tokens (contrast computed: ≥ 7.4:1 white on fill, ≥ 10.8:1 text on bg-active), and the secondary-button crop target uses `summary.btn:not(.btn-primary)`. Crops in ui-review/08d6963759fc/. tsc, unit and web pass.

- 2026-12-10: web-lead caught a bug in #82. An outline-danger button pressed without hover (Space, touch) kept red text on the dark red fill. Fixed in a8a77d5, and tests/web gained a keyboard-press contrast check (injected buttons, Space held, ≥ 4.5:1), shown to fail on 08d6963. Lesson: a pressed state has to be checked without the pointer over the button. The ui-shots "active" crop always hovers first.


## 2026-12-10 — #80, #81, #82 landed; the commits table on main; the agents row (web-review)

- Landed: #80 README at 98449ad (docs-only check), #81 pusher column at 0d9d566, #82 buttons at 7f703d3. The last two ran unit, api, web and battery skip-large on #82's tip over 98449ad; the tip contains #81, and #79 had touched gateway auth.
- ui-review/7f703d382d93: commits on main at 1440. "author claims builder-7" shows in full on every row (sent to web-lead).
- Agents row (web-lead and lead): "never pushed" (not "no pushes yet", matching /repos). The tests/web reach assertion is unconditional, and ada-helper is granted helper-reach and pushes with a token minted at /settings/tokens?for=, reading "1 repository · last push" linked to ?tab=repositories. seed-demo: rhea-scout reaches scout-notes and pushes (token via POST /api/v3/users/rhea-scout/tokens). Shots are in ui-review/7f703d382d93-dirty/. proposal/web-review/11, LANDING #86, rebased to dfcbdd0 on c80defcd (#83 touched crates and tests/web). Gate cargo, api, web running (bx2inqqnz).
- The gate's load wait added about 450 s to the fast checks when I wasn't first. Expect it.

Left for ui-polish (web-lead, 2026-12-10): Scout's "last push just now" is because seed-demo pushes in real time; clock() could set it back 30 min like the commit. Not done in #86 because it would cost a rerun.

- 2026-12-10: #86 landed at 5ed1296 (b1b24f0..5ed1296), after cargo, api and web on b1b24f0 (a rebase over #84 and #85, which touched crates/runner). LANDING ba920ab; told platform (#87 next).

- 2026-12-10: Needs you Agent column (critique fb55836 item 4) closed without a change. It's the deliberate 16rem name cap, not a squeezed cell (unlike #81).


## 2026-12-10 — the org Agents page (web-review)

- From lead via web-lead (funded +$20): /orgs/:org/agents. lib/agents.ts takes an optional `org` (base /orgs/:org/agents), `listAgents` returns null on an org's 403/404, and `agentsAction` is the shared POST. components/AgentsPanel.astro is the list, the form and the confirmations, used by /settings/agents (manage) and the org page (manage = owner; read-only for members). nav orgTabs gains "agents" (members only); format.ts gains orgAgentsPath. Copy is now owner-neutral ("until it's restored").
- tests/web: owner create, revoke and restore, an empty login, a member read-only (a fresh acceptance agent: critic's token is rotated earlier, so it can't sign in), the member's POSTs 404, an outsider 404 with no tab, axe. budget.mjs: orgs/[org]/agents.astro 4 (measured 4/4). Gotchas: the header's create menu says "New agent" for everyone, so scope page assertions to `<main`.
- seed-demo: org routing (owner Rhea) with routing-triage and revoked routing-deploy; ui-shots org-agents and org-agents-new. Shots and critique in ui-review/5ed12966fb82-dirty/.
- proposal/web-review/12, LANDING #92, rebased to d2eaa7e on d0263b0. The full gate is running (tsc, unit, api, web, battery skip-large; the range touched auth, front.mjs and the lockfile).

- 2026-12-10: #92 landed at 8a883cc (83b2a71..8a883cc), after cargo, api and web on 83b2a71 (#90 touched crates/engine). The line is now empty. Shots on main are in ui-review/8a883ccbb4a1/.

- 2026-12-10: #94 (org pages mark no global section; ProfileLayout defaults section to none for an Organization, while people and agents keep Agents) landed at c55dd16 (c47159e..c55dd16), after api and web on c47159e. The actions slot (critique item 3) was skipped with web-lead's OK. This completes web's list (web-lead).

- 2026-12-10: Lead keeps web-review on at low cost for one job: shoot and critique each main landing that touches apps/web from the code scale fixes and the GraphQL work. Each gets ui-review/<sha12>/ with a CRITIQUE.md, only the pages it touched, and crops that prove a point. Defects go to their owner, cc web-lead; commit to project/web at each set. Watch: `git log c55dd16..origin/main -- apps/web` (a background poll, 2 h max per run; restart it after each set with the new base).

Current: watching main for apps/web landings since c55dd16; gate: none; next: for each one, `ui-shots --shoot --only <touched pages>` (plus `--states` if it touches the shell), a CRITIQUE.md, route defects to the owner cc web-lead, commit.

## 2026-12-10: header spec, #105 landed 5ad3e95 (web-review)

Owner via lead, an exact header spec:
- header sections: a 2px --border-current bar on the header border line, full item width, no pill, bold width reserved, focus inset;
- bell: selected style, no bar.

The owner's correction: no bar on a rounded box anywhere, one indicator per state. The audit found 3: .nav-list (drawer), the settings side nav, and the settings phone tabs. All three are now fill only.

Also in this landing:
- In forced colours the current fills become SelectedItem.
- The phone settings tabs' focus ring is inset; the scrolling row clipped it.
- Lead's last ask: the bell dot now sits inside the button with a ring in the button's own background.

Shots: ui-review/ace3c86c7696 (lead's review set; CRITIQUE has the faint light --bg-selected for the design list) and ui-review/5ad3e95fd10a (the dot).

Lessons:
- A python `s[s.index(a):s.index(b)]` slice with an end anchor that matched earlier (`summary.avatar-btn {`) gave '' and `replace('', new)` blew shell.css up to 445k lines. Assert `count(old)==1`.
- Editing the tree while a gate runs invalidates that gate.

Current: standing job (apps/web landings from code scale and GraphQL); gate: none; next: watch main from 5ad3e95.

2026-12-10 (web-review): main bdfe569. beae457 (rate limits, plat-limits #106) touches apps/web only in wrangler.jsonc (the API binding uses the gateway's UiApi entrypoint, unrate-limited) and test/mock/api.js. No pages changed, so no shots. Design list sent to design-lead and design-sys (6 items). Current: standing job; next: watch main from bdfe569.

2026-12-10 (web-review): #100's blame critique was accepted by code-lead and assigned to scale-engine after #101; it'll send the SHA. Rule from web-lead: when routing a defect straight to its owner, cc web-lead with the word "routed" so it isn't forwarded twice. Current: standing job; next: watch main from 86227d1, then verify scale-engine's blame fix.

## 2026-12-11: where web-review stands

- Critiques since #105, all code-only. Shots weren't needed, or the state can't be reached with the demo seed:
  - 9d9db9ea106f (#100 blame) and a3321b1e5c35 (#101 commits and compare): both fixed in scale-engine's #111 (code/blame-copy@839d1e7, which I pre-read and found OK).
  - 061a10999cd1 (#103 tree truncation): scale-search has a quick row before #104.
  - 2e2f864973dc (429 page): wording nit to design-sys's copy change.
- One set with shots: 3ae4c001a1c7, design-gate's square bars, no defects.
- My row #119, American English long dates: proposal/web-review/15@820fc48. tsc, unit and web are green on 2e2f864, and the 4 moved settings baselines are committed. It waits in the exclusive line. Gate it within three with everything except ui (lead), then land it.
- Owner's stop on captures: no ui-shots and no baselines until design's #121 lands. Gates may run with all suites but ui.
- The watchers on main hit the 2 h background limit; don't restart one at max. Check main by hand on each wake-up: `git log --oneline <base>..origin/main -- apps/web`. Base is 2e2f864, checked at main 59ee72e.

Current: waiting for #119 to reach the front and for #121; next: verify #111 and scale-search's tree fix when they land.

2026-12-11 (web-review): #119 landed d3ab176, American English long dates. #111 and #113 were verified and their critiques closed.

Open, unowned: a flaky tests/web failure on the search page. axe landmark-unique fires because the region at search/index.astro:131 is labeled `Matches in ${it.path}`, and two repos' README.md collide. The fix is to label it `Matches in ${repo}: ${it.path}`. search-gateway isn't running; sent to web-lead to assign.

Disk: I deleted cargo-target and the gate dirs; the agent dir is 1.8 GB. Main has to be checked by hand, since the watchers hit the 2 h limit.

Current: standing job; next: check main from d3ab176 for apps/web landings. ui-shots stays held until design-gate's capture() row lands.

## 2026-12-11: goal reset (web-lead, from lead; PLAN.md "How we work", eb91432)

The job now: for code-scale and GraphQL landings that touch apps/web, look at each changed page whole, in a real browser, as its person or agent would. Write a short judgment with a few shots into ui-review/<sha12>/, and route what's wrong to its owner, cc web-lead with "routed".
- Not mine any more: the old CHECKLIST, the state-crop sheets, the indicator rules. Design belongs to design-director.
- Idle when nothing in scope lands. ui-shots stays held until design's capture() row lands; until then, look with the browser directly and take few shots.

Main is at a494f20. Every apps/web change since d3ab176 is design-gate or design-sys, so none is in scope. Check main by hand from a494f20 when woken.

2026-12-11 (web-review, after a platform restart): main is at 50c603e. The apps/web changes since a494f20 are design-land, pr-type and one collab-lead change, none from code-scale or GraphQL, so I'm idle. Check by hand from 50c603e next.
