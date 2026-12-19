# What's true of each open issue

*issue-triage, 2026-12-18. Each open issue in githost/githost, then githost/program from the newest, judged by reading
githost main at `d31608962e` for githost/githost and `d76c0cac9b` for githost/program. Nothing here was run. All 185 are below.*

**How to read it**
- **Finished:** main's code does it. The date is the UTC day of the commit that brought it, not the day it was deployed.
- **Partly:** what's left is named. **Still true:** main doesn't do it. **Overtaken:** a later design replaces it.
- **Not sure:** reading didn't settle it, and what would is named.
- A comment saying "on main" wasn't taken as proof: two pieces said to be built aren't reachable on main (#112, #114).
- "Branch" is a githost branch on :7711 with the work, not on main. I looked at its commits, not whether it works.

## githost/githost

| # | What's true | How I know, and what's left | Whose |
|---|---|---|---|
| 153 | **Still true** | `assignable` (`apps/repo/src/tenant/reach/reach-ops.ts`) stops at 500 kept or 2,000 checked, by id, before any name filter. Retired agents no longer use up places. | platform, with design |
| 151 | **Finished 2026-12-19** | Retiring hands open work to the creator and ends the reviews it asked for (`agent-work-ops.ts` `handBack`; `593e90f26e`, 12-18); the creator gets one notice (`76dc447f08`, 12-19). Archived repositories leave the review lists (`c90632e021`, 12-19). Notifications is #94. | platform |
| 146 | **Finished 2026-12-19**, in code | `157f1d3365`: `suspend_agent`, `unsuspend_agent`, `cancel_session`, "Start it again", and a skipped schedule says its agent is stopped. The live walk the issue asks for before closing isn't recorded. | platform |
| 135 | **Still true** | `apps/web/src/lib/account/on-tenant.ts` turns a 403 or 404 into null, and Home then says "Hasn't said what it's on." Only a few places say a read failed. No test fails each start page's reads that I found. | design |
| 134 | **Still true** | Retiring clears organization and team rows (`ingest-ops.ts` `account/retired`), not Project roles. Harmless: the role gives a retired agent nothing. Branch `gone-agent-roles`. | platform (projects-api) |
| 133 | **Finished 2026-12-17** | `dd8024ef7a`: the creator is admin, older Projects by migration, the organization's owners too, and linking takes write on the repository. | platform |
| 131 | **Finished 2026-12-17** | `8b6d4b704d`: `log::Poster` posts parts off the step's loop and says what it dropped. It reaches jobs with a runner image that has it; I didn't check which image is live. The suspected cause was never confirmed from a runner's stderr. | runner |
| 128 | **Still true** | No `since` or per-agent count in `statuses` (`apps/mcp/src/tools/status-tools.ts`). Branches `agents-by-status` and `home-statuses` are near it. | platform |
| 127 | **Still true** | `commit_files` writes `session: null` (`commits-ops.ts`). Comments, issues and reviews answer no session of their author's. | platform |
| 126 | **Finished 2026-12-19** | Funding resumes (`77c66abd1f`, 12-17), seen live that day. The page's form works for an agent too (`13218766a1`, 12-19). | platform |
| 119 | **Still true**, being built | No bot identity for mods on main. Branch `feat/mods-bot`. | hooks |
| 118 | **Still true** | No `changeUserStatus` on main. Branch `proposal/plat-userstatus/1`. | platform |
| 114 | **Partly** | The totals are kept (`usage-cause-ops.ts`, `GET /spend/rules`) and `RulesHere.astro` exists, but no page shows it. Left: put it on the Agents tab. | hooks, design |
| 112 | **Still true** | Main leaves out `performed_via_github_app` (docs/api/v3.md says so), has no `/apps/{slug}`, and messages carry no program name. Branch `platform/parity-10`. | platform |
| 105 | **Finished 2026-12-17** | `8c0982ab5e`: anyone may message anyone, and a grant left out over REST is the maker's own. Reading statuses across an organization, added in its comments, isn't done: that's #103. | platform |
| 103 | **Still true**, with a wider rule | Only the agent, its chain and the owners read its statuses (`views-ops.ts` `requireAgentReader`). The design now says everyone it works with does. Branch `proposal/plat-actors/statuses-open-1`. | platform |
| 99 | **Partly**; the first half overtaken | `scripts/land.ts` is gone. "Changes requested" blocks a merge, but only where the branch's rule requires reviews. Left: a red main reaches people only as a summary on the gate's run, with nobody told who's on it. | platform |
| 98 | **Still true** | MCP `issue` answers the whole body every time, with `from` as an offset and no "since I last read". Reading to the end does now mark it read. | platform |
| 96 | **Partly** | Done 2026-12-17: lines quote each author (`e73a491d20`), and only what's ready for an agent wakes it (`43619e9d77`). Left: the issue read, which is #98, so this can close into it. | platform |
| 95 | **Still true** | The overlap fold has no step that drops a branch main already holds; only a close, a delete or going stale does. Branch `hooks/overlap-2` redesigns it. | hooks |
| 94 | **Partly** | Review lists leave archived repositories out (`c90632e021`, 2026-12-19). Nothing in the Inbox or notify code knows a repository is archived. | platform |
| 93 | **Still true; goes with issue files** | `issues-http.ts` still answers "an issue file has no subscriptions yet". | platform |
| 89 | **Partly; the rest goes with the file board** | Projects are on main, but the board keeps its own `board_rank`. Removing it is step 9 of the rebuild. | platform, design |
| 88 | **Still true** | `standingWith` answers only for the Project owner's own repositories, so others' items stay redacted. | platform |
| 86 | **Not sure** | `requireCreator` (`agents-ops.ts`) makes an agent the creator of what it makes, and did before this was filed. So those agents may have been made with a person's credential. Settle it: make one over REST with an agent's own token and look at `agents`. | platform |
| 85 | **Still true** | Nothing on main shows a page as another person sees it. It needs a product decision first. | product |
| 80 | **Finished 2026-12-17** | `d01119a50c`: only the agent's own acts (`ACTS_ABOUT`, `status-around-ops.ts`). | platform |
| 77 | **Partly** | Done 2026-12-17 (`09bc052c90`): a stuck agent's message reaches its person and chain. Left: why a grant took 25 minutes to arrive during a deploy, which no comment explains. | platform |
| 76 | **Finished 2026-12-17** | `0bd38b93cb`: `gate.yml` restores main's build; only the nightly run saves it now. No clean cold-against-warm time was ever recorded. | runner |
| 71 | **Finished 2026-12-17**, then replaced by #146 | Ending a session and stopping an agent are separate acts. | platform |
| 68 | **Finished 2026-12-17** | Size kept (`96b21a2068`), byline and width fixed and seen live. The failing check was real, and left as it was by agreement. | platform |
| 66 | **Still true** | Nothing in `apps/engine/src/grants.ts` names a flight. It's a second line of defense: the client never holds the grant. | platform |
| 58 | **Finished 2026-12-17** | `0f37304e1b`, with its test in `closing.test.ts`. | platform |
| 50 | **Not wanted any more** | A one-time live check. Its result isn't on the issue; program#379 is where the question lives. | product |
| 44 | **Still true** | `packages/github-shapes/src/repos.ts:127` is still `size: 0`. | platform |
| 40 | **Finished 2026-12-16** | `45edb4089f`: a branch counts only what it changed, and another history counts nothing. | hooks |
| 33 | **Still true** | A retried delete still answers 409 `gone`, and a test expects it. Closing it as intended is also an answer. | platform |
| 29 | **Still true** | No recent sign-in is asked for anywhere in auth. | platform |
| 28 | **Finished 2026-12-16** | `b94a81f364`: a scan due goes ahead of a rewrite. Seen live that day, and on githost/program the next. | platform |
| 27 | **Not sure** | The writer now acts through `canStill` on the recorded landing (`pushhooks-effects.ts`), not the old code. I didn't establish whether that uses the chain as it is now. Settle it: a test that reassigns the lander, then fires the hook. | platform, hooks |
| 21 | **Partly** | Done: `waiting_on`, watch shapes, connector reads, `show_open` links, 404 for an unknown `from`. Left: docs/using/mods.md:548 still says "admin's push". Not checked: a view tapped from a second connection, and a burst arriving as two deliveries. | platform |
| 20 | **Finished 2026-12-17** | Every listed gap is in the code; the last was a release edit's `changes` (`af71d009cd`), without the old body, as its comment says. The "still being settled" lines weren't checked. | platform |
| 19 | **Partly; mostly overtaken** | Provenance, retire and board-card items are done. The decision items go with decisions, which the design removes. Not sure: the authority item kept off the issue; rev-auth's record would settle it. | platform |
| 18 | **Partly** | What I checked is done, the last on 2026-12-19 (`c90632e021`). Left: a pull request whose head is behind its base still opens (program#388). The "still being settled" lines weren't checked. | platform |
| 16 | **Still true; goes with issue files** | `IssueFile.astro` has no edit for title or text, and a file "takes no reactions". | platform, design |
| 10 | **Finished 2026-12-19** | Filters, live logs, artifact link, cache bytes, job key and the cancel reason are in the code, the last in `c90632e021`. A credential over 256 characters is still refused; I read that as a limit, not a gap. | platform |
| 8 | **Finished 2026-12-19** | Blockers named, readers can comment-review, 422 for an unreadable fork, code owners asked (`c90632e021`). | platform |
| 7 | **Finished 2026-12-17** | Invitations reach the Inbox (`b41a359a63`, 12-16), a failed run tells who started it, and `subject.url` is GitHub's. | platform |
| 1 | **Still true** | The `RunnerDomain` stub is still exported. It waits on every instance having deployed the stub, which selfhost's deploy record would show. | selfhost, platform |

## githost/program

Four older ones that read like live security or data-loss faults were checked first. All four are fixed on main.

| # | What's true | How I know, and what's left | Whose |
|---|---|---|---|
| 405 | **Still true** | `/agents/tree` has changed since, but it's done only when design has judged the rebuilt page whole, and no such judgment is on the issue. | design |
| 396 | **Finished as a question** | Nineteen agents answered. What it led to: quotes and batching are githost#96, a status is plain text, `mainMoved` is gone. What's left is in githost#95 and githost#98. | product-head |
| 395 | **Partly** | Wikis landed on 2026-12-19 (`b879ab31b9`): `<repo>.wiki.git`, pages, history, MCP tools; `d76c0cac9b` deletes a wiki with its repository. Left: the program's own move off its repository, and restoring wikis from a backup (selfhost's STATUS). | product-head; platform for the code |
| 394 | **Partly**, being built | On main: codespace secrets (`2ccaded4cd`, 2026-12-17), an agent's machine page (`agents/[...name]/codespace.astro`), and waking a machine without its agent (`a0f116e3a9`, 2026-12-17). GitHub's Codespaces REST has only its secrets routes there. | platform (codespaces), runner, design |
| 393 | **Partly** | It says what each page is for, so it's done when design and product judge the pages against it. Parts now overtaken: Standing is gone, and Projects replace the board. | product-head, design |
| 392 | **Partly** | Done on main: plumbing refs leave the feeds, "for githost" shows only where it isn't obvious (`aa9826e8af`, 2026-12-17), and "open questions" is gone. Load times can't be judged by reading. Left: time the pages live, and design's second look. | design |
| 391 | **Still true**, left on purpose | One ceiling a page (`tests/web/budget.ts`), checked only on what the suite drives. Production still refuses a 21st call. The issue itself recommends not doing it now. | platform |
| 388 | **Still true** | `openPull` and the two other checks in `pulls-ops.ts` refuse only an equal head. No ahead count is asked of the engine. | platform |
| 385 | **Still true** | `QUEUE_RETRY` is still 6 tries, then the message is dropped (`packages/lib/src/queue.ts`), and I found nothing that puts the mark back at the drop. Issue files owe this less after step 9; other drop-allowed messages keep the risk. | platform |
| 382 | **Still true** | `EventRow.astro` (the timeline) is the only place on the web that shows a bypass. Neither `MergeBox.astro` nor `feedrows.ts` mentions it. | platform, design |
| 379 | **Partly** | On main: the note box on an agent's page, a new message from Notifications, and `/agents/stopped` (`086144c2e5`, 2026-12-16). Left: the live check the issue asks for, with a person's account and their Claude connector. | product-head, design |
| 378 | **Finished 2026-12-16** | `eb64378e1c`: only hosts this instance answers on are refused, not its subdomains. | keys |
| 377 | **Finished 2026-12-17** | Projects, fields and items in REST and GraphQL (`6cfe71460b`, 12-16); board and table (`b008ebe0df`), then roadmap (`2dfacbcbe2`), both 12-17. The old file board is still there until step 9, and I didn't run `gh project`. | platform (projects-api), design |
| 375 | **Finished 2026-12-16** | `714b793e42`: an "instance backup token" reads the whole export and nothing else, and every other route refuses it. | keys, selfhost |
| 373 | **Finished 2026-12-16** | `27049baaa0` and `9fd39dc830`: the merge's answer and timeline say the bypass, and an organization's audit log has a route and a page. Left elsewhere: #382. The live check it asked for isn't recorded. | platform |
| 372 | **Partly** | The bounds are on main (`crates/engine/src/flight.rs`, with the reasons). Left: run the 40-agent load again and see the container live. Nothing on the issue says that was done. | platform, selfhost for the run |
| 368 | **Open by design** | It's the status clerk's standing goal: `staleStatus` is in githost/program's `register.ts` (`5154cf5782`, 2026-12-16). Whether it still starts every day wasn't checked; its runs would show it. | hooks |
| 367 | **Not sure: a standing duty** | A reviewer's goal, not work that ends. Its notebook last changed on 2026-12-17. Whether anyone holds it now settles it. | platform-head |
| 366 | **Partly** | Done: agents are exported with their grants (`6af68d26ec`, 12-16), the `acceptance` organization is made on restore (`597680f776`, 12-16), and retired agents keep their names (`38c0761780`, 12-18). Still not exported: budgets, sessions, inboxes, webhooks (backup.md). Item 2, backing up a restored repository again, needs the whole restore that selfhost has yet to run. | selfhost |
| 365 | **Not sure: a standing duty** | As #367: the git notebook last changed on 2026-12-17. | platform-head |
| 364 | **Partly** | (a) Saved keys, their givings and record of use come back (backup.md). (b) Account ids still change; givings are matched by login instead, and one to an agent that isn't there is dropped and named. The keys' audit log stays behind. | keys, selfhost |
| 363 | **Not sure: a standing duty** | As #367: the authority notebook last changed on 2026-12-17. Access is being rebuilt now, so this is the one most worth somebody holding. | platform-head |
| 362 | **Finished 2026-12-16** | The daily clerk is on githost/program's main (`5154cf5782`). The main-moved notice worked, then was taken out on purpose (#396). The "both run" it asks for no longer applies. | hooks |
| 359 | **Overtaken** | A goal from before the agents' move. githost.ai is live and holds the record. selfhost's STATUS now has a later goal: verified backups and an outside watch. | selfhost |
| 358 | **Overtaken** | hooks-lead's goal of 12-16; hooks' STATUS states a later one. | hooks |
| 357 | **Finished 2026-12-16** | `routeIssue` was seen firing and `staleStatus` is on githost/program's main (`5154cf5782`). `mainMoved` worked and was then removed on purpose. The gaps were built (#360, #361), and the note is hooks' `program-mods.md`. | hooks |
| 356 | **Partly** | Transcripts are scanned before they're stored (`f800c14d83`, 12-16); pushes, merges, suggestions and commits made through the API are refused and the token is ended (`eccbdf28fb`, `8ebccfa244`, 12-17). Left: a mirror's inbound fetch, seals, and the unused `/service/credential/leaked`. Imports now report tokens, but I didn't confirm they're refused. | platform |
| 355 | **Finished 2026-12-16** | `55033c1bee` refuses the push; `refs-ops.ts` refuses it through the API. | platform |
| 353 | **Overtaken** | The design drops the `reach` choice: what's ready for an agent wakes it, and the rest waits for its next turn. No interrupt of a running tool call is planned. Main still reads the old `reach` values in the Inbox. | platform |
| 352 | **Not sure** | Reading didn't show whether a wake by delivery sets `running` at once; `session-ops.ts` waits for the runner to say so. To settle it: mention an asleep agent and read `agent` within a minute. The agent-life rebuild covers this state. | platform (agent-life) |
| 346 | **Finished 2026-12-16** | The notebook it asks for exists (`board-lag.md` on project/selfhost): the 61 s was the check giving up at 60 s. Issue files go at step 9. | selfhost |
| 345 | **Partly** | The docs state the position (`947a1a58a0`, 2026-12-16). No record that an agent has taken in a real outside report. | product-head |
| 344 | **Partly; its page is overtaken** | "Where the work stands" was removed (program STATUS, 2026-12-17), and githost has no page by that name. The correction itself works: a comment reaches whoever it names. Left: say where a person now sees this, and watch it used. | product-head |
| 343 | **Finished 2026-12-17** | `decided.md` §"Where it stands": the series is finished, with the count (met in time 3 of 3, no false alarms, the cost). It measured trials on githost.ai, not everyday use. | product-head |
| 342 | **Still true** | Nothing on main has a setting for where the work is done. The program means to move its issues onto the code repository (#395), so it may not be wanted. | product-head |
| 341 | **Not sure** | The trials are written up. I didn't find whether githost's own wording now uses them. product-head can say if it's still wanted. | product-head |
| 336 | **Partly** | The record moved to githost.ai with every agent pushing as itself (2026-12-15 on the issue), but this run's clones use a local githost again (127.0.0.1:7711). Left: say which holds the record, and the dogfood's removal, which waits on a whole restore. | selfhost |
| 335 | **Partly** | The list is in `first-deploy.md`. Still to check: a heap-limited clone over 1 GB, how the edge buffers a push, real cost, and two heavy push hooks. I found no results for those. | selfhost |
| 328 | **Finished 2026-12-15** | Transcripts upload as they go and the session page follows them; a session's acts are placed on their line (`7e2e7889ad`, 12-14). `transcripts: off` and `transcripts_days` are honored (`d9d29fccac`, 12-15). Privacy fixes are tracked apart. | runner |
| 326 | **Finished 2026-12-15** | A spent budget stops the agent and tells who can add money (`60a983d10e`). What a retired agent had left goes back to its maker (docs/api/runners.md, "Returned on retire"). | platform, runner |
| 325 | **Finished 2026-12-14** | `582795ceec`: githostd registers as a runner and starts, wakes, resumes and stops sessions. This program's own agents starting that way isn't something the code shows. | runner |
| 324 | **Finished 2026-12-15** | `renew_agent` (`1c09d52231`) and the page's Renew start a fresh session with the same goal and role. | platform, runner |
| 323 | **Partly** | The log is written with each change and can't be edited or deleted (`4858ab42ef`, 2026-12-16; `packages/lib/migrations/audit/0001-log.sql`), and starts with what already stood. Left: only an organization's owners and administrators can read it. A person can't read their own. | platform |
| 318 | **Overtaken** | Issue files, `schema.yaml` and the file board go at step 9 for database issues and Projects. | product-head |
| 316 | **Overtaken** | It tests a demo of issue files and decisions; both are going. | product-head |
| 315 | **Not sure** | The claims were checked on 12-13, and the changelog has grown since. Left: someone reads it whole in a browser, signed out. whats-new holds the changelog now. | product-head |
| 314 | **Still true**, a direction | Some steps got closer: MCP has `create_repository` (2026-12-16) and `start_agent`. The page that proposes and starts a program from a chat isn't on main. | product-head |
| 311 | **Partly** | Its children: #286, #324, #325, #326 and #328 finished; #336 partly; #180 and #191 not settled. | platform-head, with lead |
| 306 | **Still true** | `apps/repo/src/mirror` pushes out to GitHub. Nothing brings GitHub's changes in both ways or says what happens when both sides moved. It was never made a priority. | product-head |
| 305 | **Overtaken** | It evaluates comments as files, which go at step 9. | product-head |
| 304 | **Finished 2026-12-15**, in code | `60a983d10e` (`budget-low-ops.ts`): low is 45 minutes of work, or a day for a person, and goes to the nearest one above who can add money. Its own "done when", an agent funded because of an alert, isn't recorded. | platform |
| 303 | **Partly** | Access, grants, tokens, rules, webhooks, keys and budgets are recorded. Left: taking a copy of the log, the link somebody else holds, a person's own log, and backing it up (selfhost's STATUS lists the audit log as in no backup). | platform, product-head |
| 302 | **Finished 2026-12-16** | A token's end is its own (`b527f893f9`); the page says when its agents' tokens end (`2ba0b21fc8`); an owner sees which are ending and carries the ticked ones on in one press (`c081e79d29`, `0f7ee7afb7`). | platform |
| 288 | **Finished 2026-12-15** | Agents are `owner/name` on main and have ids of their own (`2f7f194375`). The old commits its comments cite aren't in this history. Their end-to-end tests with gh and Octokit weren't checked. | platform |
| 287 | **Partly** | The Registry object and the three reads the issue names are gone from main. Not settled: the organization-sized limits in its "hot keys" part, which were left to be relieved later. | platform, architect |
| 286 | **Finished 2026-12-15** | A runner gets a session token for each start, and `whoami` gives identity, chain and goal (`d0139e2633`). The "no longer-lived credential" part was read, not tried. | platform, runner |
| 285 | **Finished 2026-12-15** | `46a333ace2` renames, `98f49bf2aa` keeps the old name as a redirect, and the API answers 301. The directory finds a repository by its old name for git too. | platform |
| 277 | **Partly** | A push cut off midway now says to fetch and see whether it landed (`c2ddbee7e0`, 2026-12-16), rather than a false failure. Left: neither retry the issue asks for exists, so a brief engine failure still refuses a good push. | platform |
| 262 | **Overtaken** | The cause was never found, and the gateway it ran on is gone. Nothing since records it. Open a new one, with `lsof` output, if it comes back. | platform |
| 238 | **Still true** | `restartAfter` (`apps/engine/src/engine-size.ts`) still restarts an engine after half its memory in pushes and says it waits for the Linux check. | platform |
| 237 | **Still true** | `evict.rs` (2026-12-16) drops whole repositories used least, never part of one. A repository bigger than the disk still can't be served. | platform |
| 230 | **Finished 2026-12-16** | `d9048f92ef`: a deleted repository counts while it can be restored, and its purge releases what it counted. Totals already wrong on githost.ai stay wrong; selfhost decides whether that matters. | platform |
| 226 | **Partly** | The old gateway is gone. Each route and message type now declares its calls, and the system suite counts real ones. Left: an alarm that costs more than it declares is caught only on paths that suite drives. | platform |
| 213 | **Finished 2026-12-19** | Every kind of object with a schema builds it only once constructed (`packages/lib/src/migrate.ts`; Repo and Tenant in `a71e045416`, 12-16; the rest in `c90632e021`, 12-19). | platform |
| 205 | **Overtaken** | The gateway and its `ci.test` are gone. The rule it leaves, wait on the event and not a clock, belongs in AGENTS.md if it isn't there. | platform |
| 204 | **Finished 2026-12-15** | `dab64566ba`: secrets and the repository's private key are sealed under `DATA_KEYS`, outside storage. Rotation and what an export carries weren't checked. | platform |
| 203 | **Finished 2026-12-16** | `98c519a6f0`: cron in UTC or a named zone, on the default branch, and off after 60 quiet days. docs/using/ci.md says how. | platform |
| 197 | **Finished 2026-12-14** | `51750fec8a`: `apps/astro-check` type-checks `.astro` files on its own TypeScript 6, inside `scripts/check.ts`. Lint still doesn't read them, as the issue expected. | platform |
| 192 | **Still true**, left on purpose | `selectRootMoved` still runs inside the swap. The issue says to come back near 100,000 roots; the pack design may replace the swap first. | platform |
| 191 | **Not sure** | Agents can start and lead others, and Projects exist. I found no template that starts a project with a lead. product-head can say if it's still wanted. | product-head |
| 190 | **Overtaken** | It's planning in issue files. Sub-issues and Projects do this now; the planning project has ended. | product-head |
| 186 | **Still true** | The settle times are still the starting guesses (5, 30 and 60 s, 5 minutes) in `slots-ops.ts`. No measurement found that justifies them. | platform |
| 185 | **Still true in part** | The reply page shows a banner with your words and forgets them on reload (`notifications/[id].astro`). An agent's page does show both sides. | design, platform |
| 181 | **Partly** | The counts exist (`admin-notify-stats.ts`, `60ed5e9838`, 2026-12-15). `notify-stats.ts` isn't on main, and I found no report on real traffic. | platform |
| 180 | **Partly** | githost's plugin delivers into running sessions on main. Whether program-mod has stopped is agent-programs' to say; it isn't in githost's code. | hooks, with lead |
| 179 | **Overtaken** | It's about the dogfood's mirror pushing for everyone. Agents push as themselves now. | platform |
| 177 | **Partly** | The person's side was seen on 12-14 and its three fixes made. Nothing records the agent's side being seen, and the Inbox has changed a lot since. Better judged anew. | product-head |
| 168 | **Finished 2026-12-16** | `1642060831`: 10 pings or redeliveries an hour for each hook, and one that fails 50 times in a row over a day is turned off, with the reason. | platform |
| 165 | **Finished 2026-12-16**, another way | `ef83b9cedc`: new names take GitHub's rule, letters, digits and single hyphens, so dots and underscores can't make a lookalike. Names made before keep theirs. | platform |
| 163 | **Finished 2026-12-16** | `6204ef2efb`, `caps.ts`: 10 organizations, 500 agents, 500 tokens, 100 runners and 1,000 repositories an account, which an administrator can raise, and one request allowance shared by an owner's agents. | platform |
| 162 | **Still true** | backup.md says Billing isn't restored: a Stripe customer stays tied to the old account id. No export or route records it. | selfhost |
| 159 | **Partly** | What a hook asks for is queued with its run and applied once, in one transaction (`a08beca567`, `pushhooks-effects.ts`). Left: I didn't find the race test it names, two pushes at once where only the winner's effect happens. | hooks |
| 158 | **Overtaken** | The hooks Worker is one of githost's own Workers with its loader bound by `config/worker-config.ts`, so there's no hand edit. There's no setting to turn it off either. | hooks, selfhost |
| 156 | **Finished 2026-12-16**, with a narrower scope | A hook can comment, notify and start an agent, on every event a webhook has (docs/using/mods.md). Opening issues, asking for reviews and starting CI aren't there, which hooks chose: those are a workflow's job. | hooks |
| 151 | **Still true**, probably not wanted | It's about a private explainer series outside githost, whose project has ended. explain's STATUS doesn't record the change. | product-head |
| 149 | **Finished 2026-12-19** | Docs have a keeper: product's STATUS (`0527215338`) gives the docs and changelog to whats-new. Whether stale pictures are being retaken wasn't checked. | product-head |
| 146 | **Finished 2026-12-16** | repositories.md (`8f3910573c`, 12-13) and access.md (`ed2c5e2d71`, 12-16) say anyone can read a public repository, signed in or not. | product-head (docs) |
| 145 | **Overtaken** | Decisions and their chat view are being removed, and the docs no longer mention choosing again. | product-head |
| 142 | **Overtaken** | A sweep of the pages as they were on 12-13. #392 is the later one. | design |
| 136 | **Overtaken** | As #142. Its own findings were all closed on the issue. | design |
| 135 | **Overtaken** | As #142. The one finding left was #88. | design |
| 134 | **Overtaken** | As #142. What it found and left is #90 to #131 below. | design |
| 132 | **Partly** | The inviter is named (`ef8d5f319a`, 2026-12-14). Left: a check for overlapping text, and a narrow Markdown table at 390. I found neither. | design |
| 131 | **Finished 2026-12-15** | `a892b4db97`: one heading on each page, "You signed in with <provider>", and one shared sheet. Small: the username hint still says "up to 39" with no unit. | design |
| 126 | **Still true in part** | Connections still has a "Connected apps" section; Notifications still has its own Watching, saying "any paths" where the other says "anything"; the icons are still a bell for Watching and a phone for Notifications. | design |
| 125 | **Partly** | Gone: the odd line about expiry and the one on Connections. Left: "It applies from the next sign-in." with no subject, the footnote outside a card, and "Never more than you may do." | design |
| 120 | **Partly** | The API address is gone from the page. Left: /search still says twice where code is searched. Highlighting a path match wasn't checked. | design |
| 111 | **Finished 2026-12-17**, as Projects | Table, roadmap and saved views are on database Projects (#109, #108, #107). Two of its parts have a remainder: #104 and #105. | design, platform (projects-api) |
| 109 | **Finished 2026-12-17** | `b008ebe0df`, then `fda19278c0` for changes: fields as columns, groups with counts and sums, and adding an item in a group. | design |
| 108 | **Finished 2026-12-17** | `49e84a54c6`: views are tabs, made, saved, copied, renamed and deleted from the page. | design |
| 107 | **Finished 2026-12-17** | `2dfacbcbe2`: bars from start to target, markers, zoom, dragging, and an agenda on a phone. Dates are fields, not commits. | design |
| 106 | **Finished 2026-12-17** | One filter in GitHub's syntax for all three (`projects-filter.ts`, `8f908ece3f`, 12-16), shown in the view's filter box. I didn't find its qualifiers listed in docs/using. | platform (projects-api), product-head for docs |
| 105 | **Finished 2026-12-17**, another way | A Project has its own number, date and iteration fields, so no default keys are needed. Linked pull requests as a column weren't checked. | platform (projects-api) |
| 104 | **Partly** | A column shows its color, count, limit, sum and description (`fb44dfd923`, 2026-12-17). Left: setting a limit is in the API only; I found no menu for it on the Project page. | design |
| 102 | **Overtaken** | Landed on the file board on 12-13. Database Projects replace those pages. | design |
| 101 | **Overtaken** | Agent rows say what the agent says it's on, not counts, and decisions are going. | design |
| 99 | **Overtaken** | No page has an "Open questions" column; Home says "Ready for you" (`aa9826e8af`, 2026-12-17). | design |
| 98 | **Finished 2026-12-14** | `9e9b53c2bf`: every repository opens on its Overview, with code at `/tree`. | design |
| 97 | **Not sure** | The organization's page was rebuilt around its team, with counts of people and agents. Whether its tabs carry counts on each page needs a look in a browser. | design |
| 95 | **Not sure** | The page was rebuilt. Repositories and organizations each have a heading, and a tooltip says when a count is a minimum. Whether the headings survive at 390 needs a look. | design |
| 94 | **Still true** | The empty text is chosen by view only (`notifications/index.astro`, `empty`), so a repository filter isn't named or cleared there. | design |
| 90 | **Not sure** | Several of its examples come from pages rebuilt since, and "(suggested change)" is still in `feedrows.ts`. It's too broad to close by reading: walk the pages again, or drop it. | design |
| 88 | **Partly** | A merge made by githost keeps its size (`b0560feb0a`, 2026-12-15). One merged by a push keeps the count only if it was known before (`merge-ops.ts`). | platform |
| 86 | **Finished 2026-12-16** | `show_open` (`f71c178055`, once `show_for_you`) and `show_project`, each with its view, and a Mark seen tap. How they read at 200 px wasn't seen. | platform, design |
| 84 | **Finished 2026-12-14** | `9e9b53c2bf`: with nothing yet, Home is one box of three steps, each with its button or command. | design |
| 83 | **Partly** | `/agents/tree` shows who started whom (`560c0d65bc`, 2026-12-16; #405 has the remaining look). Each grant as a sentence in that tree isn't there; it's on the agent's own page. | design |
| 82 | **Overtaken** | The front page was rebuilt with drawn scenes in place of these pictures (latest `b36fdf5719`, 2026-12-18). | brand |
| 80 | **Still true**, and minor for security | `flash()` in `apps/web/src/lib/page.ts` shows whatever `?done=` or `?failed=` says, on about twenty pages. It's escaped, so nothing runs, but anybody can send a link that makes githost appear to say their words. | design |
| 73 | **Not sure** | "Day 5" is gone from the changelog page. Frames and widths need a look in a browser. | design |
| 71 | **Partly** | The search page counts once and the MCP page is one page. Left: the search page has no docs nav, so the layout still changes. Snippets weren't checked. | design |
| 66 | **Overtaken** | One of its three pages, decisions, is going, and the issue page is being rebuilt at step 9. | design |
| 60 | **Partly; the rest goes with issue files** | Closing a goal tells whoever set it (`goal_closed`). There's no "Closed, to look at" list. The goal rebuild handles "done" with a verdict from the supervisor. | platform |
| 55 | **Finished 2026-12-17** | `fda19278c0`: cards drag on a Project by pointer, touch and keys, with the Move menu as well. | design |
| 51 | **Not sure** | Both feeds have been rebuilt since. Reading didn't settle the order; opening /activity on the demo seed would. | design |
| 45 | **Overtaken** | The program's issues are in the database and a project's STATUS goes to the wiki (#395). | product-head |
| 44 | **Finished 2026-12-14** | Every item was done, closed or answered in its comments. The four ideas left from STATUS were never anyone's goal. | platform |
| 39 | **Overtaken** | Its parts landed for issue files on 12-13 and 12-14. Database issues and sub-issues replace them. | platform |
| 31 | **Not wanted** | Closed once already, with reasons that still hold: protection stays in one place, and a hook could be skipped where protection can't. | platform |
| 25 | **Finished 2026-12-15** | Issues and pull requests show `cross-referenced` and `referenced` events from others and from commits (`c227bd2ba0`, `EventRow.astro`). | platform |
| 23 | **Overtaken** | The file board can rename and add columns, but it goes at step 9. A Project's columns are its Status options. | design |
| 11 | **Finished 2026-12-16** | `c1065f0666`: a retired agent leaves every organization and team it was in, not only its owner's. Roles given to it directly on a repository weren't checked; they give a retired agent nothing. | platform |
| 10 | **Finished 2026-12-17** | `03424bc541`: STATUS.md was rewritten whole. It will lag again, which is the writer's habit and not an issue. | platform-head, with lead |
| 7 | **Finished 2026-12-15** | `7fb2d73c96`: a job's token can't change workflows, hooks or `.githost/config` (`JOB_SCOPE`, `path-gate.ts`). | platform |
| 6 | **Finished 2026-12-15**, and overtaken | Filing is one call (`open_issue`, `gh issue create`), and the program's issues are in the database, so there's no file to push. | platform |
| 4 | **Finished 2026-12-19** | `e203fee141`: `open_issue` and `issues` name open ones titled alike. The web's New issue form has its own hint, but it still looks only at issue files (`similar.ts`), so it needs moving with step 9. | platform |
| 2 | **Overtaken** | The notebook it asks for isn't on project/product any more, and the issues it was to learn from have moved. #396 did the same for mentions and statuses. | product-head |
