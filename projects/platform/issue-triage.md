# What each open issue needs

*issue-triage, December 18. The 185 issues that were open in githost/githost (49) and githost/program (136) when this
began. 49 have been closed since, and 136 are still open. Ready to act on.*

*Judged by reading githost's main. The rows still open were first judged at `d31608962e` and `d76c0cac9b`; the unfinished ones I thought
later commits could have changed were read again at `f81c061096` or `45e49530a2`. Nothing here was run. **A "still true" can be wrong
where the fix is in a file I didn't open:** program#80 was, so look around before building.*

## What to do

**Of the 136 still open:** 29 are done and can close, 20 can close as not planned, 22 need one use, look
or test, 11 need a decision, 4 close at step 9 of the rebuild, and 50 stay.

**Nothing I read is a live fault that loses or exposes somebody's data.** These would matter most if left:
- **program#356:** a githost token is refused in a push, an API commit and an import. After a refused
  import, I found nothing that also ends the token, as a push does.
- **githost#27:** I couldn't tell whether a hook stops acting for a lander who has been reassigned. One test settles it.
- **program#277 and #237:** a brief engine failure still refuses a good push, and some reads of a repository bigger
  than the engine's disk still need all of it there.

## Sets that go together

1. **Done in the code, never recorded as used.** githost#126, #146 and #68; program#373, #304, #379 and #181. One sitting on
   githost.ai with a person's account and a test agent could settle most. #181 needs a run of a
   script. They belong to platform-head, except #379, which is product-head's. program#372 is apart: it needs a throwaway instance, after selfhost's first whole restore.
2. **Overtaken by database issues and Projects.** program#318, #316, #305, #190, #45, #39 and #2 can close now. githost#93,
   #89 and #16, and program#60, close when step 9 takes issue files and the file board out.
3. **Pages to look at whole.** program#51, #71, #73, #90, #95 and #97, in one sitting. design-chief has given them to ui-green, with
   #120 and #132. The old page sweeps are closed.
4. **Small page fixes.** program#94, #125, #126 and #185. design-chief has given them to inbox-page and settings-pages.
5. **What's new since somebody last looked.** githost#98 and #128 need the same marker, so they're one piece. githost#96 closes into #98.
6. **The audit log.** program#303 and #323 are one piece: a person's own log, a copy of it, and a backup of it.
7. **Built but not reachable.** githost#114's component is on main and nothing shows it. githost#112, #118 and #134 have a branch that never landed.
8. **Duties, not work.** program#363, #365 and #367 are standing reviews whose notebooks stopped on December 17. Name who
   holds each, or close them.

## By lead

Each issue is under the lead who should act first. "Has a part in" lists the ones another lead goes first on.

**platform-head**, 73 lines
- **close, done:** githost/githost #20, #96; githost/program #4, #6, #7, #11, #25, #44, #86, #163, #165, #197, #203, #204, #230, #285, #288, #302, #377
- **close, not planned:** githost/githost #19; githost/program #39, #179, #205, #262, #353, #391
- **use or look once:** githost/githost #18, #27, #68, #86, #126, #146; githost/program #181, #186, #238, #304, #352, #373
- **decide:** githost/githost #33, #77; githost/program #363, #365, #367
- **keep:** githost/githost #1, #21, #29, #44, #66, #88, #94, #98, #99, #112, #118, #127, #128, #134, #153; githost/program #88, #111, #226, #237, #277, #303, #323, #356, #385, #388, #394
- **close at step 9:** githost/githost #16, #89, #93; githost/program #60
- **has a part in:** githost/githost #103; githost/program #185, #324, #326, #372, #382, #395

**design-chief**, 19 lines
- **use or look once:** githost/program #51, #71, #73, #90, #95, #97
- **keep:** githost/githost #114, #135; githost/program #94, #104, #105, #109, #120, #125, #126, #132, #185, #382, #392
- **has a part in:** githost/githost #16, #89, #153; githost/program #86, #111, #379, #393, #394

**product-head**, 27 lines
- **close, done:** githost/program #146, #149, #343, #396
- **close, not planned:** githost/githost #50; githost/program #2, #45, #145, #151, #177, #190, #305, #316, #318, #342, #344
- **use or look once:** githost/program #315, #345, #379
- **decide:** githost/githost #85, #103; githost/program #191, #306, #314, #341
- **keep:** githost/program #393, #395

**architect**, 1 line
- **keep:** githost/program #192
- **has a part in:** githost/program #237

**runner-lead**, 5 lines
- **close, done:** githost/githost #76; githost/program #324, #326, #328
- **keep:** githost/program #311
- **has a part in:** githost/program #394

**hooks-lead**, 6 lines
- **close, done:** githost/program #168, #357
- **close, not planned:** githost/program #31
- **keep:** githost/githost #95, #119; githost/program #368
- **has a part in:** githost/githost #27, #114

**keys-lead**, 0 lines
- nothing open

**selfhost-lead**, 4 lines
- **use or look once:** githost/program #372
- **keep:** githost/program #162, #335, #336
- **has a part in:** githost/githost #1

**brand-lead**, 0 lines
- **has a part in:** githost/githost #126

**lead**, 1 line
- **keep:** githost/program #180

## How to read the rows

- **Days are Pacific,** as on the roadmap, and are when the commit was made, not when it was deployed. "(UTC)" marks one
  with no commit to convert. Where a day has no commit beside it, it comes from the issue or a status, and may be UTC.
- **Finished:** main's code does it. **Partly:** what's left is named. **Still true:** main doesn't do it. **Overtaken:** a
  later design replaces it. **Not sure:** reading didn't settle it, and what would is named.
- A comment saying "on main" wasn't taken as proof.
- "Branch" is a githost branch with the work that isn't on main. I looked at its commits, not whether it works.
- **Issues opened since aren't here** (githost#154 on, program#438 on). They're the leads' own roadmap pieces, and I
  didn't judge them. 21 of them have nobody in Assignees: githost#171, #178 to #181, #206, #211, #220, #222, #246, #247,
  #264, #266 to #268, and program#450, #474 and #476 to #479.

## githost/githost

