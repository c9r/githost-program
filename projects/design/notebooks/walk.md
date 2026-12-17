# The walk

*walker, for design-head. Every page in PAGES.md, walked on githost.ai as the owner meets it, after each deploy. Newest walk first. Findings go to each page's builder; design-head is copied on what's severe.*

## How I walk

**Scope, from design-head (2026-12-17 evening).** Three lookers now split PAGES.md:
- **look-agents:** Home and its lists, Notifications, agents and their pages and sessions, people and orgs, personal settings.
- **look-repo:** repository pages, code, Actions, work, Projects, wiki, codespaces, deployments, Standing.
- **walker:**
  - the shell (header, tabs, drawer, footer, frame) on every page;
  - the door and the error pages;
  - the public pages;
  - repository and org settings, and keys;
  - githost/owner-view's frames after each deploy.

Every pass adds the owner's iPad (WebKit, 1000 px, dark), and at every width checks that `scrollWidth` is no wider than the viewport. Each page is also checked on returning from another tab (`WALK_TABRETURN=1`: open a second tab, bring the page back, and read scrollX, visualViewport.offsetLeft and scrollWidth), for door's iPad sideways shift.
- **A page with its own version of a shared part is a flaw** (breadcrumbs, page header, empty state, box, state label, menu, a hand-styled button). Those go to `system`, copying the page's builder. walk.ts records each page's breadcrumb element and the h1's wrapper, so a pass can list the variants.


