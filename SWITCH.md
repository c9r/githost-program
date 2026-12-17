# The switch: every change old main made after the port branched

*(lead, 2026-12-15)* A reference, not a gate: the 147 commits old githost main made after the port branched from it, listed so whoever owns an area can see what there is to carry across. Nobody needs to mark rows, so "open" here says nothing about whether a change is on main. The question is whether main does everything old main did for the people and agents who use it, as well or better. githost's history was rewritten later the same day, so the commits below are from before; old main is now 2d04e1f10^2.

| Commit | Date | Change | Paths | State |
|---|---|---|---|---|
| 807a7955f | 2026-12-14 | projects: the view query (parse, match, edit one qualifier, explain a typo), with its tests | apps/gateway apps/web  | open |
| 7bdf56617 | 2026-12-14 | projects: a quoted phrase in the view query matches whole | apps/gateway  | open |
| efa2f6c08 | 2026-12-14 | projects: the filter box is the written query; layout, group and q in the URL, the old keys still answering | apps/web  | open |
| f6f82b1d1 | 2026-12-14 | projects: views.yaml, read loosely and written one entry at a time | apps/gateway apps/web  | open |
| 57b290b9b | 2026-12-14 | projects: the page opens on a saved view and writes views.yaml from the view menu | apps/web  | open |
| 9fcb38a65 | 2026-12-14 | projects: saved views as tabs, with the dot, the view menu, Save and Discard; orbit's seed views.yaml | apps/web scripts/seed-demo.ts  | open |
| a57b8f142 | 2026-12-14 | projects: tests for which view a URL names, its dot, its links and what Save writes | apps/web  | open |
| 5b5cbc19b | 2026-12-14 | projects: the filter box as the written query: tinted qualifiers, its count, what's wrong under it, and suggestions | apps/web  | open |
| 56f448da2 | 2026-12-14 | projects: Discard and Save right after the filter box (on a phone, beside it); the layout switch at the bar's size | apps/web  | open |
| 10f87e043 | 2026-12-14 | projects: the current view's tab centered in its strip; the flash in words; the head's rows closer | apps/web  | open |
| 9b27db161 | 2026-12-14 | demo seed: seed.json names orbit's reader, for frames of what a reader sees | scripts/seed-demo.ts  | open |
| 9b5d7541d | 2026-12-14 | projects: on a phone, the head gives the work back 40px (no gap above the picker, none for an empty summary row) | apps/web  | open |
| 8ac34a919 | 2026-12-14 | projects: Board \| Table at the bar's size; the bar lines up along its top; nothing matching names the query; a conflicting save says how to save over it | apps/web  | open |
| 7b378fcfb | 2026-12-14 | projects: the suggestions stay open when the window loses focus; no classes that don't exist on the view forms' fields | apps/web  | open |
| 267c8ef99 | 2026-12-14 | projects: the page's ceilings with saved views (10 at the root, 11 below it); a view write commits over the read it already made | apps/web tests/web  | open |
| 376e37dc6 | 2026-12-14 | gateway: a missing AnonLimiter refuses anonymous callers instead of serving them unlimited | apps/gateway  | open |
| d53eaadd3 | 2026-12-15 | web: /<name> that's no account is the acceptance repository of that name, for its readers | apps/web  | open |
| a1d3796c6 | 2026-12-15 | gateway: a new issue may name its column and its parent | apps/gateway docs/api  | open |
| 9abb2b9b8 | 2026-12-15 | selfhost: after a local image build, the deploy prunes all of Docker's build cache, not the part plain --force removes | docs/selfhost scripts/selfhost.ts  | open |
| b0bdf26b2 | 2026-12-15 | ui rule: over a column of bordered cards, a head's trailing control ends on the cards' edge | tests/ui  | open |
| e39d8a3b3 | 2026-12-15 | Agents area at 390: summary values beside their labels, one-line heads, states capitalized | apps/web tests/web  | open |
| ae3f03267 | 2026-12-15 | Projects: the list becomes a table | apps/web tests/web  | open |
| 8015dea73 | 2026-12-15 | Bound transcript and job-log reads: 1 MiB transcript pages, a 2 MiB log tail | apps/gateway apps/web tests/api  | open |
| 7210a793d | 2026-12-15 | web, signed out: the not-found page signs in back to the address asked for; an agent says whose it is; a stranger sees an org's Overview only; empty Issues says sign in to open one | apps/web  | open |
| 4f6cbcc51 | 2026-12-15 | gateway/record: transcripts_days is read from the string config.rs gives (it was never honored) | apps/gateway  | open |
| 93264b105 | 2026-12-15 | Engine reads sized from object headers: raw ≤ 100 MB, blame ≤ 1 MiB, archives capped | apps/gateway apps/web crates/engine  | open |
| b063cb6b0 | 2026-12-15 | web: the not-found page's Sign in comes back to the address asked for, however the page got there; a repository row's chip and time apart | apps/web  | open |
| 797645711 | 2026-12-15 | web suite: the agents page and the tokens page say Revoked (e39d8a3b3's capitalized state) | tests/web  | open |
| a50489b39 | 2026-12-14 | Projects: a column's head shows its color, limit and description, and its menu edits them | apps/gateway apps/web CHANGELOG.md/  | open |
| 351491c54 | 2026-12-15 | Projects: a lane's narrow Done rail wraps its head's controls, not its name | apps/web  | open |
| 0eb962b77 | 2026-12-15 | Projects: format the board's files | apps/web  | open |
| 8428b75f4 | 2026-12-15 | Projects: Edit details says the name is the value its issues write, and how the board shows it | apps/web  | open |
| 54aea4398 | 2026-12-15 | api test: a column with issues is refused whatever their number (earlier checks leave others in it) | tests/api  | open |
| 180827e11 | 2026-12-15 | views: views-page's arrangement written out, so the web tests' typecheck stays clear of the app's Locals; the reassign check reads group=, the key the page now writes | apps/web tests/web  | open |
| 11853667a | 2026-12-15 | tests/web: a stranger at /ada sees the public profile; -/profile is audited | tests/web  | open |
| 97ed35daa | 2026-12-15 | ui rule: formatted (oxfmt) | tests/ui  | open |
| 3cc887264 | 2026-12-15 | MCP: bounded inner reads, results cut and flagged instead of refused | apps/gateway  | open |
| 4146b8ff3 | 2026-12-15 | views: design-head's review. Save and Discard at the tab row's end, so nothing in the toolbar moves when a view changes; a refused write leads with what happened (Not saved.) and keeps yours; Saved says the board catches up instead of a yellow banner when the lag is your own commit; an empty result quotes the query as it applied, and Did you mean applies the fix; New view opens toward the trailing edge; the changed tab is named so | apps/web  | open |
| 1d4283157 | 2026-12-15 | PageHeader on a phone: title and status, then the description, then the actions | apps/web  | open |
| 858ff9864 | 2026-12-15 | views: the refused-write doc on the views' error, not the board's | apps/web  | open |
| 0f3a1aafb | 2026-12-15 | Branch and tag lists: one page of refs, never every ref | apps/gateway apps/web  | open |
| 2b8f6d5d8 | 2026-12-15 | build: the default paths never compile the engine for a non-Rust change | docs/contributing docs/selfhost package.json/  | open |
| 5055eb4e1 | 2026-12-15 | serve: not ready, and 503 with Retry-After, while the local engine isn't up | apps/gateway tests/serve  | open |
| df50c2bfb | 2026-12-15 | tests/serve: hold the engine back instead of compiling it | scripts/gate.ts tests/serve  | open |
| 0556daa69 | 2026-12-15 | selfhost check: the page probes sign in with a session, as a browser does; pages never take Basic | scripts/selfhost  | open |
| 10152a38c | 2026-12-15 | views: formatted and lint clean (oxfmt, oxlint; the gateway copies of the parser and views-file change in form only); a commit of the person's own (a view saved, a card moved, a column changed) says the board catches up in its own flash, and the yellow is for lag that isn't theirs | apps/gateway apps/web  | open |
| 045aaab72 | 2026-12-15 | gateway: a deploy refuses a push over 100 MB with a 413 git shows | apps/gateway docs/selfhost  | open |
| 1cdc5cd30 | 2026-12-15 | Silent cuts said: /repos and /agents pages, issue-file comments, pull commits, latestReviews, record and runner flags | apps/gateway apps/web tests/api  | open |
| 7f5120bcd | 2026-12-15 | gateway: enforce the body caps always; drop STRICT and BATTERY_STRICT | apps/gateway docs/selfhost scripts/selfhost  | open |
| 0d9cd4d33 | 2026-12-15 | Branch and tag lists: tips and state in one Repo call (the budget's ceiling of 7) | apps/gateway  | open |
| be38816a1 | 2026-12-15 | conversations: comment names never run out | apps/gateway tests/api  | open |
| 01694adfd | 2026-12-15 | tests/web: main's web suite green again after the signed-out profile and capitalized states | apps/web tests/ui tests/web  | open |
| 5e9342fde | 2026-12-15 | Board: card fields, goal lanes, Next in lanes; the table's empty groups | apps/web tests/web  | open |
| 7d501cc21 | 2026-12-15 | engine: git/trees stops at 7 MB of entries as well as 100,000 | crates/engine  | open |
| 8bbef3320 | 2026-12-15 | engine: fill locks per pack key; a forget never waits on a fill | crates/engine  | open |
| fcab01d67 | 2026-12-15 | battery: the imported large repo's clone is timed again, and checked for the same tree as well as the same commit | tests/battery  | open |
| b739de5fd | 2026-12-15 | Agents and tokens: a revoked agent says why it can't start; ines once on her agent's card | apps/web scripts/seed-demo.ts scripts/ui-pages.ts  | open |
| e31634719 | 2026-12-15 | selfhost check: the over-100 MB push goes to a branch of its own, so git sends it | scripts/selfhost  | open |
| abbab4b5b | 2026-12-15 | web suite: the empty repository's Start project check says what it saw (status, form) | tests/web  | open |
| 9d1362720 | 2026-12-15 | engine: an engine-built fetch streams its pack as it writes it; repack and rewrite log their split | apps/gateway crates/engine  | open |
| e55bb80d0 | 2026-12-15 | gateway: no shared engine for unindexed search; a refused Container start is a 503 | apps/gateway tests/api  | open |
| 1f0585791 | 2026-12-15 | mutes: at most 1,000, refused where they're set; GET /user/mutes pages them with a total | apps/gateway apps/web tests/api  | open |
| 160ca637b | 2026-12-15 | forks/network: bounded lists, with their totals and a truncated flag | apps/gateway  | open |
| d8431d415 | 2026-12-15 | ci: commit-states rolls up in SQL, one row a commit and kind | apps/gateway  | open |
| 64566b3d5 | 2026-12-15 | pulls: at most 100 requested reviewers, refused where they're asked | apps/gateway  | open |
| be42760d2 | 2026-12-15 | issues: at most 100 labels an issue or pull request, refused where they're set | apps/gateway  | open |
| d7971c2e9 | 2026-12-15 | Ref picker: a bounded list with true totals | apps/gateway apps/web  | open |
| fec4aee6a | 2026-12-15 | Ref picker: the list by name, as before (api core's viewerCanPush check) | apps/gateway  | open |
| eac8f3b9c | 2026-12-15 | releases: embed at most 100 assets with their total; the asset list pages in SQL | apps/gateway apps/web  | open |
| dcdd2e499 | 2026-12-15 | Repository lists carry each repository's description | apps/gateway  | open |
| 6cab7890a | 2026-12-15 | reclaim: a rewrite is a job collected by key, never thrown away because a root moved | apps/gateway ARCHITECTURE.md/ crates/engine  | open |
| 3e96b3278 | 2026-12-15 | roadmap: the third layout of a project, from the one board read | apps/gateway apps/web scripts/seed-demo.ts  | open |
| fbf6cc25a | 2026-12-15 | roadmap: design-head's round 2 sign-off fixes: the caption names the days on screen, a ruler label that would show only its tail hides, a goal's span gets its chip off screen | apps/web  | open |
| cf4fff255 | 2026-12-15 | Projects on a phone: one Filter menu on the row with Display, Board \| Table and New issue; Add column's label meets the board's trailing edge | apps/web  | open |
| fbf563bbd | 2026-12-15 | Admin: expire a repository's kept tips now, and release what only they reached | apps/gateway tests/api  | open |
| 2cb5f1d53 | 2026-12-15 | selfhost: keep an R2 rule aborting unfinished uploads after 2 days, and check the lifecycle rules | apps/gateway docs/selfhost docs/using  | open |
| df60b9a4f | 2026-12-15 | web check: the roadmap's switch test reads SubNav's label span | tests/web  | open |
| a7bf6a54b | 2026-12-15 | web: RepoSide imports RefList, not GitRef | apps/web  | open |
| ab53acd5a | 2026-12-15 | gateway: the Repo DO owns every multipart upload it starts | apps/gateway docs/selfhost scripts/selfhost  | open |
| 4b192afec | 2026-12-15 | githostd: no job's slow step delays another agent's start, stop or credential | crates/githostd  | open |
| 58ed5b25e | 2026-12-15 | docs: a push over 100 MB gets the edge's plain 413; import by parts | apps/gateway docs/selfhost docs/using  | open |
| 68c4d51e2 | 2026-12-15 | Board: done keeps a full column in lanes; the phone row holds Filter's count beside three layouts | apps/web  | open |
| e242108e9 | 2026-12-15 | ci: keep CI secrets, and their private key, encrypted at rest | apps/gateway docs/selfhost scripts/selfhost  | open |
| bb3850daf | 2026-12-15 | engine: a ref-delta is copied as a delta, not decoded and written whole | crates/engine  | open |
| d7a5d3241 | 2026-12-15 | selfhost:check: CI secrets are kept (a 503 means CI_SECRETS_KEYS is missing) | scripts/selfhost  | open |
| 06aed3c1e | 2026-12-15 | docs, gateway: stepped pushes sized by what they send | apps/gateway docs/using  | open |
| 3ad5c0d86 | 2026-12-15 | docs, gateway: the push limit as a fact, with no workaround | apps/gateway docs/api docs/selfhost  | open |
| 4c2017e07 | 2026-12-15 | roadmap: a bar holds its title whatever its state; ending after its goal is said as that, not late | apps/web tests/web  | open |
| e1481ec2f | 2026-12-15 | engine, gateway: ref-count refusals state the limit, with no advice | apps/gateway crates/engine docs/api  | open |
| b7cbbe4e7 | 2026-12-15 | gateway: import parts go straight to R2 by presigned URL | apps/gateway docs/api docs/selfhost  | open |
| 7cf3c78bf | 2026-12-15 | selfhost: make R2's S3 credentials (a bucket-scoped API token) and check them through a direct import | docs/selfhost scripts/selfhost scripts/selfhost.ts  | open |
| 7ee73bde9 | 2026-12-15 | web: dates past a month in the site's form; blame leads with the author | apps/web  | open |
| 65fe8252a | 2026-12-15 | One diff budget for compare, a commit and pull request files; compare's states | apps/gateway apps/web crates/engine  | open |
| 901eefdab | 2026-12-15 | fmt: seven files on main | apps/gateway apps/web scripts/seed-demo.ts  | open |
| b674dd425 | 2026-12-15 | selfhost:check: the import check takes /api/repos/<git path> (an acceptance repository has no owner there) | scripts/selfhost  | open |
| df826229e | 2026-12-15 | web: a commit's hover times read as people read dates: "Pushed Dec 8, 2026, 10:00 UTC" | apps/web  | open |
| 74836fe28 | 2026-12-15 | web: every time's hover reads as people read dates: "Dec 3, 2026, 14:03 UTC" | apps/web  | open |
| 3b3610adf | 2026-12-15 | tests/api: the recursive git/trees check expects the 7 MB cap | tests/api  | open |
| f2c9c1392 | 2026-12-15 | gateway: show an issue's parent from the file, else from the repository's top, else as written | apps/gateway CHANGELOG.md/ docs/api  | open |
| 280f5d0c1 | 2026-12-15 | engine: sweep what an earlier process left in the pack cache and tmp | crates/engine  | open |
| b57174f48 | 2026-12-15 | tests: a missing parent reads as written on the issue page and the board | tests/web  | open |
| 7993e13d5 | 2026-12-15 | Code pages date a change by its commit, never by its push | apps/gateway apps/web crates/engine  | open |
| efcf31be7 | 2026-12-15 | CommitWho: the date's hover says Committed | apps/web  | open |
| 7e374f2f1 | 2026-12-15 | The push line on a commit names no ref: a push of several refs records one row per commit | apps/gateway apps/web docs/api  | open |
| d35d3e05f | 2026-12-15 | docs: a push too large says so again, so search finds it | docs/using  | open |
| 7fe5b34b4 | 2026-12-15 | web test: a signed-out agent profile's "for grace" is in profile-owner now | apps/web  | open |
| b314b480e | 2026-12-15 | Projects: under the project picker, what the project is, then how it's going | apps/web scripts/seed-demo.ts  | open |
| c2ceada1d | 2026-12-15 | web check: a project's board signs itself in, so it runs alone under WEB_ONLY | tests/web  | open |
| 9e344db42 | 2026-12-15 | Commit page: two lines carry who, the commit's dates written out | apps/web  | open |
| d2e489d92 | 2026-12-15 | fmt: two test files on main | apps/gateway tests/web  | open |
| fe636393d | 2026-12-15 | gateway, web: a commit's push names its ref, read from what main stores (commit-push-ref) | apps/gateway apps/web  | open |
| 50b603034 | 2026-12-15 | engine: a cached pack another key names is never retired, and a marker naming nothing is filled again | crates/engine  | open |
| 3827c04ab | 2026-12-15 | push: every wait has a bound; the engine logs each receive | apps/gateway crates/engine  | open |
| a6a3d2892 | 2026-12-15 | search: one index build per repository at a time | apps/gateway crates/engine  | open |
| 24ab7c4a6 | 2026-12-15 | gateway: reclaim drops overlap past an eighth of the live bytes, scans for it, and says why it rests | apps/gateway tests/api  | open |
| 8463547db | 2026-12-15 | engine: a reader that stops reading can't hold upload-pack | crates/engine  | open |
| 5bf808bcc | 2026-12-15 | gateway: a reclaim step's error is read without a cast | apps/gateway  | open |
| 8d9a8d9d4 | 2026-12-15 | ui page: the sample commits' pushedBy names its ref, as lib/api's Commit now requires | apps/web  | open |
| db2578629 | 2026-12-15 | ARCHITECTURE: the gateway and engine stay compatible across one deploy, both ways | ARCHITECTURE.md/  | open |
| 5660134e5 | 2026-12-15 | engine, gateway: no answer leaves its request's body in the connection | apps/gateway ARCHITECTURE.md/ crates/engine  | open |
| 893d5bf4a | 2026-12-15 | gateway: a streamed fetch hashes natively and stays under the CPU limit | apps/gateway  | open |
| 9851ce47b | 2026-12-15 | gateway: engine fetches and pushes cross JS once per MiB, not once per piece | apps/gateway  | open |
| b0f5049c8 | 2026-12-15 | gateway: a rewrite never swaps in over a repack of an older pack (E1) | apps/gateway  | open |
| 10dd6e0a8 | 2026-12-15 | gateway: anonymous git gets its own per-IP limit, 429 with Retry-After | apps/gateway docs/api docs/selfhost  | open |
| 92bab5de7 | 2026-12-15 | contract: the gateway and engine checked across one deploy, both ways | .github/workflows scripts/contract.ts  | open |
| 17ef86597 | 2026-12-15 | contract: CI reads githost.ai's own tag, deployed/githost.ai | .github/workflows scripts/contract.ts  | open |
| 399d34520 | 2026-12-15 | contract: CI reads githost.ai's newest deploy tag; a deploy adds a tag, never moves one | .github/workflows scripts/contract.ts  | open |
| 2af0dcea4 | 2026-12-15 | imports: at most 5,000 ref updates, as a push; a bundle header's lines are bounded | apps/gateway crates/engine  | open |
| 94b8174d2 | 2026-12-15 | engine, gateway: a read-only check names every object a repository lost | apps/gateway crates/engine tests/api  | open |
| e0fd5efe5 | 2026-12-15 | gateway: an org agent's chain counts only while each person in it is a member; an admin's revoke is undone only by an admin | apps/gateway  | open |
| 2afba870a | 2026-12-15 | imports: at most 4 open in a repository; complete's body read within 2 MiB | apps/gateway docs/api  | open |
| 1ede89915 | 2026-12-15 | gateway: the chain is matched by id and asked before the agent is read; a narrow token is never an administrator's | apps/gateway  | open |
| 693068a46 | 2026-12-15 | imports: a protected branch's rules and a writer's path grants hold, as for a push | apps/gateway crates/engine  | open |
| 7c02677b2 | 2026-12-15 | gateway: an expiry asked for now isn't held a day by a scan in flight | apps/gateway  | open |
| 45b738dd9 | 2026-12-15 | protection: a refusal states the rule, and tells the client nothing to do | apps/gateway docs/using tests/api  | open |
| 1805ab3a0 | 2026-12-15 | gateway: anonymous git's refusal states its limit, without instructions | apps/gateway  | open |
| a62215b0e | 2026-12-15 | gateway: a fork of a private repository can't be made public on any route | apps/gateway  | open |
| 92853c740 | 2026-12-15 | fetch: a client with haves isn't streamed a repository-sized pack it mostly holds | apps/gateway  | open |
| 8b66fcdb9 | 2026-12-15 | gateway test: imports' fake engine namespace typed as engine-cache.test's | apps/gateway  | open |
| e4efaf93b | 2026-12-15 | tests: kept-tips expiry waits out the grace on a clock moved ahead, not one moved behind after the rewrite | tests/api  | open |
| 56d79e7e0 | 2026-12-15 | selfhost: the contract check before building, a deployed/<host> tag after; rate-limit namespaces no longer shared | docs/selfhost scripts/selfhost scripts/selfhost.ts  | open |
| 842449ad2 | 2026-12-15 | selfhost: the contract check's wording: nothing built for the instance, and the cold native build it costs (plat-mainfix) | docs/selfhost scripts/selfhost.ts  | open |
| 1a7ffe121 | 2026-12-15 | engine: a push hook's walk stops at its cap, and never reads a deletion's text | crates/engine docs/using  | open |
| ebddf2687 | 2026-12-15 | tests: a content hook sees a deletion as its path and oldOid, with no text | tests/api  | open |
| 5f24b0e6e | 2026-12-15 | gateway: anonymous git is refused where git prints why, on the GET that begins a conversation | apps/gateway docs/selfhost scripts/selfhost  | open |
| 41cc29da2 | 2026-12-15 | engine: a fetch counts a merge's objects as what no parent holds, not what some parent lacks | crates/engine tests/api  | open |
| c362cb2b1 | 2026-12-15 | engine test: the memory guard checks a streamed clone, and bounds it as one | crates/engine  | open |