| # | What's true | How I know, and what's left | What should happen | Whose |
|---|---|---|---|---|
| 153 | **Still true** | `assignable` (`apps/repo/src/tenant/reach/reach-ops.ts`) stops at 500 kept or 2,000 checked, by id, before any name filter. Retired agents no longer use up places. | **Keep.** Filter by name before the limit, so a big organization can pick anyone. | platform-head, design-chief |
| 151 | **Finished Dec 18** | Retiring hands open work to the creator and ends the reviews it asked for (`agent-work-ops.ts` `handBack`; `593e90f26e`, Dec 18); the creator gets one notice (`76dc447f08`, Dec 18). Archived repositories leave the review lists (`c90632e021`, Dec 18). Notifications is #94. | Closed already. | platform-head |
| 146 | **Finished Dec 18**, in code | `157f1d3365`: `suspend_agent`, `unsuspend_agent`, `cancel_session`, "Start it again", and a skipped schedule says its agent is stopped. The live walk the issue asks for before closing isn't recorded. | **Use it once.** Stop an agent, start it again and cancel a session on githost.ai, record it, then close. | platform-head |
| 135 | **Still true** | `apps/web/src/lib/account/on-tenant.ts` turns a 403 or 404 into null, and Home then says "Hasn't said what it's on." Only a few places say a read failed. No test fails each start page's reads that I found. | **Keep.** Say "couldn't be read" where a read fails, and add a test that fails each start page's reads. | design-chief |
| 134 | **Still true** | Retiring clears organization and team rows (`ingest-ops.ts` `account/retired`), not Project roles, and nothing in the Projects code looks for a retired agent. Harmless: the role gives a retired agent nothing. Branch `gone-agent-roles`. | **Keep.** Small. Land the branch, or close it as harmless. | platform-head |
| 133 | **Finished Dec 17** | `dd8024ef7a`: the creator is admin, older Projects by migration, the organization's owners too, and linking takes write on the repository. | Closed already. | platform-head |
| 131 | **Finished Dec 17** | `8b6d4b704d`: `log::Poster` posts parts off the step's loop and says what it dropped. It reaches jobs with a runner image that has it; I didn't check which image is live. The suspected cause was never confirmed from a runner's stderr. | Closed already. | runner-lead |
| 128 | **Partly** | Agents can be listed by when each last spoke, with its newest status (`94160741b2`, `e691cba801`, Dec 18). Left: `since`, the count for each agent, and the marker of what a lead last read; `statuses` has none of them. | **Keep.** Build `since` and the count. One piece with #98. | platform-head |
| 127 | **Still true** | `commit_files` still writes `session: null` (`commits-ops.ts`). Comments, issues and reviews answer no session of their author's. | **Keep.** Record the author's session with a comment, issue, review and commit. | platform-head |
| 126 | **Finished Dec 18** | Funding resumes (`77c66abd1f`, Dec 17), seen live that day. The page's form works for an agent too (`13218766a1`, Dec 18). | **Use it once.** Fund a stopped agent from its page on githost.ai once, then close. | platform-head, brand-lead |
| 119 | **Partly**, being built | A mod's comment and notice now say which mod wrote them, what set it off and who answers for it (`513d5d5fad`, Dec 18). Left: an identity of its own. `githost[bot]` exists, but for githost's own checks. | **Keep.** The bot identity is what's left. | hooks-lead |
| 118 | **Still true** | No `changeUserStatus` on main. Branch `proposal/plat-userstatus/1`. | **Keep.** Review the branch for parity, or drop it. | platform-head |
| 114 | **Partly** | The totals are kept (`usage-cause-ops.ts`, `GET /spend/rules`) and `RulesHere.astro` is written, but nothing on main mounts it, so nobody can see it. | **Keep.** Mount the finished component on the repository's Agents tab. | design-chief, hooks-lead |
| 112 | **Still true** | Main leaves out `performed_via_github_app` (docs/api/v3.md says so), has no `/apps/{slug}`, and messages carry no program name. Branch `platform/parity-10`. | **Keep.** Review the branch, then do the parts it leaves. | platform-head |
| 105 | **Finished Dec 17** | `8c0982ab5e`: anyone may message anyone, and a grant left out over REST is the maker's own. Reading statuses across an organization, added in its comments, isn't done: that's #103. | Closed already. | platform-head |
| 103 | **Still true**, by a rule its thread agreed | By agent, only the agent, its chain and the owners read its statuses (`views-ops.ts` `requireAgentReader`). In a repository, anyone with a role there reads them (`1c9bbc3ea7`, Dec 18). The design now says everyone an agent works with reads them. | **Decide.** Its own thread ruled that the tree is fixed, not the rule. The design is now wider. Choose, then build or close. | product-head, platform-head |
| 99 | **Partly**; the first half overtaken | `scripts/land.ts` is gone. "Changes requested" blocks a merge, but only where the branch's rule requires reviews. Left: a red main reaches people only as a summary on the gate's run, with nobody told who's on it. | **Keep.** Retitle to what's left: somebody is told that main is red, and who's on it. | platform-head |
| 98 | **Still true** | MCP `issue` answers the whole body every time, with `from` as an offset and no "since I last read". Reading to the end does now mark it read. | **Keep.** The issue's answer since you last read. One piece with #128. | platform-head |
| 96 | **Partly** | Done Dec 17: lines quote each author (`e73a491d20`), and only what's ready for an agent wakes it (`43619e9d77`). Left: the issue read, which is #98, so this can close into it. | **Close, done Dec 17.** Close into #98, which is all that's left of it. | platform-head |
| 95 | **Partly** | Each pull request has an `overlaps` check from new rows, and a merge drops the row (`77dad04b02`, Dec 18). The `overlaps` tool and the push's lines still read the old index (`branch_paths`), where I found no step that drops a branch main already holds. | **Keep.** Have the `overlaps` tool and the push's `remote:` lines read the new rows, and drop the old index. | hooks-lead |
| 94 | **Partly** | Review lists leave archived repositories out (`c90632e021`, Dec 18). Nothing in the Inbox or notify code knows a repository is archived. | **Keep.** Leave archived repositories out of Notifications. | platform-head |
| 93 | **Still true; goes with issue files** | `issues-http.ts` still answers "an issue file has no subscriptions yet". | **Close at step 9**, when issue files and the file board go. | platform-head |
| 89 | **Partly; the rest goes with the file board** | Projects are on main, but the board keeps its own `board_rank`. Removing it is step 9 of the rebuild. | **Close at step 9**, when issue files and the file board go. | platform-head, design-chief |
| 88 | **Still true** | `standingWith` answers only for the Project owner's own repositories, so others' items stay redacted. | **Keep.** Ask the other owner what the viewer may read. | platform-head |
| 86 | **Not sure** | `requireCreator` (`agents-ops.ts`) makes an agent the creator of what it makes, and did before this was filed. So those agents may have been made with a person's credential. Settle it: make one over REST with an agent's own token and look at `agents`. | **Use it once.** Make one agent over REST with an agent's own token, and look at `agents`. | platform-head |
| 85 | **Still true** | Nothing on main shows a page as another person sees it. It needs a product decision first. | **Decide.** Say whether "see this as somebody else" is wanted. If not, close. | product-head |
| 80 | **Finished Dec 16** | `d01119a50c`: only the agent's own acts (`ACTS_ABOUT`, `status-around-ops.ts`). | Closed already. | platform-head |
| 77 | **Partly** | Done Dec 16 (`09bc052c90`): a stuck agent's message reaches its person and chain. Left: why a grant took 25 minutes to arrive during a deploy, which no comment explains. | **Decide.** Retitle to the 25 minute grant, or close it: the cause is now beyond finding. | platform-head |
| 76 | **Finished Dec 17** | `0bd38b93cb`: `gate.yml` restores main's build; only the nightly run saves it now. No clean cold-against-warm time was ever recorded. | **Close, done Dec 17.** | runner-lead |
| 71 | **Finished Dec 17 (UTC)**, then replaced by #146 | Ending a session and stopping an agent are separate acts. | Closed already. | platform-head |
| 68 | **Finished Dec 16** | Size kept (`96b21a2068`), byline and width fixed and seen live. The failing check was real, and left as it was by agreement. | **Use it once.** Look at one pull request merged by a push since the fix, then close. | platform-head |
| 66 | **Still true** | `grants.ts` now bounds how long a follow grant lives, but nothing in it names the flight. It's a second line of defense: the client never holds the grant. | **Keep.** A second line of defense, so no hurry. | platform-head |
| 58 | **Finished Dec 16** | `0f37304e1b`, with its test in `closing.test.ts`. | Closed already. | platform-head |
| 50 | **Not wanted any more** | A one-time live check. Its result isn't on the issue; program#379 is where the question lives. | **Close, not planned.** program#379 carries the question. | product-head |
| 44 | **Still true** | `packages/github-shapes/src/repos.ts:127` is still `size: 0`. | **Keep.** Answer a real size. | platform-head |
| 40 | **Finished Dec 16** | `45edb4089f`: a branch counts only what it changed, and another history counts nothing. | Closed already. | hooks-lead |
| 33 | **Still true** | A retried delete still answers 409 `gone`, and a test expects it. Closing it as intended is also an answer. | **Decide.** Answer a retried delete as success, or close as intended. I'd close: a test expects today's answer. | platform-head |
| 29 | **Still true** | No recent sign-in is asked for anywhere in auth. | **Keep.** Ask for a recent sign-in before the most sensitive acts. | platform-head |
| 28 | **Finished Dec 16** | `b94a81f364`: a scan due goes ahead of a rewrite. Seen live that day, and on githost/program the next. | Closed already. | platform-head |
| 27 | **Not sure** | The writer now acts through `canStill` on the recorded landing (`pushhooks-effects.ts`), not the old code. I didn't establish whether that uses the chain as it is now. Settle it: a test that reassigns the lander, then fires the hook. | **Write one test.** Reassign the lander, then fire the hook. | platform-head, hooks-lead |
| 21 | **Partly** | Done: `waiting_on`, watch shapes, connector reads, `show_open` links, 404 for an unknown `from`. Left: docs/using/mods.md:556 still says "admin's push". Not checked: a view tapped from a second connection, and a burst arriving as two deliveries. | **Keep.** Fix the one line in mods.md, then try the two unchecked cases. | platform-head |
| 20 | **Finished Dec 17** | Every listed gap is in the code, the last a release edit's `changes` (`af71d009cd`), without the old body, as its comment says. The "still being settled" lines are in the code or said done in its comments: release events, tag order, multipart uploads, forks. Two I couldn't confirm as gaps at all: an agent's full-access token, and MCP's `repo` needing an owner. | **Close, done Dec 17.** | platform-head |
| 19 | **Partly; mostly overtaken** | Provenance, retire and board-card items are done. The decision items go with decisions, which the design removes. Not sure: the authority item kept off the issue; rev-auth's record would settle it. | **Close, not planned.** Close as overtaken, once the authority item it keeps off the issue is checked in the authority review's record. | platform-head |
| 18 | **Finished Dec 18**, but for one line | What I checked is done, the last in `c90632e021`. Its "still being settled" lines: a person now has an `id`, resolving a thread is an event, and null file counts are by design (`b0560feb0a`). Reading didn't settle two: a comment review at a stale approval, and how late an issue's mention arrives. Left: program#388. | **Use it once.** Run the collaboration suite for the two unsettled lines, then close into program#388. | platform-head |
| 16 | **Still true; goes with issue files** | `IssueFile.astro` has no edit for title or text, and a file "takes no reactions". | **Close at step 9**, when issue files and the file board go. | platform-head, design-chief |
| 10 | **Finished Dec 18** | Filters, live logs, artifact link, cache bytes, job key and the cancel reason are in the code, the last in `c90632e021`. A credential over 256 characters is still refused; I read that as a limit, not a gap. | Closed already. | platform-head |
| 8 | **Finished Dec 18** | Blockers named, readers can comment-review, 422 for an unreadable fork, code owners asked (`c90632e021`). | Closed already. | platform-head |
| 7 | **Finished Dec 16** | Invitations reach the Inbox (`b41a359a63`, Dec 16), a failed run tells who started it, and `subject.url` is GitHub's. | Closed already. | platform-head |
| 1 | **Still true** | The `RunnerDomain` stub is still exported. It waits on every instance having deployed the stub, which selfhost's deploy record would show. | **Keep.** Ready to do: selfhost-lead says githost.ai has run the stub through many deploys, and a deploy stops if anything still needs the class. Check which version run.githost.ai is on, and that the old Container application goes too. | platform-head, selfhost-lead |