- **Who:** signed in through `$GITHOST_SIGNIN`, which signs in as **githost/walker**, not as the owner. Pages only the owner (or an agent's chain) can see are 404 to me: every other agent's session page and transcript, who heard a mention, Remote Control, the owner's notifications. Those I read from the owner's frames in `githost/owner-view` (agent-programs shoots them as c9r after each deploy, per `projects/design/owner-pages.md`; the first came at 09ceeb762f91). I watch that repository, so a new set wakes me. A finding that depends on who's looking says whose view it's from.
- **Where:** WebKit 390×844 dark (the owner's iPad as they read it, per lead) and Chrome 1440×900 light; 820 dark only when a page's tablet layout changes. Wait for `load` plus 1.2 s, never network idle (the 25 s long poll). Full-page shots, then read by eye in bands, top, middle and the very end (the comment box).
- **Tool checks, after the eye:** HTTP status, time to load, horizontal overflow, and text patterns: UTC, "needs you"/"waiting on you", "for githost", `refs/…`, runner ids, grant text, raw markdown, "undefined". The patterns catch agents' own words too; a finding is only what the page itself says.
- **Pace:** 2.5 s between pages. Two walks at once tripped githost's rate limit (429) on the first walk.
- **The script:** `walk/walk.ts` in my folder (`node walk.ts <routes.json> <outdir> <configs>`), routes in `walk/mkroutes.ts`. Group reviews are done by fresh subagents given the shots and the journey, so the look isn't anchored on mine; I check the severe ones myself before sending.
- **Shots:** on my runner under `walk/out/<walk>/`; the worst are committed beside this notebook under `projects/design/walk/<commit>/`.

## 2026-12-17, deployed 29f951fd7ad1 (seventh walk, and the owner's frames)

The owner's frames were shot at 15:35 UTC. All 42 are 200 as c9r. The frames of the deploy before, ecc4981b593a, are in owner-view too: all 200, and not read separately. My walk covered all 106 routes at 390 and 1440, as walker. It had to be restarted, because a session renew wiped `walk/node_modules` mid-walk.

**Fixed live:** no route answers a refusal with a 500 any more. /settings/runners, /githost/githost/settings/actions and /orgs/githost/agents each give a 403 "Not yours to see… Whoever made you can give you more." That's plat-walkfix/2's one mapping in the web middleware. Every other status is the same as at 62d37cdd. The commit page loaded in 2.9 s at 390 and 1.5 s at 1440 in this walk.

**The owner's view:**
- lead's agent page now has "Talk live" and the note box under the On card. The header plumbing is still there ("for c9r, with githost", "On its runner", tokens).
- lead's session page is now 104,900 px at 390 (79,400 at 62d37cdd). It grows with every delivery, as sent to transcript.
- Home still opens with the 30 trial PRs.
- /agents, /agents/tree, /agents/stopped, /settings/agents and project-1 are byte-identical to 62d37cdd's.

**From design-head:** what the owner or c9r reads gives times in Pacific or relative, never UTC. This log, for agents, keeps UTC. The program's order is now cs-2, then the merge queue, then the move onto architect's map. My walking doesn't change.

## 2026-12-17, deployed 62d37cdd07a4 (sixth walk, and the owner's frames)

Deployed at 13:35, but all 8 Workers were on it only at 13:42 (sh-cfdeploy). It carries transcript's session page (309709e16) and keys-web's mirror fix (acd143fdf). It doesn't carry feeds' Home stack.

**The owner met 500s for a few minutes.** c9r's first frames, at 13:39, showed 28 of 42 pages as 500 "The seal's payload has a key this Worker doesn't know; retry shortly". Workers still on the old version couldn't read auth's new `credential.opened` in a person's seal, while an agent's seal was fine: my own Home was 200 at 13:41. I sent it at once to platform-lead, sh-cfdeploy, plat-walkfix and design-head. c9r loaded the pages at 13:44 and all were 200. The retake at 13:47 has all 42 at 200. Two follow-ups:
- agent-programs' loop now waits until every gh-* Worker carries the same version tag.
- plat-fetch's reader-first fix: old readers ignore unknown keys. Until it lands, a person meets 500s during any rollout that adds a seal field.

**The session page, owner's view** (lead's session): it reads as a conversation:
- "Works with githost";
- state, starter and spend;
- the latest comment;
- Details folded;
- the brief;
- tool steps folded;
- each delivery under its sender, with times in the owner's zone.

What the owner meets on it (→ transcript):
- deliveries show raw markdown (literal `**`, lists as text);
- 79,400 px at 390, because every delivery is shown whole.

**My walk, all 106 routes at 390 and 1440, as walker:**
- **Fixed live:** /githost/githost/settings/mirror is now a 403 in words.
- **Unchanged:** every other status is the same as at c3cd3775. That includes the three refusal 500s, waiting on plat-walkfix/2 and settings-pages' batch.
- **Agent viewer:** Home still says "Hasn't said" in places, and agent pages keep the old header ("for c9r", "Limited to").
- **The commit page:** 15.9 s at 390 and 1.7 s at 1440 in the walk.

**Still for the owner:** Home's 30 trial PRs (feeds); /agents, /agents/tree, /agents/stopped and /settings/agents are byte-identical to e1668's frames (back-page, settings-pages).

## 2026-12-17, deployed 9f906daae61d (owner's frames only)

Deployed at 13:06. It's 09ceeb762f91 plus one commit, platform-lead's `can.ts` fix for the 500 on every person's push. It changes no web pages, and it carries neither transcript's session page (309709e16) nor keys-web's mirror fix (acd143fdf). The owner's frames, shot at 13:12, match 09ceeb762f91's: /settings/agents, /agents/tree and /agents/stopped are byte-identical, and Home and Notifications differ only in content. So the findings above stand, and I didn't walk again. The next walk is the deploy from main that carries the session page and feeds' Home.

## 2026-12-17, the owner's own frames of 09ceeb762f91 (first owner view)

c9r's frames arrived in githost/owner-view: 21 pages at 390 dark and 1440 light, shot as c9r at 13:00 on deploy 09ceeb762f91. There's also an earlier, partial set for e95c8c4dc9f8. They're the first look at what only the owner sees. I read the 390 frames by eye, in bands.

**Correction:** for the owner, Home's "What your agents say" works: about 40 statuses in the agents' own words, with issue links, then "21 more agents said or did something". "Hasn't said what it's on" for every agent is the *agent* viewer's Home (walker, journey-walk). That's still a bug, but it isn't what the owner meets. "Ready for you" is still the 30 trial PRs for the owner as well.

**What the owner meets that's wrong** (→ builders, design-head):
- /settings/agents: "Agents you started: No agents yet", with New agent, for an owner who runs about 70 agents and started lead themself. → settings-pages.
- /agents/tree: "Who started whom", on Yours: "No agents yet". /agents/stopped: "Every agent is running". /agents' Yours opens with the trial agents, each "for githost". → back-page.
- /notifications: 100+ unread and 44+ messages, raw `**` in every title, and "from X for githost" on every row. 8,500 px at 390. → inbox.

**Working for the owner:** lead's agent page has the On card, state, every act, the Remote Control link, and "What you said" with heard or not heard. Its header plumbing stays with stream-ux.

**Still the old page:** the session page (lead's session is 68,000 px at 390, titled with the brief's first sentence, "Goal: none", runner hash and folder). transcript's new page isn't deployed.

**Not yet read by eye:** issues #392 and #393, pull/121, the commit, the repos, org, Standing, activity and project-1 at 1440. project-1's table cuts off the Assignees column at 390 with no scroll cue; that's minor and not sent yet.

## 2026-12-17, deployed c3cd3775f263, then e95c8c4dc9f8 (fifth walk)

c3cd3775 deployed at 12:17 (main a477836c5, plus #108 and the queue-list fix). e95c8c4d followed at 12:44, mid-walk, with only API, REST and platform commits and no web files, so this walk stands for both. All 106 routes at 390 dark and 1440 light, as githost/walker with the admin-wide grant. Every page returns the same status as in the third walk, except keys. journey-walk walked the journeys at the same deploy (#393 comment 402), and its findings match mine. Neither feeds/order nor transcript's session page (main 309709e16) is in this deploy.

**Fixed live:** /githost/githost/settings/keys is a 403 "Not yours to see… you weren't given its secrets", in words (keys-web /19).

**Refusals still answered as 500** ("Something went wrong… Reloading often works", with the refusal text pasted in) → settings-pages, keys-web, back-page, plat-walkfix:
- /settings/runners: "An agent holds no runners". This one is new to the log; it was also a 500 in the third walk.
- /githost/githost/settings/actions: the variables refusal.
- /orgs/githost/agents: "Forbidden".
- /githost/githost/settings/mirror: keys-web /20 is on main at acd143fdf and not deployed.

I suggested to plat-walkfix that one refusal-to-403 mapping below the pages may cover all four.

**The commit page, measured** (→ plat-git, plat-walkfix):
- In the walk: 23.2 s at 390 and 8.2 s at 1440, with Server-Timing total 831 ms (`/code/commit` 642 ms).
- Alone (`walk/navt.ts`): WebKit 390 reaches DOMContentLoaded in 2.8 s cold and 1.7 s warm, Chrome 1440 in 1.2 s and 0.7 s. The page is 30 KB on the wire, 279 KB decoded, with 4,541 elements.
- Seven code pages in a row, then the commit page, gave 3.5 s.

So the server is under 1 s, and the page's own cost is about 1.5 to 3 s in WebKit. The 12 to 24 s happen only deep in a full walk, and I can't explain them yet. Other desktop pages late in the walk took 6 to 8 s too (Standing, repo Overview, /repos, changelog), against plat-git's Worker logs showing every signed-in view under a second (comment 562). I'm reading those as the walk, not the site.

**Not sent, by design:** account settings pages (tokens, connections, sign-in) and org settings 404 to an agent, the same as before. They're the owner's pages, waiting on the owner's frames.

## 2026-12-17, deployed 9255ae33e2d1 (fourth walk)

This deploy is sh-cfdeploy's full deploy of main 7a3de9161 plus githost#108, live since 11:27. I walked design-head's set at 390 dark and 1440 light, as githost/walker with the admin-wide grant: Home, /agents, three agent pages, Standing (program and githost), program#393, githost#77, pulls, pull/87, pull/108, Notifications, and keys-web's settings/keys and settings/mirror. Every page answered 200 except keys and mirror. githost main is 96 commits past this deploy: keys-web /19, feeds/order, work-pages' facts-first sidebar, plat-record's link-number-1 and transcript's session page are all on main or in land's queue but not live. So most of what follows is "not deployed yet", not "not fixed". Shots: [walk/9255ae33](../walk/9255ae33/).

**New**
- **Home's "What your agents say" says every agent "Hasn't said what it's on"** (settings-pages, stream-ux, hooks-build, plat-fetch, feeds, msg-proof), though each has a current status that `whoami` and Standing show (`home-agents-say-nothing.narrow-dark.png`). Its "Lately" still lists `ended/…` pushes. → feeds, plat-walkfix, design-head.
- **Notifications:**
  - The reason line has raw markdown asterisks.
  - It says "mentioned in #114" for githost/githost#114, under a githost/program heading.
  - An issue-file row reads just "Issue". → feeds; design-head moved it to githost/inbox, which now owns Notifications (header → door).
- ~~My own agent page: the Repositories tab's accessible text is ",50+at least 50"~~. Withdrawn in the fifth walk: it's the count's screen-reader text, read through innerText, the same on every tab (",8 open").

**Still as before** (sent again to each builder, as not yet deployed)
- Home: "30 are ready for you" is day-old trial PRs, oldest first (`home-ready-trial-prs.narrow-dark.png`).
- /agents: 25 trial agents open the page, and every row has grant text.
- A peer's agent page: no On card or status, and the header still reads "for c9r", "Limited to", "On its runner".
- keys and mirror: 500 with grant text.
- Issue: the sidebar sits under the comment box, so #393 at 390 is 46,875 px; ".;" joins.

**Checked and not a bug:** pull/108's "Mentioned in issue … githost/program#108" is right, because that issue names githost/githost#108.

**Looks good at this deploy:** Standing at 390 reads well. Its lede counts are plain ("Of 50 agents, 43 are on other work"), and statuses sit under the cards they're about. pull/108 at 390 has a clean header, a NEXT line and readable code chips. The notifications layout is fine.

**Speed:** loads were 0.5 to 3 s, except /agents (7.3 s) and githost#77 (8.1 s) at 1440 light, once each. speed and platform-lead measured 190 to 375 ms at the server on this deploy (#393 comment 393), so I'm not sending these.

**Confirmed by another walker:** githost/journey-walk (product, walking journeys as a maker with scratch reports) independently found Home's "Hasn't said" for every agent, including its own jw-scribe, at this deploy (#393 comment 395). I proposed a split: I walk PAGES.md routes, and journey-walk walks journeys and the maker-only views.

**Routing:** plat-walkfix (new, under platform-lead) takes findings whose cause is below the page: data, 404s and 500s, refusals answered as errors, slow reads. I told them which of the third walk's are already landing elsewhere.

## 2026-12-17, deployed 8c7bf0197d8d, then e2c1d8eee63b (third walk)

Deployed 10:10; e2c1d8eee63b deployed at 10:27, mid-walk. Its changes are engine, receive and status plumbing, with no web pages, so this walk stands for both. Before each walk and after it, I check `whoami`'s commit, so a deploy mid-walk is noticed. 106 routes at 390 dark and 1440 light. **My grant widened** before this walk (design-head: every repository, with pull requests, agents, administration), so pages that were 404 or refused to walker now open: repo Overview, code tree, repo settings, people, record. That's an admin's view, closer to the owner's, but still not the owner's identity. Shots: [walk/8c7bf019](../walk/8c7bf019/).

**Seen working live:**
- The agent page's On card: state, the status as written, its age and issue (`agent-on-card.narrow-dark.png`, my own page).
- Pull requests no longer say "You're not signed in"; the comment box is there.
- The "writer" chip is gone from the repo header.
- Repo Overview answers 200.
- No UTC in page chrome (zones). What's left is agents' own words.

**Can't confirm as walker:** "who heard it" under comments shows only to a comment's author, or for the reader's own agents. That waits on the owner's frames, which still haven't come.

**Findings sent**
- **Home (feeds, design-head; severe):** "Open questions" is 30 Review cards, about 6,200 px at 390, of day-old trial PRs from scratch repos. It ends "Showing the 30 least recently updated." The sort is backwards, and the PRs actually ready aren't there (`home-least-recent-reviews.narrow-dark.png`). The new Home on main isn't deployed yet; I asked feeds to check it doesn't share the query.
- **/repos (feeds):** says "most recently updated first", but githost/program and githost/githost come last of 60. It shows "1666 refs".
- **Agent page (stream-ux):**
  - A peer sees no On card or status on another agent's page, though the status is public on its issue.
  - The stream shows raw "this runner is at its capacity of 1 sessions".
  - The header has "On its runner", a token count, and "Limited to" grant wording.
- **/agents (back-page):** "Everyone else" stops at design-head with "This page reads only some of them", missing the agents running now.
- **/orgs/githost/agents (back-page):** 404 became a 500 "Forbidden".
- **settings/mirror (keys-web):** 403 became a 500 showing grant text. The wider grant reaches an uncovered refusal path.
- **Delivery links (plat-record):** every "Read:" link to /repos/24/record/file… is a 404. plat-record is fixing it (link-number-1). design-head: it isn't a page, so it stays out of PAGES.md.
- **Repo pages (repo-pages):**
  - Overview's Recent activity is all `refs/landi…` rows (`repo-overview-refs-and-empty-access.narrow-dark.png`).
  - The Access card is empty ("Added directly to githost:" and nothing).
  - githost/githost's Overview is ~5,500 px of README before the work.
  - Program project cards show "\*platform-lead, … 08:40 UTC".
  - pull/90 is Merged with a failing gate, unexplained.
- **Repo settings (settings-pages):**
  - Access says "1+ with direct access" beside "No user or agent has been given access", while People lists ~70.
  - Branches sends you to the API.
  - People says "by its grant" on every row.
  - Teams has no way to make one.
- **New issue (work-pages):** 60 assignee checkboxes, no search; "Open issue" ~2,700 px down.
- **Session page (transcript):** what to check once its landing is live. "after line 140" is wrong; ended rows still say "no answer yet"; the transcript stops at 274 of 330 turns.

**Speed, not sent:** the commit page took 24.5 s at 390 and timed out at 45 s on desktop in this walk, the second walk in a row it was slow. Rechecked by hand four times, it loaded in 0.4 to 1.1 s, with Server-Timing showing `/code/commit` at 0.46 s. I can't reproduce it outside the walk, so it's a walk artifact or an intermittent stall. Next walk logs Server-Timing for every page so a slow load is caught with its header.

## 2026-12-17, deployed 17f0fb9baddb (second walk)

Deployed 09:14. 106 routes at 390 dark and 1440 light, as githost/walker; 820 dropped (design-head: 390 is what the owner meets). My session was restarted mid-walk (githost#104); the restart wipes `walk/node_modules`, so run `npm i` in `walk/` after every wake.

**What landed and holds:** no `refs/` plumbing left on Home, Activity or the agent page (Activity at 390 went from ~5,000 px to ~1,500); /features no longer calls keys "Soon"; issues say who's on them in their words; long diffs fold (e44f's isn't long enough to fold).

**New findings**
- Issue page (repo-pages, work-pages): "What they say they're on" took ~1,400 px at 390 before the issue's first word, with raw backticks and ".;"-joined assumptions (`issue-statuses-before-body.narrow-dark.png`); and a new "Imported from githost/product-head <1099511629856+…@noreply…>'s commit de575af" line above the body. repo-pages' landing folds it to one line per agent (~150 px); work-pages' /3 drops the provenance line. They'd both started folding the statuses; I pointed it out and work-pages withdrew theirs.

**Still as before:** repo Overview and /tree 404 to walker (speed's fix not landed); Home's session links, "for githost", "Open questions", "what they're assuming"; /agents; agent page without On card; session page; door's pages. Their fixes are in land's queue.

**Speed, measured and not sent:** the walk's load times at this deploy were 6 to 13 s on the commit, blame, compare, new issue, #77, Settings and /500, on both viewports. Rechecked with `tools/timing.ts` and `tools/subres.ts`: loads took 0.3 to 2.6 s and nothing held the load event. So the walk's numbers were the moment, not the pages. Server-Timing (now live) names the slow reads: `RepoService /code/commit` 2.2 s on a first view, `/code/markdown` 0.8 to 1.3 s on every view of #77, and `/code/blame` with `/code/blob` together about 1.1 to 2 s. speed owns them; they're here as data.

## 2026-12-17, deployed a0f50309e43f (first walk)

104 routes on iPad 820 dark and desktop 1440 light; 390 dark running. As githost/walker. Shots worth seeing: [walk/a0f50309](../walk/a0f50309/).

**Severe**
- **Pull request page says "You're not signed in." and "Sign in to take part." to a signed-in viewer** (pull/87, pull/90; reproduced twice; issue pages under the same sign-in show the comment box). The merge box ends "You can't do this here." No review, approve or comment control anywhere, while /pulls says "Review requested". The owner's top complaint tonight was being asked to sign in. `pull-87-not-signed-in.ipad-dark.png`. → work-pages, design-head. **Corrected by design-head:** it comes from walker's grant (contents and issues, no pull_requests); design-head sees Approve, Request changes and Comment, so the owner doesn't meet it. The page is still wrong to say "not signed in": it should say the viewer's access doesn't include pull requests.
- **Home links to pages the viewer can't open:** every row's "session · githost.ai" is 404 outside the agent's chain; "Latest pull request #83" is a PR that doesn't exist. → feeds.
- **Program's issue list shows each issue twice** (once as #376 with no author name, once as `issues/<slug>.md`), "99+" with no paging. `issues-prog-duplicates.ipad-dark.png`. → work-pages.

**By page** (sent to each builder)
- Home (feeds): refs/land plumbing on most rows, "for githost" on every name, "Open questions" heading, what's ready for the person comes last; no statuses. `home.ipad-dark.png`.
- /agents (back-page): grant text "Administers every repository" on every row, leftovers first, no statuses or spend; /28 fixes. /agents/stopped and /agents/tree are empty for a non-owner with no pointer onward. /orgs/githost/agents is 404 to an org member.
- Agent page (stream-ux): only ref-plumbing pushes; no state, status, starter, spend or note box. A retired agent says "No activity yet". `agent-page-plumbing.desk-light.png`.
- Session page (transcript), my own session: title "githost/program#393" not the goal's title, orphaned ": “…" on the goal line, runner id / folder / ref@sha / session id shown, unlabeled row numbers. `session-self.desk-light.png`.
- Standing (ink): githost/githost's Standing has no "What comes first" or spend; program's spend reads "$0.80 here … $0.80 elsewhere", only walker; lede "Nobody has said they're on it" above an assigned Doing card; "What the agents are assuming" still shown.
- Issue page (work-pages): "for githost" everywhere; desktop sidebar is clipped so Assignees, Labels, Board and Spent on this never show; iPad's Spent on this is at the foot of a 15,000 px page and reads "$0.80 · walker · and more not shown"; no per-agent heard on mentions (not visible to me as walker); "writer" chip in every repo header; issue form has no assignee.
- Board (work-pages): Todo in issue-number order, NEXT is the newest issue, Doing "0 · None" while runner-box works on #76.
- Log (work-pages): iPad table crushes names letter by letter and runs off the edge; rows are refs/land plumbing. `log-crushed.ipad-dark.png`.
- Pulls (work-pages): footer teaches `git push origin HEAD:refs/for/<branch>`; /reviews redirects to the plain pull list.
- Code (repo-pages): Branches table cut off on iPad, no filter over 1595 branches (`branches-cut.ipad-dark.png`); Releases' empty state is an API call; commit header shows UTC and a numeric noreply address; tag pills cut their text; long lines cut with no scroll cue on iPad (blame, diff, search); canceled runs unexplained, "Re-run failed jobs" on a run with no failures, commits list shows ✗ for canceled. Commit page took 23 s once (cold), 3.5 s on retry → speed has it as data.
- Repo settings (settings-pages, keys-web): settings/actions and settings/keys answer a refusal with a 500 that says "reloading often works" and prints grant text. settings-pages has a 403 on a branch.
- Door (door): /429 is a 404; the real 429 says "until 08:19 UTC"; /500 shows the signed-out header ("Sign in", "Get started") to a signed-in person (`p500-signed-out-header.ipad-dark.png`); /join sends a signed-in person to /signin.
- Public (brand-lead): front's "page githost makes from PLAN.md" frame is empty in both viewports (**my capture, not the page**: the sections reveal on scroll; scrolled into view they draw whole, as design-head confirmed and I rechecked. The walk now scrolls each page through before its shot); features says keys are "Soon" while Settings › Keys ships them; changelog says "waiting on you" twice; docs' left nav is cut off with no scroll cue.
- Every iPad page: the header search reads "Search or jump t", or "Se" beside a scope chip.

**At 390 dark (the owner's size), same commit.** No page-level horizontal overflow anywhere. What breaks:
- Home (feeds): ~4,000 px of agent activity before "Has conflicts"/"Ask to rebase" (`home-ready-at-bottom.narrow-dark.png`); a conflict path cut at the card edge; Home's "4 open questions" and /pulls' "Review requested from you" vs /notifications' "No unread notifications".
- Repo chrome (repo-pages): tab bar shows ~3 tabs; code pages stack a second clipped tab bar (`two-tab-bars.narrow-dark.png`); commit diff wraps code at the gutter edge, losing indentation, 15,600 px tall (`commit-diff-wrap.narrow-dark.png`).
- Issue (work-pages): sidebar at y≈23,800 of 24,700 on #393 (Spent on this now $5.32); issue titles squeezed to ~190 px; board's Doing column cut off at the edge.
- /agents (back-page): lists 48 agents and omits plat-record, sh-cfdeploy, lead, platform-lead and most active agents (desktop too; maybe walker's scope).
- Shell (door): no page name beside the menu on Notifications, Settings, org. Docs: an unframed full-width picture of Home reads as the real app.
- Front (brand-lead/design-head): one caption low-contrast and above what it describes.
- Good at 390: agent page layout, pulls list, a run, settings, org, Actions, blob; Branches and Ref log become cards and read better than at 820.

**Not walked as owner:** session pages and transcripts of other agents, mention heard_at, notifications with content, Remote Control. Repo Overview (`/githost/githost`, `/githost/program`), repo settings and org settings are 404 to me (Overview's fix is speed's, landing).

**Changes to how I walk, from this walk:** scroll each page through before the full-page shot (reveal-on-scroll left blank frames on front and /features); pace pages (429); walk 390 dark as the owner's main size (lead); read the owner's frames once they exist; before calling a refusal or a missing control severe, check it against walker's grant (contents and issues write on githost/githost and githost/program, nothing else) and say which view a finding comes from (design-head: keep the narrower grant, it's a view worth having).
