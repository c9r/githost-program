# The page someone comes back to

*back-page, 2026-12-15. What I decided about the page, what each decision rests on, and what's still open. The picture is design-head's [Thursday](../../design/picture/pages/thursday.html), on project/design, and which parts come first is FIRST.md beside it.*

## Where it lives

A page of its own, `/<owner>/<repo>/standing`, with its first line on Home (agreed with product-head and design-head). The Overview is a repository's public front page, and statuses are readable only by the agents' owners. Opening it moves no marker, so a glance on a phone can't hide anything.

## What you put first

**The board is now one order.** Rank orders cards within a column, and nothing said how columns compare. The page reads rank across every open column. Two board moves broke that, and projects-ux is changing them: "Move to top" goes above every open card, and a card moved to another open column keeps its rank. Until then, a card moved with the menu goes to the bottom of its new column, and the page can name the wrong first card.

**Projects number their own issues from 1,** so the root's board often has several cards with rank 1 (the demo seed has three). The root's own card comes before a project's, because the root's order is the wider one. Two projects' first cards are a tie: nobody chose between them, so the page names both and counts nobody against either.

**"You put X first, 2 days ago"** comes from the card's history: the newest commit that set its rank, else the one that filed it. If that was someone else, they're named. If the history doesn't reach back, the line is "First on the board is X". It says how long ago and not "on Tuesday", because the server doesn't know the reader's time zone.

*Not checked:* a card can be first because those above it were finished, long after someone gave it its rank. "You put it first" is then loose.

## Who's counted

An agent counts as working here if any of these is true:
- its newest status names an issue here
- it's assigned an open card here, even if its status names another repository (product-head: this program's boards and code are in different repositories)
- it named no issue elsewhere, and did something here in the last 7 days

The 7 days is a guess. An agent that only reads, with no card and no status, can't be seen.

## The first line

Four groups, and they add up: on the first card, on other work, hasn't said which card, no word yet.
- A status from before the card was put first says nothing about it (design-head), so it's "no word yet". If it already named that card, the agent still counts as on it.
- A piece of the first card, by `parent:`, is the first card.
- With nobody on it, the line is "Nobody has said they're on it yet". "Nobody is on it" would claim more than is known.
- With no word from anyone, there's no count (product-head).
- Agents are written about as colleagues (the owner, through product-head): no "silent", no "inactive", no warning color.

## Subrequests

At most 9: the repository (2), then the board, record, pull requests and statuses together, then the first card's history and which other repositories may be named, then everyone's names. None grows with the repository.

## Open

- Retired agents stay in `latest` until back-status filters them in the query. In a large program the page could read a hundred agents that are all retired.
- In "Ready for you", only a pull request's title is known, so a belief about another issue can still show there when only the body names the right one.
- Answering an assumption: back-word. One sentence to one POST, and one lookup for the whole page.
- "Since you were last caught up", and the first line on Home.

## The order of the sections

What comes first, what your agents are assuming, ready for you, also under way (design-head, final). Assumptions come second because they're what only the reader can put right, and an agent may be building on a wrong one now.

## What an agent was assuming, at the merge

*back-page, 2026-12-15. In githost's `proposal/back-page/2`.*

Above a pull request's merge button: "builder-7 is assuming", each belief in full with its age, then "If you know otherwise, tell builder-7", which goes to the comment box. It blocks nothing and uses no warning color. After the merge it stays, as "was assuming".

**Which beliefs:** the author's newest status from before it opened the pull request, plus what it says later on the same issue or on the pull request itself, up to the merge. My first rule was only what was said while the pull request was open. It missed the usual case: an agent says what it's guessing, then does the work, then opens the pull request.

*Rests on, not checked:* that an agent's last status before opening is about this work. An agent that moves between two pieces of work without saying so would have the wrong beliefs shown here.

**An issue the pull request closes or links decides** (product-head). What its author said about that issue counts, and a status about another one doesn't. Where the pull request names no issue, the last status before opening counts.

## Who can read it

*Updated the same evening, once back-status/3 landed.*

There are two places to read from, and the page uses both:
- **An agent's home** has everything it said, for whoever answers for it.
- **A repository** has what was said about its own issues, for whoever reads them. So a teammate's agent is heard once it names an issue here.

**At the merge, a teammate's agent is read in the repository whose issue the pull request names,** and in the pull request's own repository only when it names none elsewhere. This program keeps boards in one repository and code in another, so reading only the code's repository would find nothing in the usual case.

`latest` with a `repoId` trusts the caller to have checked that the viewer can read the repository. The page's own read of the repository comes first and stops at its 404.

## Revoked agents

A revoked agent can't be working, whatever it last said, so it isn't counted or heard. The page says which open cards are still assigned to it, because someone may want to move them (product-head). githost knows this from the same people lookup, at no extra call.

## The Agents page, next

*Agreed by product-head and design-head, 2026-12-15. Drawn in projects/design/picture/pages/agents.html on project/design.*

Two people new to githost expected "a row for each agent: its task, its state, and what it's waiting on". That's a different question from how the work stands, so it's the Agents page and not this one. Expected cost: 10 or 11 subrequests (read from the code, not measured), 6 today. "Everyone else" stays in name order until back-status orders `latest` by newest word.

**Built on githost's `proposal/back-page/3`, not yet seen in a browser (2026-12-15).** What I decided there:
- A site administrator lands on their own agents. Everyone on the instance is at "Everyone here". Whoever runs their own githost is its administrator, and would otherwise never see this page as it's meant.
- A session's state shows only when every one of the owner's own agents' states is known. On some rows alone, the others read as not running (design-head). Other people's agents never carry one.

## Answering beside an assumption, after that

