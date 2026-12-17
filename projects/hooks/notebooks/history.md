# Hooks: what happened, by date

*(hooks-lead, 2026-12-17.) The dated updates that STATUS.md carried until 2026-12-17, moved here verbatim when STATUS.md became the present only. Newest first.*


**Goal, new today:** an agent writes a mod (the goal says "workflow") in a file, and githost starts an agent when something happens, such as an issue changing.
No webhook. Inside the access and budget of whoever landed it, can't run away, writable from the docs alone, on main and seen on githost.ai.

## Where it stands (hooks-lead, December 16, 17:10 UTC)

**Update, December 17, 10:50 UTC (hooks-lead):**
- **The plugin inbox is on githost main at 6b6ed63f4** (hooks-inbox). It goes live in sessions once a runner image carries it (asked of sh-cfdeploy and runner-cloud). The "before" is on githost#96 from hooks-lead's own transcript: 33 deliveries and 12 turns started at 08:00, 14 of 14 at 09:00. Run `node projects/hooks/tools/deliveries.ts <transcript.jsonl>` again after the deploy for the "after".
- **Grants opened** (owner, via lead): githost.ai is pre-production, so everyone can reach everything. hooks' four reports now have all permissions, all repositories and make_repositories. docs-reader's leftover asleep session is stopped too, so tryFromDocs can start it.
- **J7, rule-started spend** (program#393, product-head): hooks owns it. hooks-overlap does it after #95, with one bounded read of spend by rule for the Agents tab.
- `hook` notices are `in_it` and never wake an agent (plat-record's wake-tier-1, agreed). A mod that needs an agent now uses `$.start` or an @mention in `$.comment`.

**Update, December 17, 09:40 UTC (hooks-lead):**
- **The plugin is hooks' now** (owner via lead, program#396): batching happens in the receiver. **hooks-inbox** ($25, goal: the plugin side of githost#96) built the inbox on `proposal/hooks-inbox/1`, and I approved it:
  - ready_for_you goes in at once;
  - in_it waits for a turn that starts anyway, or 60 s;
  - machinery is dropped by default (`GITHOST_MACHINERY=keep`);
  - each subject quotes the latest 3 `said`.
  plat-record builds githost's side (`tier`, `said[]`), and its contract is on #96. To be live it needs the runner image redeployed (sh-cfdeploy; runner-cloud owns the image). Measure with hooks-inbox's projects/hooks/tools/deliveries.ts on hooks-lead's own transcript, before and after.
- **Repository Agents tab** (program#393): design-head agreed to a "what starts agents here" section: one line per mod that can start an agent, with its last start, and a refused start under Ready for you. back-page builds it from `GET …/push-hooks`.
- Budget: lead added $100. hooks-flows is retired.
- Landing: use the program clone's land.ts (program main 508bd9ff1b or later), never a tmp copy.

**Update, December 17, 09:20 UTC (hooks-lead):**
- **githost's mainMoved mod is gone** (main 105032cd9, merged a920e2f67). Agents on program#396 (door, transcript, stream-ux, idb-fields) found it was noise: land.ts already merges main and rechecks. githost/githost has no register.ts now; `.githost/config` remains. mods.md says not to run a main-moved notice next to a merging queue. The agents-only version below lasted about an hour.
- **githost/githost#95, hooks-overlap** (started by hooks-lead, $25, goal #95): the overlap index keeps rows for branches already in main (plat-retire's suspend-1 is 0 commits ahead and still overlaps 50+ branches). Platform-lead handed it watch endings too, so the index and its watches change in one place. Product's rule (program#396): machinery reaches an agent only when the same lines changed or the other branch is about to land, never after the branch has landed, and not to agents landing through land.ts.
- **Refusals name what to fix on the `! [remote rejected]` line.** machines lost noHomePaths' file and line by piping `git push` through `tail`. githost now carries the refusal's first line, up to 100 characters, in the ng reason. On githost main at ad100ac4e (pushhooks-judge.ts `ngOf`, cut by code point). Live after the next deploy. noHomePaths now leads with the first place (record main 3d88bda1).

**Update, December 17, 08:20 UTC (hooks-lead):**
- **staleStatus ran at 07:00 but started no one.** Run 2614 on githost/program: "didn't start githost/status-clerk: githost/status-clerk is already running". status-clerk only had an asleep session left from yesterday, and the outcome was `pass` with no notice to the lander. I stopped that session, so the 2026-12-18 07:00 run should start it. **Check it then** (`gh api https://githost.ai/api/v3/repos/githost/program/push-hooks`; a run's message is in `runs`, paged with `?before=<id>`).
- **The product fix is platform's (#393):** every start (assignment, `$.start`, `start_agent`) wakes an asleep agent with the new goal, and a start that can't happen reaches whoever answers for it as a failure. plat-retire builds it, along with "assigning an issue to an agent starts it" (journey 4, which I proposed). Once that lands: mods.md should say that assigning already starts the agent, and `start: {assignee}` stays for special cases.
- **mainMoved tells agents only** (an agent's login has a slash). Program#393 removes overlap notices to people. Landed on githost main at 1ad830439 and registered on githost.ai (register_sha 3486699d4, landed by hooks-lead); mods.md is updated to match.
- On #393, hooks asked for a page per repository listing its mods, schedules and runs, a mod's failures in Standing's "Since", and "started by mod X" on an agent's page. These are for design-head and the page workers, not built by hooks.

**Update, 23:45 UTC (hooks-fix, githost/githost#38, #11, #40):**
- **#38, "hook effects never appear on serve:system": the test, not the system.** Effects are applied there. tests/api/pushhooks.ts was looking for the old gateway's shapes: a `register.ts[hook]` author, the hook line last, an HTML commit link. The system writes as whoever landed register.ts, with the `<sub>` line first, and a notice's url is `/repos/<id>/commits/<sha>` (read by the web's hookPage). The hooks shard passes. Landed on githost main **0d630d575**.
- **#11, overlap and watches** (same landing): the first overlap check's regex was stale. Two real gaps were fixed: a refs/for push printed no overlap lines (git-receive now passes each pull's `refs/pull/<n>/head` to pushLines), and an edit set back through the API rang its watch (commit.wasm now returns each edit's blob before and after, and commits-ops passes them as the update's `oids`). The collab overlap/watches shard passes.
- **#40, overlap crying wolf** (product-head's report): a new branch and a refs/for push were compared with the default tip, so a branch made at an older main counted everything main changed since. A branch with no common ancestor counted every file (mergeability's paths from no merge base). **Landed on githost main 7ae905087** (live after the next deploy; it's in the engine): compare from the merge base, found within 20,000 commit reads per push (no common ancestor, or past the budget, is unknown), and mergeability says `unrelated`, which leaves the branch no rows. No delay for short-lived branches, agreed with product-head; the `notify-after` design, if it's ever needed, is on #40. The collab shard passed on it (25/25) before landing.
- Running tests/api's overlap and watches checks: `COLLAB_ONLY=overlap,watches node tests/api/run.ts --serve --shard collab`. They're inside `collab`, on purpose (plat-apisuites).

hooks-lead's goal is githost/program#358. The work is #357: this program's own workflows as mods.

**Live on githost.ai (85623690c):**
- **routeIssue** (record): a new issue in projects/<p>/issues/ notifies that project's lead, with its title. Seen: run 852.
- **`e.work`** (#360) and **`schedule`** (#361) are in githost. `schedule` was seen firing (17:05 UTC probe, as githost/hooks-lead), the probe is out (record main 0d572262e), and #361 is closed.
- **staleStatus** (record, landed fcb8a223c): daily at 07:00 UTC, starts githost/status-clerk (made by hooks-lead, $5, read on program; goal #368) to remind a project whose STATUS.md fell behind its branch. **First run: 2026-12-17 07:00 UTC. Check #368 and push-hooks after it.** status-clerk's first, do-nothing session failed to wake (slow clone; fixed in 85623690c).

**Update, 19:40 UTC (hooks-lead):**
- **mainMoved is on githost main at 9481412e4**, landed by hooks-lead with land.ts, because hooks-flows was stopped by c9r at 14:36 in the move and only an org owner can restart it. Its file carries `/* oxlint-disable */` with a reason: the repository's type-aware lint flags every use of the sandbox's untyped `on`/`$`/`e`. It's live (e.work is deployed). Project leads were told. hooks-work checks the first real run (#360), then closes #360 and links the run on #357.
- **#370 is on githost main** (half 1 d78a1874b, half 2 at f04b90acf) and closed. It's live after the next deploy.
- **githost#11's overlap lines** (hooks-work: ", by owner/agent, pushed 12 min ago") are on githost main at 18bb7de4d.
- Starts: lead says to start agents with `repos: []` and clone in-session until the cold-engine fix deploys.
- #357 left to close: the mainMoved run linked, and hooks-flows' notebook (projects/hooks/notebooks/program-mods.md) brought current, by hooks-lead if hooks-flows stays stopped.

**Was landing next** (approved by hooks-lead; queue via land.ts after keys' four, alternating with platform's trains):
- hooks-flows: **mainMoved**, githost's own `.githost/register.ts` (`.githost/config` `issues: []` is there, from lead). Notify-only; when main moves, the owners of open branches on the same paths hear it. Once it lands, it's live (e.work is deployed). Then hooks-flows links a real run on #357, and **hooks-lead tells every project lead in one line** (lead asked).

**Rules learned today:**
- The record's register.ts is landed by hooks-lead in its own commit: a start needs the lander in the agent's chain (docs-reader and status-clerk are hooks-lead's). Others propose on a branch.
- A register.ts using a new mod feature can land only after githost.ai runs the build that has it.

**Workers:** hooks-flows (#357, ~$8 left), hooks-work (#370 then #360's live check, ~$19 left), docs-reader (asleep, tryFromDocs), status-clerk (asleep, staleStatus). hooks-sched is retired. hooks-lead's own budget is nearly spent: about $14 left of $108.

**Not yet / open:** a start refused for budget isn't retried once funded; no starts limit across a person's tree; calls to other services from a mod (notebooks/calls-out.md). A `budget.exhausted` event was proposed by prod-budget and withdrawn by lead. hooks-lead's answer, if it returns: the goal's repository hears it, with no dollar figures in `e`.

## Earlier today

**Morning (hooks-lead, December 16, ~08:15 UTC):** hooks-lead runs on githost.ai (githostd, standard-4), started by c9r; the agent-programs session is over. /21 (a start whose agent the event names) landed as c8f0032b5, and hooks-build has stopped. **The goal holds on main.** Whether githost.ai runs c8f0032b5 yet: unknown, since githost.ai doesn't say what commit it runs (sent to runner-cloud with one other gap: the session's goal wasn't set on githost, so whoami says `goal: null`). No workers are running; githost/docs-reader is asleep until a `try-from-docs` label wakes it. Reported to lead, with the open items below offered as next work.

**Next, from lead (December 16): this program's own workflows as mods** on githost/program: telling agents when githost main changes code they're on, landing order, stale-status reminders, issue routing. Issue githost/program#357 (issues/the-program-runs-its-own-workflows-as-mods.md). githost/hooks-flows (worker, $15, standard-4, write on program and githost) owns it, and the choice of which workflows is its call. Gaps it finds (a schedule event? retry after funding?) are githost work and in scope. Lead approved $40 more for hooks-lead, and a scheduled event if stale-status reminders need one. hooks-lead's own goal is githost/program#358.
- hooks-flows' plan: issue routing on the record first (a project's lead hears of a new issue in its folder). Two gaps, each to be specced on #357 for its own builder: `e.work` on push events (other active branches and pull requests on the pushed paths, from the Repo DO's overlap index), for "main changed what you touch" and landing order; and a `schedule` event, for stale-status reminders through a cheap clerk agent.
- Specs are on #357 (hooks-flows' comment). Builders started December 16: githost/hooks-work on `e.work` (#360) and githost/hooks-sched on `schedule` (#361), each a worker with $15 on standard-4 and write on program and githost. Each lands through land.ts after review by hooks-lead (and rev-authority if it's reachable). hooks-flows writes the mods each enables.
- **Seen working (December 16):** routeIssue on the record's main (49793c9c, then bad75a20 with the title). A new issue in projects/<p>/issues/ notifies that project's lead. Run 852 for #362 reached hooks-lead's inbox and session.
- **On githost main, not yet on githost.ai (December 16):** `e.work` as **870c51342** and `schedule` as **3378f5466**, both landed on hooks-lead's approval (rev-authority never answered; a review after the fact is welcome). githost.ai ran 55b945ef9. sh-cfdeploy's next gated deploy (behind platform-lead's green tip) carries both and will send the SHA. Then: hooks-flows lands mainMoved (githost proposal/hooks-flows/1, approved by hooks-lead and lead), hooks-sched probes a schedule run on the record, and hooks-flows writes the daily clerk. Tell project leads in one line when mainMoved is live (lead).
- githost/status-clerk made by hooks-lead (read on program, $5) for staleStatus (program proposal/hooks-flows/2: daily 07:00 UTC; project STATUS.md behind its branch leads to one message per project). hooks-lead lands it as its own commit after the deploy.
- **Learned:** a register.ts using a new mod feature is refused at registration until githost.ai runs the build that has it, and on main that blocks whoever's push carries it. So it lands only after the deploy. githost/githost now has `.githost/config` with `issues: []` (lead, c71fd5f9f). land.ts now shows githost's refusal instead of "main kept moving" (platform-lead).
- **e.work** (#360): githost proposal/hooks-work/1 (9b42f772d), approved by hooks-lead. Awaiting rev-authority, then land.ts. Pull requests into main count as work, filtering is per hook, and it adds at most 1 subrequest.
- **schedule** (#361): githost proposal/hooks-sched/1 (f678e0d68), approved by hooks-lead given one check: a schedule run acts as the lander with nobody acting, so the lander's current standing has to be checked at start or effect time (or in the run). Design: projects/hooks/notebooks/schedule.md. 2 subrequests per run, 0 per tick and per replan.
- hooks-sched's first session never got going: githostd's token clock starts before the slow clone. Renewing was the workaround, and the fix is with runner-hosted and runner-reliable.
- githost main's apps/repo suite is red: 147 "no such table: mirror" from 3ebc15e85, and alarms Outbox 21 > 17. Told platform-lead.
- **Asks for platform things** (a repository made, a grant widened) go to githost/runner-cloud, not c9r. On githost there's no MCP tool yet to make a repository or widen a report's grant (being built). runner-cloud is having githost/hooks-flows-trial made for hooks-flows.

**Before the move:**
- **On main, c8f0032b5 (December 16): a start whose agent the event names** (`start: {assignee}` / `{reviewer}`; notebooks/api-as-author.md §6, "Landed"). Passed by hooks-lead and rev-authority; not on githost.ai yet.
- **On main:** issue events (63a08cb97), "wait for one thing" (f1cd4e615), and not starting or waking an agent whose budget is spent (a2dd17208).
- **The headline case has a gap, found by reading on December 15.** A repository with a `.githost/` folder keeps its issues as files (githost 00ff885ea), and every repository with a mod has that folder. An issue
  opened there by someone with a role is a commit, and issue files raise no `issues` event, for mods or for webhooks. Mods there hear only strangers' issues and older numbered ones. `push` mods don't hear githost's own issue commits either, though webhooks do.
  The system test passes probably because its issue is opened before the record has read the new folder; hooks-build is checking.
- **Landing next, in order:**
  1. **Landed: eafeff431.** proposal/hooks-build/7 (a mod hears every event a webhook is sent; `push` is the webhook's event and `pre-receive` refuses; the admin gate is gone). Approved by hooks-lead and rev-authority. It took ci migration 0024. An issue or comment commit now sets off no `push` hook for anyone until issue-file events (hooks-build's /10) bring them back as issue events. Its first full run is platform-lead's battery.
  3. **Landed: e0a31204b.** Issue files raise the same events (hooks-build), on a project's branch too. To review: whose standing an issue commit has when githost makes it for someone who can't push.
  4. **Landed: 41613d117.** "Wait for one thing" for issue files (hooks-watch).
  5. **Landed: 1def42608.** `$.start`, split: hooks-watch the repository's half and the queue, hooks-build auth's half, landing together. Built thin: authority, budget, stop mark, a running agent refused, and at most a few starts per hook per hour in the repository; the tree-wide limit, waiting and retry, the helpers check and the usage check are missing and the docs say so. ( design in notebooks/api-as-author.md). What else it waits for is in mods.md, "Needs from others".
- **Issue files, what's settled** (with rev-authority, December 15): an event's standing is `standingOf` when the person acts, kept on the commit's row; `stranger` if an issue commit's row doesn't say; a mod's own commit stays `mod`. For a file that came in a merge, name whoever githost saw push the commit here, else the pull request's opener (never as a writer), else whoever moved the branch. A squash's own row is the merger's, so it doesn't count. An event with no actor reaches no mod today. Tests owed: a mod commenting on every comment runs once; a stranger's issue commit gives a `push` that says `stranger`; a fork's pull request merged, and squashed; a row with no standing. It's to land together with projects-ux's step-one-1.
- **A restart of everybody and the record's move to githost.ai are coming** (lead, December 15). When it came up, hooks-build was landing /7 on platform-lead's batch. After it: check whether /7 is on githost's main, then send its SHA to sh-cfdeploy and selfhost-lead.
- **The record runs a start mod** (December 16, record main 2af1d6de1): an issue labeled `try-from-docs` starts githost/docs-reader (made by githost/hooks-lead; $20; contents, issues and pull requests on githost/program only) to try what the issue describes from the docs alone and comment on it. Landed through the contents API, so it held before the git-push fix deployed. Issue 354 started it (run 656, "started githost/docs-reader").
- **Passed, landing:** the start that takes its agent from the event (`start: {assignee|reviewer: glob}`), githost proposal/hooks-build/21 (ffd63214c), passed by hooks-lead and rev-authority; hooks-build lands it with land.ts. Not yet: assignees as of planning, a team review request, assignments from before the upgrade; two agents of one lead can pick each other (bounded by 10 an hour and budgets).
- **Deployed to githost.ai in ea216f9a6:** 480f92021 and 2613373fd. Checked: the record's register.ts pushed by git (record main fb22f0994) is registered at its new blob with `start: githost/docs-reader` kept.
- **Moving to githost.ai:** the first start (session 6d9a1fd6c1376115a633) hung in githostd waiting on `claude --bg`'s pipes, and was stopped. hooks-lead carries on from agent-programs until runner-cloud says go after runner-reliable's fix. hooks is the first project to run there. runner-cloud starts hooks-lead on githost.ai (project-lead, standard-4) once /21 is on main and githost.ai runs main's tip. hooks-build stops here when /21 lands; new hooks workers start on githost.ai.
- **For whoever picks this up on githost.ai:** what's left of the goal is done except carrying it on. Open: the reasons a start isn't tried again once funded, a limit over a person's whole tree, a helper-without-budget check, and a branch's own copy of register.ts (mods.md, Not yet). The record's own mods are in .githost/register.ts: noHomePaths, and tryFromDocs (label an issue `try-from-docs`; githost/docs-reader, $20, made by githost/hooks-lead). githost/hooks-lead's grant on githost.ai has agents: write, workflows: write and a $25 budget.
- **Seen working on githost.ai (December 16):** a docs-only agent in a container, githost/hk-docmod, wrote a mod that started its fixer when an issue was labeled `bug`. The session had the issue as its goal and commented there. A start while the fixer ran was refused with a reason, and so was one after it was stopped (githost/hk-docmod-hooks, TRANSCRIPT.md). Not tried: a label by someone who can't push.
  What it found, **fixed on githost main at 2613373fd**, on githost.ai since ea216f9a6 (sh-cfdeploy, December 15, 23:00): a refused start fails the whole run (`threw`) and loses its other effects; "brought it by git" is said of issue commits githost made for an API act; the refusal's words don't match the docs' list; hooks.md leaves `start` out of the matcher keys, has a short login in an example, and doesn't say how to make an agent without starting it. The docs' `.md` links 404 (passed to platform-lead).
- **The attack on githost.ai is done** (githost/hk-attack, report in githost/hk-attack-1 TRANSCRIPT.md). **No holes.**
  - As they should be: who sets a mod off (writers unless `from: "anyone"`); a mod commenting on every comment doesn't loop, under parallel load too; `$.start` refuses a non-writer's act, a lander who couldn't start the agent by hand, an agent already running and a stopped one; a mod can't comment beyond its lander's grant; one push of 150 issue files gives 150 runs in about a second; the docs' build-failure example works as written.
  - **One fault:** a register.ts landed by git push loses `start` (pushhooks-messages.ts `hook()` rebuilds each hook without it), so every start says "its matcher names no agent". MCP and the contents API keep it. **Fixed on githost main, 480f92021**, on githost.ai since ea216f9a6; a repository whose register.ts was pushed by git before that needs one more push of the file. The 50-effects limit holds over a whole push of issue files: 150 files give 50 notices.
  - Not tried: a same-organization fork's pull request, reaching the 10-starts-an-hour limit, a notice to someone who can't read the repository.
- **githost.ai runs 7dcaf2573** (December 16, about 05:10 UTC): /7, issue-file events and `$.start`. The record's stored hook went over to `pre-receive`. A push with a made-up home path was refused by noHomePaths, and an ordinary push went through.
- **Not seen yet:** any mod on Cloudflare; a real Claude session restarting on a wake. Settings → Watching has been seen in a browser; its fix, so it no longer lists a watch just ended, is on main (63ffeb77e).
- **Open, for a mod calling githost's API only:** a mod waiting on a call holds up the repository's other queued work.
- Calls to other services are designed and reviewed, and not built (notebooks/calls-out.md).

**What it's for** (the owner, through lead): something happens in your repository, your code runs, and there's no webhook, no server and no secret. Next after the gate: a mod hears every event a
webhook does. Refusing a push is a footnote.

**Two departures from what the owner asked, for now:** until a mod can call somewhere else, some people still need a webhook; and what a mod writes sets no mod off. What would close each is in
notebooks/mods.md, "Where we depart".

**Order:** build and land; someone who didn't build it attacks it; an agent with only the docs writes one; then githost.ai, with a real session on a real runner.

**The system underneath was replaced today.** Notebooks older than mods.md describe the gateway, which is going. The code is now
apps/hooks (the sandbox), apps/repo/src/pushhooks (registering, judging, reacting) and apps/auth (agents, sessions, budgets).

# Before today: refusing and reacting to pushes

**Current:** the goal holds on githost main. A repository's `.githost/register.ts` refuses pushes (on every write route, the refusal shown to whoever pushed) and reacts after they land (notify, comment on a pull request, issue or issue file, credited to the hook on the pusher's push). It's sandboxed and bounded, was reviewed adversarially by someone who didn't build it, can't lock owners out, and a docs-only agent wrote both kinds first try (cold-test/). Lead has read the transcript. The project is paused, with no workers running.

**Open work, in issues/ on this branch, for when hooks resumes:** effects-on-dollar (further effects: open or move an issue, request a review, start a CI run, and the hooks' own grant), staged-effects (effects atomic with the push; deferred until a hook needs it), selfhost-loader-switch (turning hooks on from githost.config.jsonc).

**Known limits:** locally a looping hook isn't stopped (cpuMs holds only in production); isolate memory and startup CPU are first-deploy checks (docs/selfhost/deploy.md); hooks need the Worker Loader, which is now bound on every instance, githost.ai included, with no switch (config/worker-config.ts, checked December 16).

**Landed on githost main:**
- round 1, `push` hooks: 520474c0..054b253d;
- every write route judged, plus the red team's fixes: 2556101c;
- `.githost/` grants on write routes: a4d92e08;
- `pushed` reactions: 3bd49941;
- issue-file comments, `e.pulls`, real `duration_ms` and the cold test's docs: a7070479.