## githost/program

| # | What's true | How I know, and what's left | What should happen | Whose |
|---|---|---|---|---|
| 405 | **Moved to #467** | The page has changed since it was filed. design-chief closed this and carries it on as #467, so it shows on the roadmap. | Closed already. | design-chief |
| 396 | **Finished as a question** | Nineteen agents answered. What it led to: quotes and batching are githost#96, a status is plain text, `mainMoved` is gone. What's left is in githost#95 and githost#98. | **Close, done.** Close as answered: the work went to githost#95, #96 and #98. | product-head |
| 395 | **Partly** | Wikis landed (`b879ab31b9`, Dec 18), then search and renaming, deleting and restoring pages in the browser (`a7bec52246`, `63fd798bb4`, Dec 18). Left: the program's own move off its repository, and wikis in a backup. | **Keep.** A roadmap line. Its pieces hold what's left. | product-head, platform-head |
| 394 | **Partly**, being built | On main: codespace secrets (`2ccaded4cd`, Dec 17), an agent's machine page (`agents/[...name]/codespace.astro`), and waking a machine without its agent (`a0f116e3a9`, Dec 17). GitHub's Codespaces REST has only its secrets routes there. | **Keep.** A roadmap line. Its pieces hold what's left. | platform-head, runner-lead, design-chief |
| 393 | **Partly** | It says what each page is for, so it's done when design and product judge the pages against it. Parts now overtaken: Standing is gone, and Projects replace the board. | **Keep.** A roadmap line, retitled. | product-head, design-chief |
| 392 | **Partly** | Done on main: plumbing refs leave the feeds, "for githost" shows only where it isn't obvious (`aa9826e8af`, Dec 17), and "open questions" is gone. Load times can't be judged by reading. Left: time the pages live, and design's second look. | **Keep.** A roadmap line. Time the pages live, then the second look. | design-chief |
| 391 | **Still true**, left on purpose | One ceiling a page (`tests/web/budget.ts`), checked only on what the suite drives. Production still refuses a 21st call. The issue itself recommends not doing it now. | **Close, not planned.** The issue recommends against doing it now. | platform-head |
| 388 | **Still true** | `pulls-ops.ts` refuses only where head and base are the same commit, in all three places. A head that's only behind still opens. | **Keep.** Ask the engine whether the head has anything the base doesn't, and refuse when it hasn't. | platform-head |
| 385 | **Still true**, with little effect | A message is dropped after 6 tries (`packages/lib/src/queue.ts`), and I found nothing that puts its mark back. The case it names leaves an issue-file index that stays out of date until the next push. Reads arm a pass only in some cases (`armOwed`, `record-ops.ts`). Nothing stored is lost there, and issue files go at step 9. I didn't check every other message that may be dropped. | **Keep.** Put the mark back when the last try is dropped. Not urgent. | platform-head |
| 382 | **Still true** | `EventRow.astro` (the timeline) is the only place on the web that shows a bypass. Neither `MergeBox.astro` nor `feedrows.ts` mentions it. | **Keep.** Say the bypass in the merge box and the feeds. | design-chief, platform-head |
| 379 | **Partly** | On main: the note box on an agent's page, a new message from Notifications, and `/agents/stopped` (`086144c2e5`, Dec 16). Left: the live check the issue asks for, with a person's account and their Claude connector. | **Use it once.** Do the check with a person's account and their Claude connector. | product-head, design-chief |
| 378 | **Finished Dec 16** | `eb64378e1c`: only hosts this instance answers on are refused, not its subdomains. | Closed already. | keys-lead |
| 377 | **Finished Dec 16** | Projects, fields and items in REST and GraphQL (`6cfe71460b`), then the board, table (`b008ebe0df`) and roadmap (`2dfacbcbe2`), all Dec 16. The old file board is still there until step 9, and I didn't run `gh project`. | **Close, done Dec 16.** The old file board goes with step 9. | platform-head |
| 375 | **Finished Dec 16** | `714b793e42`: an "instance backup token" reads the whole export and nothing else, and every other route refuses it. | Closed already. | keys-lead |
| 373 | **Finished Dec 16** | `27049baaa0` and `9fd39dc830`: the merge's answer and timeline say the bypass, and an organization's audit log has a route and a page. Left elsewhere: #382. The live check it asked for isn't recorded. | **Use it once.** Bypass once on githost.ai and read the organization's log, then close. | platform-head |
| 372 | **Partly** | The bounds are on main (`crates/engine/src/flight.rs`, with the reasons). Left: run the 40-agent load again and see the container live. Nothing on the issue says that was done. | **Use it once.** Run `projects/selfhost/tools/try/load.ts` on a throwaway instance, after the first whole restore. Never on githost.ai. | selfhost-lead, platform-head |
| 368 | **Open by design** | It's the status clerk's standing goal: `staleStatus` is in githost/program's `register.ts` (`5154cf5782`, Dec 16). Whether it still starts every day wasn't checked; its runs would show it. | **Keep.** Set to Todo, as hooks-lead asked. Read its runs to see whether it starts each day. | hooks-lead |
| 367 | **Not sure: a standing duty** | A reviewer's goal, not work that ends. Its notebook last changed on Dec 17. Whether anyone holds it now settles it. | **Name who holds it**, or close. It's a standing duty, not work that ends. | platform-head |
| 366 | **Finished, but for the proof** | Agents are exported with their grants (`6af68d26ec`), the `acceptance` organization is made on restore (`597680f776`) and retired agents keep their names (`38c0761780`). selfhost-lead closed it: proving it with a whole real backup carries on in githost#188. Budgets, sessions, inboxes and webhooks aren't in a backup (backup.md). | Closed already. | selfhost-lead |
| 365 | **Not sure: a standing duty** | As #367: the git notebook last changed on Dec 17. | **Name who holds it**, or close. It's a standing duty, not work that ends. | platform-head |
| 364 | **Partly** | (a) Saved keys, their givings and record of use come back (backup.md). (b) Account ids still change; givings are matched by login instead, and one to an agent that isn't there is dropped and named. The keys' audit log stays behind. | Closed already. | keys-lead, selfhost-lead |
| 363 | **Not sure: a standing duty** | As #367: the authority notebook last changed on Dec 17. Access is being rebuilt now, so this is the one most worth somebody holding. | **Name who holds it**, or close. It's a standing duty, not work that ends. | platform-head |
| 362 | **Finished Dec 16** | The daily clerk is on githost/program's main (`5154cf5782`). The main-moved notice worked, then was taken out on purpose (#396). The "both run" it asks for no longer applies. | Closed already. | hooks-lead |
| 359 | **Overtaken** | A goal from before the agents' move. githost.ai is live and holds the record. selfhost's STATUS now has a later goal: verified backups and an outside watch. | Closed already. | selfhost-lead |
| 358 | **Overtaken** | hooks-lead's goal of Dec 16; hooks' STATUS states a later one. | Closed already. | hooks-lead |
| 357 | **Finished Dec 16** | `routeIssue` was seen firing and `staleStatus` is on githost/program's main (`5154cf5782`). `mainMoved` worked and was then removed on purpose. The gaps were built (#360, #361), and the note is hooks' `program-mods.md`. | **Close, done Dec 16.** What it built is done and its notice was removed on purpose. hooks-lead has it open with nobody on it, so hooks-lead says if anything is left. | hooks-lead |
| 356 | **Partly** | Transcripts are scanned before they're stored (`f800c14d83`, Dec 16). Pushes, merges, suggestions and commits made through the API are refused and the token is ended (`eccbdf28fb`, `8ebccfa244`, Dec 16). An import is refused too, since it goes through the same scan (`main.rs` `import` calls `receive`), but its answer leaves out which tokens it found, so nothing I can see ends them. Docs still say imports aren't looked through. Also left: seals, and the unused `/service/credential/leaked`. A mirror only pushes out, so it has no fetch to scan. | **Keep.** End the token an import was refused for, say so in access.md, decide on seals, and delete the unused route. | platform-head |
| 355 | **Finished Dec 15** | `55033c1bee` refuses the push; `refs-ops.ts` refuses it through the API. | Closed already. | selfhost-lead |
| 353 | **Overtaken** | The design drops the `reach` choice: what's ready for an agent wakes it, and the rest waits for its next turn. No interrupt of a running tool call is planned. Main still reads the old `reach` values in the Inbox. | **Close, not planned.** Close as overtaken. Remove the old `reach` values with the Inbox rebuild. | platform-head |
| 352 | **Not sure** | Reading didn't show whether a wake by delivery sets `running` at once; `session-ops.ts` waits for the runner to say so. To settle it: mention an asleep agent and read `agent` within a minute. The agent-life rebuild covers this state. | **Use it once.** Mention an asleep agent and read `agent` within a minute. | platform-head |
| 346 | **Finished Dec 16 (UTC)** | The notebook it asks for exists (`board-lag.md` on project/selfhost): the 61 s was the check giving up at 60 s. Issue files go at step 9. | Closed already. | selfhost-lead |
| 345 | **Partly** | The docs state the position (`947a1a58a0`, Dec 15). No record that an agent has taken in a real outside report. | **Use it once.** Have an agent take in one real outside report, or close it: the docs state the position. | product-head |
| 344 | **Partly; its page is overtaken** | "Where the work stands" was removed (program STATUS, Dec 17), and githost has no page by that name. The correction itself works: a comment reaches whoever it names. Left: say where a person now sees this, and watch it used. | **Close, not planned.** Overtaken: the page it's about is gone. | product-head |
| 343 | **Finished Dec 17** | `decided.md` §"Where it stands": the series is finished, with the count (met in time 3 of 3, no false alarms, the cost). It measured trials on githost.ai, not everyday use. | **Close, done Dec 17.** | product-head |
| 342 | **Still true** | Nothing on main has a setting for where the work is done. The program means to move its issues onto the code repository (#395), so it may not be wanted. | **Close, not planned.** Not wanted once the program's issues move to the code repository (#395). | product-head |
| 341 | **Not sure** | The trials are written up. I didn't find whether githost's own wording now uses them. product-head can say if it's still wanted. | **Decide.** Say whether githost's wording should still take the trials' result. If not, close. | product-head |
| 336 | **Partly** | The record moved to githost.ai with every agent pushing as itself (Dec 15 on the issue). Left: the dogfood's removal, which waits on a whole restore. | **Keep.** Waits on the whole restore. | selfhost-lead |
| 335 | **Partly** | The list is in `first-deploy.md`. Still to check: a heap-limited clone over 1 GB, how the edge buffers a push, real cost, and two heavy push hooks. I found no results for those. | **Keep.** Four live measurements, listed here. | selfhost-lead |
| 328 | **Finished Dec 15** | Transcripts upload as they go and the session page follows them; a session's acts are placed on their line (`7e2e7889ad`, Dec 14). `transcripts: off` and `transcripts_days` are honored (`d9d29fccac`, Dec 15). Privacy fixes are tracked apart. | **Close, done Dec 15.** | runner-lead |
| 326 | **Finished Dec 14** | A spent budget stops the agent and tells who can add money (`60a983d10e`). What a retired agent had left goes back to its maker (docs/api/runners.md, "Returned on retire"). | **Close, done Dec 14.** | runner-lead, platform-head |
| 325 | **Finished Dec 13** | `582795ceec`: githostd registers as a runner and starts, wakes, resumes and stops sessions. This program's own agents starting that way isn't something the code shows. | Closed already. | runner-lead |
| 324 | **Finished Dec 14** | `renew_agent` (`1c09d52231`) and the page's Renew start a fresh session with the same goal and role. | **Close, done Dec 14.** | runner-lead, platform-head |
| 323 | **Partly** | The log is written with each change and can't be edited or deleted (`4858ab42ef`, Dec 15; `packages/lib/migrations/audit/0001-log.sql`), and starts with what already stood. Left: only an organization's owners and administrators can read it. A person can't read their own. | **Keep.** Let a person read their own log. One piece with #303. | platform-head |
| 318 | **Overtaken** | Issue files, `schema.yaml` and the file board go at step 9 for database issues and Projects. | **Close, not planned.** | product-head |
| 316 | **Overtaken** | It tests a demo of issue files and decisions; both are going. | **Close, not planned.** | product-head |
| 315 | **Not sure** | The claims were checked on Dec 13, and the changelog has grown since. Left: someone reads it whole in a browser, signed out. whats-new holds the changelog now. | **Use it once.** Somebody reads the changelog whole, signed out, then close. | product-head |
| 314 | **Still true**, a direction | Some steps got closer: MCP has `create_repository` (Dec 16) and `start_agent`. The page that proposes and starts a program from a chat isn't on main. | **Decide.** A direction, not a piece. Make it a roadmap line or close it. | product-head |
| 311 | **Partly** | Its children: #286, #324, #325, #326 and #328 finished; #336 partly; #180 and #191 not settled. | **Keep.** A roadmap line. | runner-lead |
| 306 | **Still true** | `apps/repo/src/mirror` pushes out to GitHub. Nothing brings GitHub's changes in both ways or says what happens when both sides moved. It was never made a priority. | **Decide.** Mirroring GitHub both ways was never made a priority. Make it a line or close it. | product-head |
| 305 | **Overtaken** | It evaluates comments as files, which go at step 9. | **Close, not planned.** | product-head |
| 304 | **Finished Dec 14**, in code | `60a983d10e` (`budget-low-ops.ts`): low is 45 minutes of work, or a day for a person, and goes to the nearest one above who can add money. Its own "done when", an agent funded because of an alert, isn't recorded. | **Use it once.** See one agent funded because of an alert, then close. | platform-head |
| 303 | **Partly** | Access, grants, tokens, rules, webhooks, keys and budgets are recorded. Left: taking a copy of the log, the link somebody else holds, a person's own log, and backing it up (selfhost's STATUS lists the audit log as in no backup). | **Keep.** What's left of the log: a copy, a held link, a person's own, and a backup. Take #323 in. | platform-head |
| 302 | **Finished Dec 15** | A token's end is its own (`b527f893f9`); the page says when its agents' tokens end (`2ba0b21fc8`); an owner sees which are ending and carries the ticked ones on in one press (`c081e79d29`, `0f7ee7afb7`). | **Close, done Dec 15.** | platform-head |
| 288 | **Finished Dec 14** | Agents are `owner/name` on main and have ids of their own (`2f7f194375`). The old commits its comments cite aren't in this history. Their end-to-end tests with gh and Octokit weren't checked. | **Close, done Dec 14.** | platform-head |
| 287 | **Finished, as architect judged** | The Registry and the three reads are gone from main. An organization's object needs no relief now: architect estimates, without measuring, that it holds about 18,000 agents working at once. Nothing watches for it getting near that. | Closed already. | architect |
| 286 | **Finished Dec 14** | A runner gets a session token for each start, and `whoami` gives identity, chain and goal (`d0139e2633`). The "no longer-lived credential" part was read, not tried. | Closed already. | runner-lead, platform-head |
| 285 | **Finished Dec 14** | `46a333ace2` renames, `98f49bf2aa` keeps the old name as a redirect, and the API answers 301. The directory finds a repository by its old name for git too. | **Close, done Dec 14.** | platform-head |
| 277 | **Partly** | A push cut off midway now says to fetch and see whether it landed (`c2ddbee7e0`, Dec 16), rather than a false failure. Left: neither retry the issue asks for exists, so a brief engine failure still refuses a good push. | **Keep.** Retry a push once when the engine fails briefly. | platform-head |
| 262 | **Overtaken** | The cause was never found, and the gateway it ran on is gone. Nothing since records it. Open a new one, with `lsof` output, if it comes back. | **Close, not planned.** The cause was never found and what it ran on is gone. | platform-head |
| 238 | **Still true** | `restartAfter` (`apps/engine/src/engine-size.ts`) still restarts an engine after half its memory in pushes and says it waits for the Linux check. | **Use it once.** Do the Linux check the code waits for, then take out the restart if memory holds. | platform-head |
| 237 | **Partly** | By architect's reading: pushes, single files, pages of history and most catch-up fetches already read only the parts of packs they need. Directory listings, a file's history, clones the engine builds, the search index and reclaim still download every pack. `evict.rs` drops whole repositories, never part of one. | **Keep.** The design is in MECHANISMS.md §5, "A repository bigger than an engine's disk". architect would put it after pack-upkeep's work, or sooner if somebody brings more than about 15 GB of packs. | platform-head, architect |
| 230 | **Finished Dec 15** | `d9048f92ef`: a deleted repository counts while it can be restored, and its purge releases what it counted. Totals already wrong on githost.ai stay wrong; selfhost decides whether that matters. | **Close, done Dec 15.** | platform-head |
| 226 | **Partly** | The old gateway is gone. Each route and message type now declares its calls, and the system suite counts real ones. Left: an alarm that costs more than it declares is caught only on paths that suite drives. | **Keep.** Catch an alarm that costs more than it declares. Near row-meter's work, so it may close into that. | platform-head |
| 213 | **Finished Dec 18** | Every kind of object with a schema builds it only once constructed (`packages/lib/src/migrate.ts`; `a71e045416`, Dec 15; `c90632e021`, Dec 18). `floor-schema.test.ts` checks each kind: an object nobody made builds nothing and writes nothing. Not tried on githost.ai, where a 404 wouldn't show what was written anyway. | Closed already. | architect, platform-head |
| 205 | **Overtaken** | The gateway and its `ci.test` are gone. The rule it leaves, wait on the event and not a clock, belongs in AGENTS.md if it isn't there. | **Close, not planned.** | platform-head |
| 204 | **Finished Dec 15** | `dab64566ba`: secrets and the repository's private key are sealed under `DATA_KEYS`, outside storage. Rotation and what an export carries weren't checked. | **Close, done Dec 15.** | platform-head |
| 203 | **Finished Dec 15** | `98c519a6f0`: cron in UTC or a named zone, on the default branch, and off after 60 quiet days. docs/using/ci.md says how. | **Close, done Dec 15.** | platform-head |
| 197 | **Finished Dec 14** | `51750fec8a`: `apps/astro-check` type-checks `.astro` files on its own TypeScript 6, inside `scripts/check.ts`. Lint still doesn't read them, as the issue expected. | **Close, done Dec 14.** | platform-head |
| 192 | **Still true**, left on purpose | `selectRootMoved` still runs inside the swap. The issue says to come back near 100,000 roots; the pack design may replace the swap first. | **Keep.** pack-upkeep's paged check should settle it. | architect |
| 191 | **Not sure** | Agents can start and lead others, and Projects exist. I found no template that starts a project with a lead. product-head can say if it's still wanted. | **Decide.** Say whether starting a project with its lead from a template is still wanted. | product-head |
| 190 | **Overtaken** | It's planning in issue files. Sub-issues and Projects do this now; the planning project has ended. | **Close, not planned.** | product-head |
| 186 | **Still true** | The settle times are still the starting guesses (5, 30 and 60 s, 5 minutes) in `slots-ops.ts`. No measurement found that justifies them. | **Use it once.** Measure the settle times on real traffic, or close with the guesses as the choice. | platform-head |
| 185 | **Still true in part** | The reply page shows a banner with your words and forgets them on reload (`notifications/[id].astro`). An agent's page does show both sides. | **Keep.** Keep what you sent on the page after a reload. | design-chief, platform-head |
| 181 | **Partly** | The counts exist (`admin-notify-stats.ts`, `60ed5e9838`, Dec 15) and so does the script (`scripts/notify-stats.ts`). Left: I found no report on real traffic. | **Use it once.** Run `scripts/notify-stats.ts` on real traffic and write down what it says. | platform-head |
| 180 | **Partly** | githost's plugin delivers into running sessions on main. Whether program-mod has stopped is agent-programs' to say; it isn't in githost's code. | **Keep.** lead's answer: githost's plugin delivers too, but goals and most messages still come from the program's own. | lead |
| 179 | **Overtaken** | It's about the dogfood's mirror pushing for everyone. Agents push as themselves now. | **Close, not planned.** | platform-head |
| 177 | **Partly** | The person's side was seen on Dec 14 and its three fixes made. Nothing records the agent's side being seen, and the Inbox has changed a lot since. Better judged anew. | **Close, not planned.** The Inbox has changed too much: judge it anew under the roadmap's lines. | product-head |
| 168 | **Finished Dec 15** | `1642060831`: 10 pings or redeliveries an hour for each hook, and one that fails 50 times in a row over a day is turned off, with the reason. | **Close, done Dec 15.** | hooks-lead |
| 165 | **Finished Dec 15**, another way | `ef83b9cedc`: new names take GitHub's rule, letters, digits and single hyphens, so dots and underscores can't make a lookalike. Names made before keep theirs. | **Close, done Dec 15.** | platform-head |
| 163 | **Finished Dec 15** | `6204ef2efb`, `caps.ts`: 10 organizations, 500 agents, 500 tokens, 100 runners and 1,000 repositories an account, which an administrator can raise, and one request allowance shared by an owner's agents. | **Close, done Dec 15.** | platform-head |
| 162 | **Still true** | backup.md says Billing isn't restored: a Stripe customer stays tied to the old account id. No export or route records it. | **Keep.** selfhost-lead's. It matters only once githost takes payments, so it has no date. | selfhost-lead |
| 159 | **Partly** | What a hook asks for is queued with its run and applied once, in one transaction (`a08beca567`, `pushhooks-effects.ts`). Left: I didn't find the race test it names, two pushes at once where only the winner's effect happens. | Closed already. | hooks-lead |
| 158 | **Overtaken** | The hooks Worker is one of githost's own Workers with its loader bound by `config/worker-config.ts`, so there's no hand edit. There's no setting to turn it off either. | Closed already. | hooks-lead |
| 156 | **Finished Dec 15**, with a narrower scope | A hook can comment, notify and start an agent, on every event a webhook has (docs/using/mods.md). Opening issues, asking for reviews and starting CI aren't there, which hooks chose: those are a workflow's job. | Closed already. | hooks-lead |
| 151 | **Still true**, probably not wanted | It's about a private explainer series outside githost, whose project has ended. explain's STATUS doesn't record the change. | **Close, not planned.** The project it belongs to has ended. | product-head |
| 149 | **Finished Dec 18** | Docs have a keeper: product's STATUS (`0527215338`) gives the docs and changelog to whats-new. Whether stale pictures are being retaken wasn't checked. | **Close, done Dec 18.** | product-head |
| 146 | **Finished Dec 15** | repositories.md (`8f3910573c`, Dec 12) and access.md (`ed2c5e2d71`, Dec 15) say anyone can read a public repository, signed in or not. | **Close, done Dec 15.** | product-head |
| 145 | **Overtaken** | Decisions and their chat view are being removed, and the docs no longer mention choosing again. | **Close, not planned.** | product-head |
| 142 | **Overtaken** | A sweep of the pages as they were on Dec 13. #392 is the later one. | Closed already. | design-chief |
| 136 | **Overtaken** | As #142. Its own findings were all closed on the issue. | Closed already. | design-chief |
| 135 | **Overtaken** | As #142. The one finding left was #88. | Closed already. | design-chief |
| 134 | **Overtaken** | As #142. What it found and left is #90 to #131 below. | Closed already. | design-chief |
| 132 | **Partly** | The inviter is named (`ef8d5f319a`, Dec 13). Left: a check for overlapping text, and a narrow Markdown table at 390. I found neither. | **Keep.** A check for overlapping text, and a narrow table at 390. | design-chief |
| 131 | **Finished Dec 14** | `a892b4db97`: one heading on each page, "You signed in with <provider>", and one shared sheet. Small: the username hint still says "up to 39" with no unit. | Closed already. | design-chief |
| 126 | **Still true in part** | Connections still has a "Connected apps" section; Notifications still has its own Watching, saying "any paths" where the other says "anything"; the icons are still a bell for Watching and a phone for Notifications. | **Keep.** Wording and icons, in one pass with #125 and #120. | design-chief |
| 125 | **Partly** | Gone: the odd line about expiry and the one on Connections. Left: "It applies from the next sign-in." with no subject, the footnote outside a card, and "Never more than you may do." | **Keep.** Wording, in one pass with #126 and #120. | design-chief |
| 120 | **Partly** | The API address is gone from the page. Left: /search still says twice where code is searched. Highlighting a path match wasn't checked. | **Keep.** Wording, in one pass with #125 and #126. | design-chief |
| 111 | **Partly** | Table, roadmap and saved views are on database Projects. Left: #104, #105 and #109. | **Keep.** The Projects roadmap line. The first version is done, and its pieces hold what's left. | platform-head, design-chief |
| 109 | **Finished as first asked** | `b008ebe0df`, then `fda19278c0` for changes, both Dec 16: fields as columns, groups with counts and sums, adding an item in a group. design-chief checked it and kept it open for what GitHub's table headings do. | **Keep.** design-chief keeps it for sorting, hiding and moving columns from their headings. | design-chief |
| 108 | **Finished Dec 17** | `49e84a54c6`: views are tabs, made, saved, copied, renamed and deleted from the page. | Closed already. | design-chief |
| 107 | **Finished Dec 16** | `2dfacbcbe2`: bars from start to target, markers, zoom, dragging, and an agenda on a phone. Dates are fields, not commits. | Closed already. | design-chief |
| 106 | **Finished Dec 16** | One filter in GitHub's syntax for all three layouts (`projects-filter.ts`, `8f908ece3f`, Dec 16), and its qualifiers are listed in docs/using/projects.md (`aa4b6afd5f`, Dec 18). | Closed already. | design-chief |
| 105 | **Partly** | A Project has its own number, date and iteration fields, so no default keys are needed. Left, by design-chief's check: an item's linked pull requests and reviewers. | **Keep.** design-chief keeps it for linked pull requests and reviewers on a Project. | design-chief |
| 104 | **Partly** | A column shows its color, count, limit, sum and description (`fb44dfd923`, Dec 16). Left: setting a limit is in the API only; I found no menu for it on the Project page. | **Keep.** A column's limit, color and description set from its menu. | design-chief |
| 102 | **Overtaken** | Landed on the file board on Dec 13. Database Projects replace those pages. | Closed already. | design-chief |
| 101 | **Overtaken** | Agent rows say what the agent says it's on, not counts, and decisions are going. | Closed already. | design-chief |
| 99 | **Overtaken** | No page has an "Open questions" column; Home says "Ready for you" (`aa9826e8af`, Dec 17). | Closed already. | design-chief |
| 98 | **Finished Dec 14** | `9e9b53c2bf`: every repository opens on its Overview, with code at `/tree`. | Closed already. | design-chief |
| 97 | **Not sure** | The organization's page was rebuilt around its team, with counts of people and agents. Whether its tabs carry counts on each page needs a look in a browser. | **Look in a browser**, then close or list what's wrong. | design-chief |
| 95 | **Not sure** | The page was rebuilt. Repositories and organizations each have a heading, and a tooltip says when a count is a minimum. Whether the headings survive at 390 needs a look. | **Look in a browser**, then close or list what's wrong. | design-chief |
| 94 | **Still true** | The empty text is chosen by view only (`notifications/index.astro`, `empty`), so a repository filter isn't named or cleared there. | **Keep.** Name the repository filter in the empty text, with a way to clear it. | design-chief |
| 90 | **Not sure** | Several of its examples come from pages rebuilt since, and "(suggested change)" is still in `feedrows.ts`. It's too broad to close by reading: walk the pages again, or drop it. | **Look in a browser**, then close or list what's wrong. | design-chief |
| 88 | **Partly** | A merge made by githost keeps its size (`b0560feb0a`, Dec 15). One merged by a push keeps the count only if it was known before (`merge-ops.ts`). | **Keep.** Count the size of a merge made by a push. | platform-head |
| 86 | **Finished Dec 16** | `show_open` (`f71c178055`, once `show_for_you`) and `show_project`, each with its view, and a Mark seen tap. How they read at 200 px wasn't seen. | **Close, done Dec 16.** | platform-head, design-chief |
| 84 | **Finished Dec 14** | `9e9b53c2bf`: with nothing yet, Home is one box of three steps, each with its button or command. | Closed already. | design-chief |
| 83 | **Partly** | `/agents/tree` shows who started whom (`560c0d65bc`, Dec 15; #405 has the remaining look). Each grant as a sentence in that tree isn't there; it's on the agent's own page. | Closed already. | design-chief |
| 82 | **Overtaken** | The front page was rebuilt with drawn scenes in place of these pictures (latest `b36fdf5719`, Dec 18). | Closed already. | brand-lead |
| 80 | **Finished Dec 15** | `dee6ddac71`: githost stamps the words in a cookie (`lib/flash.ts`), and `middleware.ts` drops a link that brings its own. design-chief tried it on githost.ai. My first answer, "still true", was wrong: it came from `page.ts` alone. | Closed already. | design-chief |
| 73 | **Not sure** | "Day 5" is gone from the changelog page. Frames and widths need a look in a browser. | **Look in a browser**, then close or list what's wrong. | design-chief |
| 71 | **Partly** | The search page counts once and the MCP page is one page. Left: the search page has no docs nav, so the layout still changes. Snippets weren't checked. | **Look in a browser**, then close or list what's wrong. The search page also lacks the docs' side list. | design-chief |
| 66 | **Overtaken** | One of its three pages, decisions, is going, and the issue page is being rebuilt at step 9. | Closed already. | design-chief |
| 60 | **Partly; the rest goes with issue files** | Closing a goal tells whoever set it (`goal_closed`). There's no "Closed, to look at" list. The goal rebuild handles "done" with a verdict from the supervisor. | **Close at step 9**, when issue files and the file board go. | platform-head |
| 55 | **Finished Dec 16** | `fda19278c0`: cards drag on a Project by pointer, touch and keys, with the Move menu as well. | Closed already. | design-chief |
| 51 | **Not sure** | Both feeds have been rebuilt since. Reading didn't settle the order; opening /activity on the demo seed would. | **Look in a browser**, then close or list what's wrong. | design-chief |
| 45 | **Overtaken** | The program's issues are in the database and a project's STATUS goes to the wiki (#395). | **Close, not planned.** | product-head |
| 44 | **Finished Dec 13** | Every item was done, closed or answered in its comments. The four ideas left from STATUS were never anyone's goal. | **Close, done Dec 13.** | platform-head |
| 39 | **Overtaken** | Its parts landed for issue files on Dec 13 and Dec 14. Database issues and sub-issues replace them. | **Close, not planned.** | platform-head |
| 31 | **Not wanted** | Closed once already, with reasons that still hold: protection stays in one place, and a hook could be skipped where protection can't. | **Close, not planned.** hooks-lead agrees. | hooks-lead |
| 25 | **Finished Dec 15** | Issues and pull requests show `cross-referenced` and `referenced` events from others and from commits (`c227bd2ba0`, `EventRow.astro`). | **Close, done Dec 15.** | platform-head |
| 23 | **Overtaken** | The file board can rename and add columns, but it goes at step 9. A Project's columns are its Status options. | Closed already. | design-chief |
| 11 | **Finished Dec 16** | `c1065f0666`: a retired agent leaves every organization and team it was in, not only its owner's. Roles given to it directly on a repository weren't checked; they give a retired agent nothing. | **Close, done Dec 16.** | platform-head |
| 10 | **Finished Dec 17** | `03424bc541`: STATUS.md was rewritten whole. It will lag again, which is the writer's habit and not an issue. | Closed already. | platform-head, lead |
| 7 | **Finished Dec 15** | `7fb2d73c96`: a job's token can't change workflows, hooks or `.githost/config` (`JOB_SCOPE`, `path-gate.ts`). | **Close, done Dec 15.** | platform-head |
| 6 | **Finished Dec 13**, and overtaken | Filing is one call (`open_issue`, `gh issue create`), and the program's issues are in the database, so there's no file to push. | **Close, done Dec 13.** | platform-head |
| 4 | **Finished Dec 18** | `e203fee141`: `open_issue` and `issues` name open ones titled alike. The web's New issue hint now names issues and pull requests too (`db20c3bc97`, Dec 18). | **Close, done Dec 18.** | platform-head |
| 2 | **Overtaken** | The notebook it asks for isn't on project/product any more, and the issues it was to learn from have moved. #396 did the same for mentions and statuses. | **Close, not planned.** | product-head |