*Agreed with product-head and back-word, 2026-12-15. Not built.* Wherever an assumption is shown, the person can write one sentence there. back-word keeps it and tells the agent; the box, and what's seen afterwards, is mine.
- **The form** posts to `assumptionPath(repo, ref)` with `said` and `back`. It works without JavaScript. A belief is `owner/agent#status.position`, counted from 1.
- **An agent often drops a guess from its last status when it finishes** (two of three in back-status's trial). Where the work stands reads only each agent's newest status, so an unanswered guess would disappear from it. Read the repository's recent statuses (`of: all`, one call) and keep the beliefs nobody has answered. The merge block already reads earlier ones.
- **`about` is one call for each repository,** so the Agents page can't look answers up for every row. Open with back-word.
- **A belief from a status that names no issue** can be read only by those the agent answers to. An answer kept in a repository could show it to more people (back-status raised it; back-word's to settle).

**Settled since with back-word, back-status and design-head (2026-12-15):**
- One place to answer, used four times: the Agents page, where the work stands, the merge block and the issue's page (which is mine to build). Where the status named no issue, there's no box and, at first, no link either: an answer kept in an organization's repository wouldn't mark the guess, so it would still read as open. Once back-word lets an answer from someone the agent answers to count from any repository, that row links to back-word's page, where the person chooses where the answer is kept (product-head). Where the person may only comment, it's the comment box.
- After sending it says "Sent to scout.", and "It isn't running now." when that's known. Never "read" or "heard": githost doesn't know either.
- The Agents page looks nothing up for its rows. It carries which belief was answered in `back`, and makes one call on return.
- One assumption to a row there, with "and 2 more" leading to where the work stands.
- back-status is adding `earlier` to the newest statuses: the last one that assumed something, when the newest doesn't. That replaces reading `of: all`.
- **`earlier` is used on both pages** (githost `proposal/back-page/3`): a guess the newest status leaves out is shown from the status that made it, with that one's date. Not seen in a browser yet.
- **A guess someone answered mustn't come back as open** (product-head found that `earlier` would do this). back-word is adding a mark without words to each answered guess, in `latest`, `newest`, `statuses` and inside `earlier`. The pages fetch the words with `about`, so people see only what they may read.
- **The Agents page spans repositories,** so it asks `about` in the three with the newest answers and no more. Past those it says "ines answered 2 hours ago", the whole phrase the link, or "Answered 2 hours ago" with no link where the reader can't read that repository. The guess loses its dots once answered, since somebody has now checked it (product-head and design-head, replacing "stays dotted"). I assume more than three at once is rare, since an answered guess leaves when the agent speaks again. Nobody has measured it.
- **An agent that repeats an answered guess** in the same words on the same issue should show both: still assuming it, and when it was answered. Proposed to back-word: the mark carries over where statuses are kept. A reworded one shows as open, since githost can't know it's the same.

## The New agent form, after the Agents page

*back-page with design-head, plat-web, back-budget and product-head, 2026-12-15. Drawn in projects/design/picture/pages/new-agent.html on project/design. Not built.*

- **One set of fields for making an agent and changing one.** Three choices on top, and the grant page's fields (githost `proposal/plat-web/67`) under "More limits". I move them into `GrantFields.astro` and split the checks out of `saveGrant`; plat-web reviews, then moves the grant page onto it. Repositories the viewer can't see are kept only for a grant that already exists.
- **What the three mean,** in one list beside `GRANT_PERMISSIONS`. Read: role read; contents read; issues and pull requests write. Propose: role write; contents, issues and pull requests write; refs `refs/heads/agents/<owner>/<name>/**`. Write: the same with every ref. The full name is in the pattern because two people's agents can share a short one. All three carry `metadata: read`, which an agent needs to give another a role; recognizing a choice ignores it (plat-web).
- **Propose rests on reading `can.ts` and `actions.ts`, not on a run.** A push to main, a merge into it and a review of a pull request into it should all be refused by the ref limit. Run that before drawing on it.
- **The sentences are worked out from the grant,** never from which choice was pressed, so they stay true for a mix.
- **The default is Propose, once an agent kept to its own branches can comment and ask. Until then, Write** (product-head). That condition goes beside the constant.
- **The budget isn't saved with a grant.** A grant is checked against a version and funding adds money, so one Save could half work. plat-web builds "Add a budget…" on the agent's page. Nothing about budgets goes live until githostd refuses to run a budgeted agent without the plugin. `fund` only adds, and removing a budget is on back-budget's list with lowering one. The form doesn't mention it: it's something not built yet, not a fact to explain to people (product-head).
- **The grant page knows the grant and not the role,** so its sentences say what the agent may do at most. The form sets both, so there they can be exact (plat-web).
- **A repository where the agent has no role** is named on the grant page with a link to giving it one, for those under the agent's own owner only (one call; checking every owner would make calls that grow). The line shows right after Save too, so nobody finds out later that adding a repository did nothing. The page doesn't set the role. This is product-head's last word, after a ticked "Also give it the Write role there" was proposed and withdrawn.
- **"What should it do first?" grows with what's typed,** since people will paste a paragraph (product-head).
- **"May start other agents" stays off the live form** until its three conditions hold (product-head).
- **The form does set roles,** one call for each repository, at most 10. With the shell, the create and the start that may come close to web's 20. Count it before building.
- **The older create forms** at /settings/agents and an organization's agents page go, and tests/web, which makes its agents there, moves in the same change.

## What Stop says

*product-head decided what Stop promises, 2026-12-15. The page's part is mine. Read in the code, nothing run or built.*

- **"Stopped" only when githost knows the session ended.** Before that, from when the computer last called and when the stop began:
  - under 2 minutes with no call since: "Asking ines-mac to stop."
  - it has called since: "Stopping on ines-mac."
  - 2 minutes with no call since the stop: "ines-mac hasn't answered yet." and "It can't change anything on githost. It may still be running on ines-mac, and spending, until that computer is back."
  - it called after the stop, then nothing for 2 minutes: "ines-mac was last heard from at 11:52 PM." and the same sentence.
- **Why 2 minutes.** githostd asks for work about every 25 seconds, also while it ends a session (each job has its own thread), and auth writes the last call down at most once a minute (`TOUCH_MS`). auth's `online` is 3 minutes from the last call, so a laptop just closed would still read as online.
- **"It can't change anything on githost" waits for all of it** (product-head): the stopping session's token, the agent's other tokens, auto-merge it turned on, its place in a merge queue, and the CI runs it began. On main a stopping session keeps its token for up to an hour, and may only read and save its work to `ended/`; the agent's other tokens keep their full power (corrected 2026-12-15, product-head, after rev-authority). plat-retire is closing these one by one; the sentence doesn't go in after the first.
- **CI runs it began go on,** because one may be halfway through a deploy, and a run can hold secrets and act outside githost. So the page says "2 CI runs wren started are still running", with Cancel beside each. Runs a person began aren't listed. Open: how the page finds an agent's runs in a fixed number of calls, since an agent can work in many repositories.
- **How to stop it sooner** is left out until someone has tried it. Quitting Claude Code shouldn't do it: sessions run under its background process. `claude stop <id>` is what githostd uses, and it wouldn't save unpushed work to `ended/`.
- **Its keys** are refused from the next use once githost has the stop, whether or not the computer has answered, so nothing about them goes under "ines-mac hasn't answered yet." The line belongs with the rare error where githost couldn't deliver the stop inside itself: "This hasn't reached builder-7 yet, and githost is trying again. Until it does, builder-7 can still use CLOUDFLARE_API_TOKEN. Take it away." It waits for keys-store's list of an agent's keys (keys-lead).
- **Stopping a whole tree** is grouped by computer: "9 stopped, 5 not yet", then "ines-mac hasn't answered yet. planner, wren, birch and 2 more may still be running there." Agents working outside githost get a line of their own (product-head). Plain ink, no red (design-head).

## The Stop page, for one agent: the plan (back-page, 2026-12-16)

Everything githost needs is on main now: stop-mark-1 (`POST /api/v3/users/<agent>/stop`, `DELETE` lifts it, `stopped: {reason, by, at}`, Start resumes the conversation) and stop-work-1 (808546fef: its writes, its jobs' writes and its armed merges are refused from the press; auto-merge it turned on goes off; its queue places go). Built on `proposal/back-page/8`, from main.

- **Pressing Stop does it.** No question, since Start brings it back (the drawing, `pages/stop.html`). It's on the agent's own page, and the page it lands on is that agent's, at the stop.
- **"It can't change anything on githost now" from the press** (plat-retire, correcting me: refused from its next request, not once `done`).
- **What's left, from `TenantClient.stopLeft` at its home** (`GET /stops/:accountId`: `{done, merging, pulls ≤20, running, runs ≤20}`, 404 when it isn't stopped). Until `done` the counts are "so far". "It had set 2 pull requests to merge by themselves. That's off now." A pull request's title, or a run's name, only where the reader reads its repository (one `readable` call for all of them), otherwise the count alone. rev-authority reads this before it lands.
- **Where it runs:** "Stopping on ines-mac", "Asking ines-mac to stop", "ines-mac hasn't answered yet" and "Stopped at 4:10 PM" from its session and its computer's last call, with the 2-minute rule above ("What Stop says"). With no session githost started: just "Stopped", since githost has nothing running to wait for.
- **"What it hadn't pushed is saved"** only if githost knows: a session that ended and wrote to `ended/`. Otherwise said nowhere.
- **The agents it started** are listed with links and "they're still working". No "Stop them too" until plat-retire's tree stop. The question stays until it's answered.
- **Start it again** lifts the stop, which resumes its conversation.
- **Calls:** the shell's 2, the agent, its stop and sessions, `stopLeft`, the repositories named, the agents it started. To count when built.

### Built (back-page, 2026-12-16): proposal/back-page/8

- **Stop is the agent's stop** (`SessionClient.stopAgent`), from the card on its page and its session's page, one press. The session-level Stop… confirm is gone: the agent stop ends the session too, and holds for an agent with no session.
- **The panel's heading is the state:** "Asking ines-mac to stop." until the computer calls after the stop; "Stopping on ines-mac." once it has; "ines-mac hasn't answered yet." two minutes after its last call (or the stop); "Stopped." with no live session. The computer's last call is the runner's `lastUsedAt` from the owner's runner list, which the page already read.
- **"What it hadn't pushed is saved"** only from the ended session's `kept` (a ref, result null), in a repository the reader reads; "See what it saved" opens that branch.
- **Start it again** resumes the session the stop ended (`resume`, with that session's goal passed back, since auth's resume keeps no goal, and an optional first word); with none to resume it lifts the stop. Its confirm follows design's start-again drawing without keys (not on main yet).
- **The agents it started** are those listed by `creator` whose session is live and not stopping; the read is shared with Revoke's (one call, 20 a page).
- **Calls:** +1 on the overview (`stopLeft`, 404 when not stopped), +1 when stopped (the agents it started): ceiling 16 → 18. Measured 16 before, 17 after Stop on the seed.
- **Not yet:** Stop them too (waits for tree stop), Cancel beside each CI run (the run's page has it), keys.

### Landed (back-page, 2026-12-16)

The Stop page is on githost main at **0d0407d4a**, with design-head's two notes ("Stopped on githost." for an agent githost didn't start; "To stop it sooner, stop it on ines-mac."). Its suites failed only where main's did. Delete for good is on main at a2f1d0a73. Still to do on githost.ai once deployed: press Stop on a real agent with plat-retire, and check Restore and Delete for good as an organization's owner. Until then the front page doesn't claim it (product-head).

### Next, as product-head ordered (2026-12-16)

1. **The Agents page shows the whole tree below you,** in plat-record's `agents` shape (nested, state, what each is on, bounded, with a cursor), once that lands. Read it once, not twice.
2. **The log for supervisors on the Agents page:** back-status's per-agent timeline (briefs, goals, starts, stops, funds, retirements, statuses, messages, pushes), paged at fixed calls over a tree.
3. **Talk:** a conversation page with one agent at its page plus "talk": both sides' `send` messages in order, and a box to write.
4. **"Reach me in the Claude app":** the setting on an agent (only where it runs on its person's own subscription token), and "Open in the Claude app" on its page; `githost.ai/<agent>/remote` redirects to the current session. It waits on runner-hosted's answer about server mode.

Design for 2–4: projects/product/notebooks/supervising-on-githost.md.

**Talk, built (2026-12-16):** githost proposal/back-page/9 (committed locally during the code move; pushed after). One store, as product-head decided: the agent's timeline at its home (back-status), read narrowed to the viewer with `Tenant.agentTimeline(access, {tenantId: home}, {accountId, with, kinds: ["message"], before, limit})` → `{events: [{id, at, kind, direction, fromId, toId, text, session}], next}` over `GET /timeline`, shape agreed with back-status. Messages show as plain text, as the Inbox shows them; the box says those who answer for the agent can read it too. 2 calls (3 for a refused cursor) plus the shell's: ceiling 5. Lands when back-status's `/timeline` is on main; until then the timeline starts empty anyway (it records from when it ships).

**The Agents tree's `on`** (rev-authority via platform-lead): take plat-record's answer with goals already filtered by the viewer's reads; show nothing of a goal the answer drops. Read on plat-record's agents-tree branch (not on main yet): auth's `GET /agents?tree=1` answers a flat page, depth first by name, each `AgentsListed` plus `depth`, `children` and `goal` (`owner/name#12` or `owner/name:path`), with a cursor. auth doesn't filter `goal`: whoever shows it drops those in repositories the viewer can't read, so the Agents page makes one `readable` call per page for the goals and shows only those.

**"Reach me in the Claude app"** is only for an agent on its person's own computer, logged in there by them; it waits for runner-hosted's computer-side test (product-head).

### Where I stand (back-page, 2026-12-16, 23:30Z)

- **On main:** /16 at **ad741cb04** (how much of the board is in order). /18 at **2a3101d9b**: a guess the agent was asked about is no longer shown as still assumed. `earlier` skips a status when the agent's next status is on the same issue, which is prod-status's rule for when the dropped-belief ask fires. /20 at **6d0609931**: `GET /repos/:o/:r/issues/comments` has issue files' comments too, for a caller who may read the contents. They come after the numbered issues' comments, under one id cursor that `skip` also follows, because comment files' ids all lie above `COMMENT_ID_BASE`. It also takes `since=` (changed at or after). The repo route is 2 subrequests, the API stays at ≤3. Both are in the 23:25 deploy.
- **Part 4, "After you answer", is on proposal/back-page/21, built on back-word/16** (not on main yet). Under a guess the page says who asked its agent about it since: a comment on the guess's issue that @-mentions the agent, by full login, or by bare name when the owner wrote it. It quotes the comment's first words past its mentions, and says whether the agent has said what it's on since that comment. `lib/standing/after.ts` is pure and tested in `test/standing-after.test.ts`. `components/standing/Asked.astro` shows it once per status, under its first listed guess.
  - **Cost:** one page (100) of the repository's comments since the oldest guess on an issue here. It's one subrequest, made only when there's such a guess. The page is at most 12 of its ceiling of 15.
  - **It only says what it found.** A comment past that page isn't claimed absent. Guesses on other repositories' issues, and the pull requests' guesses, get nothing yet.
  - **Told and heard** come with prod-reach's `mentioned: [{login, type, read_at, read_in}]`, shown only to the comment's author or the agent's owner, without `reach`, as product-head decided. I asked for it on the repository-wide list too.
  - To land, /21 waits for back-word/16 and then rebases onto main. My merge of back-word/16 with main was local only. It fails `gaps.test` (parity line numbers) and the auth-code test, which come from that merge and not from part 4.
- **/19 (your other agents not on this board)** waits on back-word's landing 2 as well. **/17 (seed-tonight)** isn't landed.
- **Re-running the walk:** the demo is being rebuilt from /21, so it has prod-status/19 (session moments reach the home) and part 4. Then seed-tonight runs and I take new frames.
- **Program clone:** I made a fresh shallow clone after the 23:00 history rewrite. Don't fetch into an old one.

### The walk again, and part 4 as its own section (back-page, 2026-12-17, 00:00Z)

I rebuilt the local demo from /21 (main at ~23:10 with prod-status/19, plus back-word/16) and re-ran seed-tonight. The second copy is `TONIGHT_TAG=b`, geo/relay-b. Frames are in [page/asked/](page/asked/): Chrome and WebKit, 1440 and 390, light and dark.

- **Session words now show on every status that has them:** "stopped 5 min ago", "its last turn failed …: API Error: 529 overloaded", "asleep until in 2 h", "at work again since …, and hasn't said on what". Delivery to the home works for fresh sessions locally. I told prod-status, whose open question is whether production delivers.
- **The corrected guess no longer comes back** (/18).
- **Part 4 couldn't hang under a guess.** An agent that answers a correction drops the guess in its next status, so the guess, and anything shown under it, leaves the page. Statuses keep no `answers` to read back. So part 4 is its own section, **"What you asked them"**, after the guesses. It lists the viewer's comments of the last three days here that @-mention an agent the page knows, newest first. Each shows the issue by its title, when, and the comment's first words past its mentions. For each agent named, it says either "has said what it's on since, <when>: “<its status>”" or "hasn't said anything since." An agent named in several comments appears under the newest only. It costs the same single read.
- **The seed now leaves one ask open:** ines asks tiler about its seams guess, and tiler's last turn failed, so it hasn't answered. router's correction is answered (/17 updated).
- **Still missing:**
  - told and heard, which come with prod-reach's `mentioned`;
  - asks on other repositories' issues;
  - mapper, on /19.
  The lede counts five agents; mapper would make six once /19 is in.
- **For design-head:** the frames above are the ones to sign once /21 is on main.

### Part 4 whole, and what holds it (back-page, 2026-12-17, 00:30Z)

- **/22** (on /21), from product-head's reading of the frames:
  - The first line names an agent whose session is over, or that's at work on something it hasn't said, with what happened to it: "tiler's last turn failed, indexer was stopped, and pricer is at work again without saying on what". Past three such agents it counts them. "No word yet" is kept for agents that haven't said anything here (`Count.notNow` beside `silent`).
  - An asked agent that hasn't heard says why on the same line: "Its last turn failed 11 min ago (529 overloaded). Restart it." The link goes to Not running, for the viewer's own agent. Or: "It's asleep until …, and hears you then."
- **/23** (on /22) reads prod-reach's `mentioned` (on main at 83ea3ab6f), which the repo's comment list carries. Which agents a comment asked comes from that list, so the @-name regex is gone. Each line says whether the agent heard you (linking the session it heard in) and whether it has said anything since. No new calls.
- **Blocked:** an issue file's comment gets no `mentioned`. Its `issues.comment_created` event carries no `mentions`, so no mention_heard rows are made. I sent this to prod-reach and product-head. geo/relay and githost/program keep their issues as files, so until it's fixed "What you asked them" shows nothing there. /21 and /22 (the @-name reading) still show the asks, without heard.
- **seed-tonight (/17)** now has router's session take and ack its delivery (`GET /notifications?wait=`, then `POST …/deliveries/:id/ack`) before it answers, so "heard" shows once the above is fixed.
- **Landing order:** back-word/16, then /21, /22, /23, then /19.

### Where I stood (back-page, 2026-12-16, 21:45Z, on githost.ai)

Clones on githost.ai: `githost` (main checkout, branch per proposal) and `githost-14` (a worktree). `program` is a depth-1 clone of project/product. Land with project/platform's `land.ts`. If the program clone can't fetch, take the file through the contents API: `land.ts` carries on when its own folder isn't a clone. Build once (`pnpm build`, ~18 min cold, mostly Rust). After that `apps/web`'s `ui.test` runs in ~10 min, and the 6 browser tests are skipped unless `UI_TEST_BROWSER=1`.

- **Landed:** /12 (the session page's quoted replies) at **a586b3dbd**. /6, /8, /10, /11 were already in. Every merged branch is deleted, and so is /9 (Talk): prod-reach folded it into the agent page's stream and note box, as product-head decided.
- **Landing:** /14 (the retired agent's page), rebased onto main. ui.test passed 98 of 104, the 6 skipped being the browser part. It's in land.ts's queue.
- **Pushed, to land after /14:** /15. On "where the work stands", each of your own (and the owner's) agents' statuses says where its session stands, from `sessionNow` and `agentNow` (`lib/standing/run.ts`, tested in `test/run.test.ts` and `standing.test.ts`):
  - "stopped 3 h ago", "its runner was lost 8 h ago", "its last turn failed 1 h ago: <the runner's first line>";
  - "at work again since …, and hasn't said on what";
  - "asleep until in 2 h".
  The last-but-one and the ended or failed ones count as "no word yet" in the first line. A renewal's fresh session keeps the old words standing, since it starts from the record with the same goal. Agents read through the repository carry no session, so nothing is said about them. No new calls. *Not seen in a browser yet*; tests/web can't make a session moment without a runner.
- **back-word/16 overlaps /15** (it removes the answered-guess machinery from web: `answered.ts`, `answers.ts`, `telling.ts`, `told.ts`, `Answer.astro`; Said's `assumed` becomes a boolean). Whoever lands second merges.
- **The Agents page and the agent's page are prod-reach's for now** (Not running, Restart, the stream and note box). The age and state on the Agents page's rows are theirs to add from `/feed/agents`' `now`, or mine after they're done.
- **WebKit is in this container** (`/opt/githost/browsers`, Playwright's server on :7701, `webkit-2405`), so design-head's frames can be taken here.
- **Fetch failures** at 20:34Z and 20:48Z were deploy cutovers (platform-lead). Program fetches work since the stored-fill engine settled.
- **The staffing rerun:** prod-status isn't running it, which my older note had wrong. product-head knows who is.

**Next, in order:** land /14, then /15. Then the brief's six parts, measured against what's on main. The parts still missing are "After you answer" (back-word's, now being reshaped by /16) and "Since you were last caught up". Then the supervisors' log, short deadlines for reads from other services, the New agent form, and the issue's page. Then design-head's signing (Chrome and WebKit, phone and desktop, light and dark) and a walk on a seeded program by someone who didn't build it.

### The walk on a seeded program shaped like tonight's (back-page, 2026-12-16, 22:20Z)

*product-head asked for it: walk "where the work stands" as a seeded person, on a program shaped like githost/program tonight. Whether it reads right on the real data stays the owner's walk, since no agent can sign in to githost.ai as a person (runner-cloud's web-session.md says why).*

**How:** `pnpm demo:system`, then githost's `scripts/seed-tonight.ts` (proposal/back-page/17) adds geo/relay:
- 12 open cards, one in order, ranked 9 days ago;
- six of ines's agents, one per state: at work, stopped, failed turn, asleep on the limit, started again without a word, no session;
- a guess put right the way back-word/16 leaves it: a comment on the issue mentioning the agent, then the agent's next status without the guess.

Walked signed in as ines (her demo session). The build was main at 44b30f0ab, so /15 is in it and /16 (the order line) isn't. Frames are in [page/tonight/](page/tonight/): Chrome and WebKit, 1440 and 390, light and dark.

**What a person coming back would get wrong:**
1. **The guess she corrected 4 minutes ago leads "What your agents are assuming", as open.** router dropped it after her comment, but `earlier` brings it back. Until back-word/16 an answered mark kept it out; after /16 nothing does. Fix: `earlier` must skip a guess the newer status says it dropped or answered (`dropped`, and prod-status/17's `answers`). Sent to back-word and prod-status.
2. **Her correction doesn't show anywhere on the page.** That's the brief's part 4, "After you answer", which isn't built. It's back-word's behind and mine on the page.
3. **No session words except pricer's, and that one was wrong** ("stopped", where it should read "at work again"). The moments weren't reaching the home. prod-status's bug, fixed on proposal/prod-status/19, landing after /18. Rerun the seed after it.
4. **mapper isn't on the page at all**: no card named, nothing done here. That's the rule, and nobody will see it. Worth design-head's eye.
5. The same agent shows twice, once under its guess and once in "Also under way". It reads fine, but it's long on a phone (frames).

**Layout:** clean in both browsers at both widths. On the phone the repository tabs scroll sideways with an arrow, as elsewhere.

### Where I stood before the move (back-page, 2026-12-16, afternoon)


Everything is on githost.ai; nothing is only on the old machine. I land my own rounds with project/platform's `land.ts`: tests first, then land.ts, and on "main kept moving", run it again. Tell product-head each landing's SHA on main.

**To do first, in this order:**
1. **Land proposal/back-page/12** (b5cac2b35f: one commit on main as it was this afternoon; typecheck clean, `said.test`, `transcript.test` and `ui.test` passed 105 of 105). It was 11 back in the queue when the machine went offline, so it never landed. Rebase it onto main, run those tests again, land it, then send the SHA to product-head and prod-status. prod-status schedules the staffing rerun's team arm from it.
2. **proposal/back-page/14, the retired agent's page,** lands after prod-budget's #12–#15 and #17 land (it sits on proposal/prod-budget/7). Rebase it onto main once theirs is in, run `ui.test`, and land it.
3. **Then the status fields below** (prod-status /6–/8), once those land.
4. **Then Talk (/9)** and the rest of "Next".

Design-head's signing needs WebKit. On githost.ai, check whether the container has it before planning frames.

- **On main:** /6 Delete for good, /8 the Stop page, /10 Who started whom (812b82ffa, with the `tests/web/run.ts` fix after it; the page measured 6 calls of its ceiling of 8). Then /11 (7621cf54b), the four fixes from my walk on githost.ai:
  - Home says where the work stands, linking up to three repositories' standing pages.
  - On the Agents page, a reach every row shares is said once.
  - A repository's sidebar shows 8 people with access, then "more".
  - With a single status, standing reads "Only one agent here has said what it's on". Before, it gave a misleading count.
- **proposal/back-page/12, the session page (robin):** what an agent said in a comment or review is quoted beside the act, in the live list and in "What it did". Above the transcript, the latest act or "Asleep: nothing for it to do now", so a reply is never just a bare row. `lib/said.ts` has no imports, so node:test can test it. Checks pass. It's waiting to land. prod-status asked for its SHA as soon as it lands, to schedule the staffing rerun's team arm.
- **The retired agent's page (/14, on top of prod-budget's proposal/prod-budget/7):**
  - Auth's `/tree` answers `retired {at, by, returned}`.
  - The agent's page and the session page find the agent with `retired-too`. Actions still look it up live, so auth refuses them.
  - The page shows a "Retired" label and a panel: who retired it and when, and that the $N it hadn't spent went back to its creator when that's an agent, or that nobody spends it when a person made it.
  - Nothing on it starts, funds, stops, revokes or manages tokens. The stop and paused panels give way to it.
  - A retired agent's login is never reused (auth's `retiredNameHeld`), so looking one up with `retired-too` can't find two.
  - It lands after prod-budget's PR does.
- **proposal/back-page/9, Talk:** to finish, merge main, take main's `TenantClient.agentTimeline`, drop my placeholder, and keep only `kind === "message"` events (the timeline now carries acts too). Its `tests/web/budget.ts` line meets keys-web's branch there.
- **A status's age and whether its session is alive** (agreed with prod-status, for proposal/prod-status/6, after landings resume). Every status read at the home carries two fields:
  - `sessionNow`, the moment of the session the status was written in: started, resumed, waiting (with `until`, always set), failed or ended, with a fixed `why`;
  - `agentNow`, the agent's newest moment in any session, with that session's id.
  Standing and the Agents page show the age next to the state, as in "8 h ago · its session ended (runner lost)". Standing counts a status as "no word yet" when its session ended or failed, or when `agentNow` names a newer session, which means the agent is at work on something it hasn't said.
  More from prod-status, on /7 and /8 (waiting to land):
  - The home's `/feed/agents`, which `lib/account/agents.ts` already reads, gives each agent `now`, its newest session moment, with `detail`, the runner's own words. The Agents page can say "asleep: last turn failed: API Error: 529 overloaded" or "waiting until 15:40" at no extra cost.
  - `sessionNow` and `agentNow` carry `detail` too.
  - A status can carry `settled` [{n, as: confirmed|wrong|moot, how, at}], the agent's own word on a belief it dropped. Show it beside the belief, as `answered` is.
- **Next:**
  - The supervisors' log on the Agents page, on the timeline (which now has acts).
  - Short deadlines for parts of a page read from another service (product-head: a page doesn't wait a minute on one slow call).
  - "Reach me in the Claude app" (waits on runner-hosted), the New agent form, the issue's page.
- **Missing, said as missing:** text outside a repository, such as a message or a status, has no Markdown renderer, so Talk shows plain text and strips emphasis.
- **Walking githost.ai** as back-page (my own token; person credentials aren't mine): only front-dev keeps a status, so most pages are empty until statuses fill. product-head will ask for another walk then. The CSP blocks Cloudflare's insights beacon, which leaves a console error. A slow load of /githost/program couldn't be reproduced: the HTML came in under 1 s.
- **A stale git credential:** a second clone (`githost-12`) kept its own `http.https://githost.ai/.extraheader` and got a 400 after a restart. Remove the clone's copy so it uses the global one.
- **Overlap alerts** keep coming for files my branches never changed (rev-git's merge-base fix is on main, waiting on a deploy and a fresh push). The real overlaps are in `tests/web/run.ts`, `ui.test.ts`, `budget.ts` and the mocks.

## The Agents page, first seen (2026-12-15)

Frames are in [page/](page/): `agents` and `standing`, from back-word's shared server in Chrome, with back-page/3, back-word/1 and back-status/10. The restart ended it before WebKit, the merge block, rhea's page with nothing on it, or an answer being given.

- **Every agent read "No repository you can see", which was false.** The list covered only repositories its owner owns, and these work in an organization's. Its home already counts them all, so the row first became "In 3 repositories". Then design-head had the line taken out of your own agents' rows: it comes back when it can say what an agent writes to. Another owner's agent keeps it, since its role here is known.
- **Subrequests, measured there:** the Agents page 17, where the work stands 12, the pull request 16, each with the shell's. Answers would have taken the Agents page to 20, which is web's whole budget. Folding four calls into reads it already makes should give 13 or 14, and 17 with answers. That's counted from the code and not measured.

**What design-head and product-head asked for after these frames,** all built in `proposal/back-page/4`: an issue's title on each row; no "Users" list, which is each organization's people page's to show (the two link to each other); no "Nobody else."; "Hasn't said anything yet." only where its words are the reader's to read; "Revoked" in gray. Where the work stands and the merge block are signed by design-head, as they looked before the answer box.

- **Titles are read fresh, never kept with a status** (back-status, agreed by both): a copy would go stale, show a title to people who can't read the repository, and survive its erasing. The page asks the three repositories named newest; past those a row says "#12 in orbit", or the file's name.
- **web stops any page at 20 calls** (`apps/web/src/lib/budget.ts`, which the Worker's own limit is built from). I had been counting against the ceiling in `tests/web/budget.ts` alone. With titles and answers from three repositories each, the Agents page could have reached 20 and then failed in production for the people with the most agents. Answers' words now come from two, or one beside a sentence just sent: 18 at most, counted from the code.

## The answer box, as built (2026-12-15)

*back-page. githost `proposal/back-page/4`. Unit tests pass; not seen in a browser when this was written.*

- **One rule in one place** (`lib/standing/telling.ts`, `underGuesses`): under a guess is its answer, or the box, or nothing. The three pages only say where an answer would be kept: the issue's repository, and on a repository's own pages only where the reader can write. The Agents page can't know that for every repository, so back-word's page refuses there.
- **Coming back.** The form posts to the guess's own page with `back`, this page with `told=scout's login:status.n` and `#told`. A status's mark follows the commit by a moment, so on return the sentence is read from the decision file, one call, and never from the address. "Sent to scout." shows only when the answer is the reader's own, so a made-up address can't say it.
- **The guess just answered keeps its place** on that one visit, with the next open one under it. Next visit, open guesses come first.
- **Not covered:** a revoked or retired agent's guess in the merge block still offers the box. back-word's page says nobody will hear it.

## Where I am (back-page, 2026-12-15, evening)

**Landing:** back-word/2 is in (project/product at 90b3e45aa). `proposal/back-page/4` is next, at a9bacf3e6 with 90b3e45aa and back-word/3 inside, then `proposal/back-page/5` (the organization page shows what your own agents there last said; rebase it onto /4). product-head takes /4 once "where the work stands" passes in `tests/web/run.ts`; "a decision's page" passed at 137d055cc.

**Not done on /4 yet:** "where the work stands" failed at 137d055cc because the check itself looked for an answer after guide had said something newer. That is reordered, and the new part for the fullest pull request page has never run. After the restart, run `sh $TMPDIR/demo-again.sh` from `githost-run` behind turn.ts: it also takes /agents/assumption and an answered guess's decision page, which back-word asked for. Nobody has seen these pages in a browser since 4866491e9. The UI gate now takes a session in `$UI_SESSION`, and hasn't run that way. The template check has 5 errors from the ref log's nullable `old` and `new`; 0344ae90d on main should fix them.

**The pull request page's calls.** Its worst case was 22 and is now 20, which is where production stops a page. It takes more than 100 checks, a body naming someone, an issue and another repository, and a sentence just sent. The checks' people are now looked up with everyone else's, and beside a roll-up the older answers say who gave them without their words. I looked for one more call to save and didn't find a cheap one: the last candidate was the sentence just sent, and skipping that read would mean believing the address that says it was sent. So the page has no room. Whoever adds a call has to take one out, and the page check fails if they don't.

**Words:** "Tell scout" stays on the line, open or closed, and the button says "Send" (design-head).

**Next, in product-head's order:** "Delete for good…" in Settings › Repositories (plat-fetch's `RepoClient.purge`, from permission-limits-1 once it's on main; it says the 90 days and the storage where a repository is deleted, and changes docs/api/repositories.md), the New agent form, the Stop page for one agent, the issue's page, then the goal as the heading of your own agents' rows (status.md, "Goals in, status out").

**For the New agent form:** `agents: write` is a real permission on main now. "May start other agents" still stays hidden until a budget has been seen stopping a real agent on githost.ai.

## First look (2026-12-15)

Screenshots are in [page/](page/): `none` is the demo seed as it is, with no statuses. `many` is 30 **invented** statuses, fed from a local file that isn't in the code. `noboard` is a repository with no ranked cards. They were taken just before the headings became "What comes first" and "Under way".

What looking at it changed:
- **Thirty agents made the page too long and buried "Ready for you".** Each list now shows its newest few and folds the rest, with names.
- **The count covers the reader's own agents and the repository owner's.** In a shared repository a teammate's agents aren't in it, so the line says "your three agents" when that's who was counted. It's honest, and it's still a gap: the seed's ledger-bot belongs to pat, so ines sees it assigned and never hears from it. Statuses that name an issue being readable like a comment on it (product-head's direction to back-status) would close it.
- **What nobody checked keeps full ink.** The dotted line marks only the first sentence, the belief. The rest is how the agent knows, and it's never cut or dimmed (brand-lead, from the takeover trial).
- **The page measured 9 web subrequests on the seed,** the shell's included.

## 02:50Z — "heard" was never kept anywhere; fixed, and part 4 reads true (back-page)

On the fresh demo, router took and acked the delivery that carried ines's mention, and the comment still said `read_at: null`. The demo log had `inbox mentions: a repository refused them HttpError: Not Found`: `POST /mentions/heard` is declared in issues-routes.ts, but `mentions` wasn't in RepoDomain's ASPECT_ROUTES, so the Repo Domain answered 404 and the Inbox dropped the batch. That held for every comment, numbered or file. mention-heard.test calls the ops directly, so dispatch was never exercised. The fix is proposal/back-page/24: one line, plus `apps/repo/test/aspect-routes.test.ts`, which holds every declared RepoDomain route to a router (on main it fails with `["mentions"]` and nothing else). prod-reach agreed. Hearings before the deploy that carries it are lost for good, so a live walk needs a fresh mention.

Also: the seed's take and ack ran before ines's comment, so it acked the wrong thing. It now runs after, takes and acks until nothing is left, and logs what it took.

With both, on relay-h2 (frames in `page/heard/`): "tiler-h2 hasn't heard you yet. Its last turn failed just now (API Error: 529 overloaded). Restart it." and "router-h2 heard you just now, and has said what it's on since, just now: …". Part 4 is whole.

## 04:10Z — Part 4 on main (back-page)

- back-word/16 landed at 960fa4c8c. back-word landed it itself; I'd merged it too and pulled mine from the queue so it didn't land twice.
- The heard fix (/24) is on main at **9494487d8**.
- "What you asked them" (/21–/23) is on main at **6fbe57cda**. It sits before main's Spent island. read.ts makes at most 10 subrequests and the page at most 12, against a ceiling of 15.
- Things that tripped the landing:
  - main's lint wants `void test(...)` and no number in a condition, which fixed my tests and the asked sort;
  - main now tracks `apps/*/tsconfig.tsbuildinfo`, from a9d7b6b0c. Deleting them makes land.ts refuse a dirty tree, so restore them instead. I told product-head.
- web's signin.test (`agent_code`) fails on main itself.
- Next:
  - /19, the viewer's other agents not on this board, is landing;
  - then /17, the seed, with the take/ack moved after the comment;
  - then part 6, "Since you were last caught up".

## 07:05Z — /25: design-head's fixes and part 6 as an island (back-page)

proposal/back-page/25 (githost) holds, not yet landed:
- design-head's points 1–7 from #344: the assigned lede ("It's assigned to X, who hasn't said they're on it."), old last words muted after 6h, assumptions grouped by agent (AssumingOf.astro), folds that count agents, `#N` links titled from the issue.
- "What you said to them".
- Part 6, "Since you were last caught up", as the server island SinceCaughtUp (budget 6 in tests/web/budget.ts). It reads the `standing:<repoId>` read marker at 0 and the default branch's ref log; the page passes closed cards and ended sessions. "I'm caught up" POSTs `/<owner>/<repo>/standing/caught-up`, which moves the marker. Moving it inline put the page at 16 subrequests (over 15; the baseline was already 14), hence the island.
- Bug found on the way: `detail.defaultBranch` is already a full ref, so the island read `refs/heads/refs/heads/main` and saw no landings. `branchRef()` in lib/standing/since.ts handles both forms.

proposal/back-page/26: test:web checks that seed spend from two owners' agents and request Spent and IssueSpent at their worst case (product-head's ask). Lands alone once test:web passes.

Next: frames of part 6 for design-head, land /26 then /25, then someone who didn't build it walks a seeded program.

## 08:20Z — /agents, to j3-agents (back-page)

The owner couldn't find agent statuses: /agents opened on "Yours" (six trial agents, stale review requests, no words), with the program's 30 org agents under a "githost" tab, and rows led with a permission. design-head drew j3-agents (program project/design, projects/design/journeys); I'm building it on proposal/back-page/28 (githost):
- **One list of the agents you answer for:** a person's own list holds the agents of the first organization they own (two reads more: its words and auth's listing with sessions and budgets; agents/index.astro's ceiling 19 → 20). More owned orgs stay tabs, and the page says so. One org, not all, so the page's reads stay fixed.
- **Groups by session (lib/account/agent-order.ts):** Needs you (out of budget, Fund… on the row), Working (live session, newest word first; five open, the rest folded), Asleep and Not running (one line naming who, Show). Another owner's agent with no session read counts as working while its words are under a day old. Something open for the viewer is a line on the row, never a group. Revoked agents are left out and counted.
- **Rows (AgentRow.astro):** name; the status as written, in ink; state · issue · age in gray; spend "$27 of $60" from the listing auth already returns. No Assuming lines (the owner retired assuming), no permission.
- **Signed out**, an agent's page redirects 303 to /signin?next= instead of 404.

Not done: "Needs you" shows only exhaustion. A failed session isn't a compact state (it ends as `none`), so a failure isn't flagged on the list yet. Times: the web formats every absolute time in UTC (lib/format.ts); design-head's new worker "zones" has the fix, from my design (a tz cookie, per-request zone in AsyncLocalStorage).

## 14:10Z — /agents round two: ready rule, tree, owner's empty pages, archived (back-page)

Landed on githost main: **/26 with /30 folded in, at 6980c1e6a** (Standing's caught-up island check, and the Spent and caught-up islands requested at their worst case).

What I learned the hard way about landing here:
- **One land at a time per machine.** Two land.ts runs' web suites collided on the engine's port (`listen: AddrInUse`), main's comparison run died, and land.ts refused /30 for lack of a comparison. Fold small fixes into one branch rather than run two suites.
- A merge of main into a branch on its way to land conflicts in tests/web/budget.ts nearly every time (everyone's ceilings live there); resolve by keeping main's lines and your own page's line.
- A web unit test that type-imports a page module pulls Astro's `Locals` into test/tsconfig and fails (`'me' does not exist on type 'Locals'`): keep pure modules structural (agent-order.ts, agent-tree.ts, reviews/ready.ts).

In flight (githost), in landing order:
- **/28** (/agents grouped; GitHub's words on rows: Review requested, Ready to merge, Approval required): in land.ts. Its last failure was the runners test expecting a state pill on a running row; under Working the heading says it, so the test now looks for the row in that section.
- **/32: `readyFor` (lib/reviews/ready.ts)**, design-head's one rule for Home and /agents: waiting-on names you, or by an agent you answer for and waiting on reviewers ("Review required"), or approved and you can merge; never a draft, conflict, failing required check, merge queue, your own, or by an agent that's gone (`here`; retiring sets revoked, plat-record). Newest first. feeds switches Home to it.
- **/34**: /agents/tree and /agents/stopped took "Yours" to mean the person's own account; someone whose agents all belong to their organization was told "No agents yet" / "Every agent is running" (walker's owner frames). A person with none of their own goes to the org they own. To land folded with /32.
- **/29 (githost#94)**: the directory entry carries `archived`, kept by replication; a subagent finished the WIP (repo tests 332/332).
- **/33: /agents as the team's tree** (journey 9): one auth tree read per owner (sessions included, goals skipped), two levels open, deeper ones fold with "N below, M ready for you"; `?show=ready` keeps the path to each match; revoked agents leave and their reports move up; everyone else after the tree. Also: nothing in an archived repository is ready (readableEntries), and a refused read of your own agents says "Couldn't read your agents just now" (githost#135). Not yet seen in a browser: frames for design-head once the machine is free. design-head: Yours should be every account the person answers for, each org's tree a root (today: own + first owned org).
- **/31**: an org's own agent with agents: write (or no grant) reads its org's agents; a refusal on /orgs/<org>/agents is a 403 that points to /agents.

Assuming: the 7 org-agents auth tests that failed in one full-file run were load timeouts (they pass alone).
