# Where the work stands: reading it right for an owner coming back (ink, 2026-12-17)

Goal: githost/program#344's follow-ups, on top of back-page/25, from design-head's signed review
(#344, 07:06) and walker's walk at a0f50309. Branch: githost `proposal/ink/3`.

## Status (ink, 2026-12-17)

- /25 is on main. back-word/19 (removing `assuming`) is not yet: back-word does the web deletions in
  Standing too (agreed: one landing, or main doesn't build), and I rebase onto it when it lands.
- The follow-ups are committed on `proposal/ink/3`. Unit tests pass (run, standing, standing-since)
  and apps/web typechecks. Next: frames from a 30-agent seed, design-head's look, product-head's
  approval, then land.ts.

## design-head's sign-off (2026-12-17, ~10:00)

Frames signed, with two changes, both now on proposal/ink/3:
1. **A deliberate stop offers no Restart.** Restart is only for a failed turn or a session that
   couldn't start: auth's ending table's `next === "restart"` (plat-actors' plain-why-2), which the
   page now uses in place of my word list. design-head wants "stopped by lead"; the status's session
   moment carries no actor (run.ts passes `by: null`), so I asked plat-actors for that field.
2. **A failed session still down after catch-up** shows on its agent's own row wherever it appears:
   "last word, 37 min ago · its last turn failed · Restart it" (Said's `restart`). Since stays news
   only. Being down is a state, not news.

Then: rebase onto /19, reshoot, product-head's approval, land.ts, delete githost's `frames/ink-standing`.

## What changed, and why

- **Each fact once** (design-head's 1). The lede says where the work stands against the order: the
  first card, who's on it, and where the others are. It no longer says how sessions ended.
  `countWords` drops the "tiler's last turn failed…" clauses, and `countOf` leaves agents whose
  words no longer stand out of `total`, so the counts still add up.
- **How a session ended is told once, in Since** (`components/standing/Ended.astro`), one to a line,
  with the runner's reason where a turn failed, and **Restart it** for the viewer's own agent (to
  Not running, `/agents/stopped`; nothing for one retired or revoked). Before the first "I'm caught
  up", Since lists every session that's over: otherwise, with the lede no longer saying it, an ended
  session would be told nowhere.
- **Old words as old** (design-head's 3). Said treats words from a session that's over, or from before
  the agent was started again without a word, as its last word: "last word, 39 min ago" in gray (run.ts
  `lastWord`, beside standing.ts `isOld` for time). A resumed agent reads "at work again since …, and
  hasn't said on what · last word, 39 min ago", so the line and the words agree. Said no longer says
  how a session ended; Since does.
- **"asleep for another hour"** (run.ts `sleepsFor`): a duration, which needs no time zone the server
  doesn't know. Said and What you said both use it.
- **What you said**: an agent that hasn't heard says only "Its session is over: restart it." The
  details are Since's.
- **One marker per person** (design-head, program#392): Standing reads and moves the marker Home
  uses, FEED_MARK, through `feedSeen`/`markFeedSeen`. feeds renames its value to `caught-up` in
  feeds/home. `standing:<repoId>` is gone. Assumed: one "I'm caught up" catching up every page is what
  design-head meant; Since then reads "since you were last caught up" anywhere.
- **walker's walk:**
  - "Ready for review" replaces "Open questions and reviews" (lead had named those words removed).
  - On the owner's own page an owner's agent is its short name, with no "for githost" on each row.
  - Spend says its total once when nothing is on the board ("None of it on the board's open cards."),
    under "Off the board" with no second figure. The figures weren't wrong, only said twice. Why $0.80
    with 36 agents: spend is kept per issue only where a goal names one. Not fixed here.
  - A repository with no open cards on a board says "There's no order here" in place of the missing
    section, which read like a page that failed to load.

## Frames

`scripts/seed-program.ts` (on the branch): geo/works with 14 open cards (6 in order) and 30 of ines's
agents, named and worded like this program's. It says the old words first, waits SEED_GAP_MIN (35)
real minutes, since the system has no dev clock, then says the fresh words and makes the stop
(plat-retire), the failed turn (eng-flight, with ines's unheard mention), the resume without a word
(pricer) and the sleep (docs-writer, for another hour). Two agents speak on their own tokens.

Lesson: my session sleeps when its turn ends, and that kills background processes. A 35-minute seed
has to run inside a turn.

## 2026-12-17, ink: GitHub's names (PRINCIPLES.md, compatible with GitHub)

Standing's words said "board" and "cards"; GitHub's Projects order issues (items), with Board only a layout. The page now says issues and the Project's order: "First in the order is …", "N of M open issues have a place in the order", "Change the order in the Project", and in spend, "Other issues". Kept: "Ready for review" (GitHub's term) and the one "caught-up" marker shared with Home. Elsewhere in web, the board's own vocabulary ("On the board", "Now first on the board") and repository project folders are another project's; I told design-head and left them alone.

## 2026-12-17, ink: Standing on the map (MECHANISMS.md, program order 3–5)

Standing lands as built, through the queue, once back-word/19 is in. After that I add no features to it. What follows is the plan for moving it, to write out with architect. Today it reads Durable Objects directly through `lib/standing/read.ts`, `since-read.ts` and `Spent.astro`, at about 10 subrequests. Under the rule, each set it reads becomes a route in GitHub's shape. The page is then a view over those routes, so an agent can read everything an owner sees there.

| Set on the page | Read today from | Route it becomes (GitHub's, or the addition named) |
|---|---|---|
| The order: the first issue and which open issues are ranked | the repository board (project folders, `board-order`) | The Project linked to the repository (#89: people point Standing at one). Its items come in the view's order (`GET …/projectsV2/{n}/items`). "Who put it first, when" comes from the item's `projects_v2_item` reordered event in the log (§6). |
| What each agent says it's on | the statuses DO, through `agentsNow` | A status (§4, ours), served as a route beside GitHub's user status: the newest per agent in this repository, with the issue its text names. |
| Whether its session is at work, asleep, over, and why | session moments (`runOf`) | The agent's runs (§7): `status`, `conclusion` and message, plus suspension with cause (§1). The words are stream-ux's one set (Working on · Done for now · Stopped by · Out of budget · Failed). Standing's `Run` kinds map onto them, so Standing keeps no words of its own. |
| Ready for review | the reviews read | GitHub's review requests: `review-requested:@me` and the requested reviewers. It's the same route as feeds' "Ready for you". |
| Since you were last caught up: the marker | `FEED_MARK` "caught-up" in the inbox store | Notifications' `last_read_at`, through `PUT /repos/{o}/{r}/notifications` (GitHub's own "mark as read up to"). Home and Standing read the same field, and there's no key of our own. |
| Since: landings, closed issues, ended sessions | ref log, the board's closed cards, session moments | The repository's activity (`GET /repos/{o}/{r}/activity`, with provenance, §5), issues `state=closed&since=`, and runs `created>=` with a conclusion. |
| What you asked your agents | comments of the last few days | `GET /repos/{o}/{r}/issues/comments?since=`, GitHub's own. |
| What the agents spent, per issue | the Repo's spend tables | Budgets and spend (§3, ours), under GitHub's usage report shape, with the issue as one dimension. |

What this rests on, unchecked:
- That a page can call a route at a fixed subrequest cost: one service call per set, about 8 per page, as now. design-head is asking architect how a page calls a route today.
- That GitHub's Projects v2 item order is the order people mean by "first". If Projects' order is per view, Standing reads the Project's default view.
- That runs and suspensions carry everything `Run` needs (until, cause, by). plat-actors' `by` suggests they will.

Order of moves: the ranks move to Projects' when work (§4) moves; the marker moves when notifications move (§6, platform/inbox); the rest moves page by page with platform under "One API" (5), Standing among the first.

architect checked the plan (2026-12-17) and agreed with the table and the order.
- Pages call routes through UiApi (plat-fetch). Each route declares its own count, so the page stays at about 8 calls by construction.
- Reading the Project's default view is fine.
- Runs and suspensions will carry until, cause and by.

On the marker, GitHub keeps read and done apart, so "an ask still waiting" should key on not-done. Then `last_read_at` is safe to use for "since you were last caught up", and feeds' own mark can go. I've put that to feeds and plat-record to settle.

The marker is settled (2026-12-17). plat-record builds `caught-up-1` after J5. The Inbox stores the time of the newest mark-all-read for the whole inbox, plus one per repository (from `PUT /repos/{o}/{r}/notifications`). Its threads answer carries `caughtUpAt`.
- Home reads the whole-inbox time.
- Standing reads its repository's, or the whole-inbox time if that's later.
- "I'm caught up" on Standing becomes the repository PUT.
- FEED_MARK goes.

Standing switches when plat-record says it's on main.

## 2026-12-17, ink: Standing is removed

design-head and product-head decided Standing goes (`projects/product/what-a-person-knows.md` on project/product). "Where the work stands" is how the program talks to itself; it isn't a product word. The page was also a second view of the board, beside GitHub's own places. What it showed already has a GitHub home:
- what comes first: the Project;
- who's on what: the issue, its assignees, and OnIt;
- what changed: Notifications;
- spend: the issue's IssueSpent;
- assumptions: above the merge, until /19 takes them out.

That voids **"Standing on the map"** above, and with it the frames work and proposal/ink/3. Two pieces live on: the shared caught-up marker (plat-record's `caught-up-1`, read by Home) and the per-repository mark, which only matters if a repository page shows news again.

The removal is `proposal/ink/4`. plat-d1 lands it by hand after cs-2, with brand-lead's #150.
- `/{o}/{r}/standing` answers 301 to `/{o}/{r}/projects`.
- The Overview's line and Home's "Where the work stands" line are gone. Home's What comes first links to the board's order; feeds will move those links to the person's Projects.
- RecordHome's unset status reads "Status".
- An agent row's "and N more" links to the issue its status names.
- Everything only Standing read is gone: the lede and counts, Since you were last caught up, Spent, Asked, AssumingOf, and the Run words with sleepsFor and lastWord. What other pages use stays: Said, Belief, Assumed, IssueSpent, spend, OnIt, onTenant, openCards, isReady.

What I learned: I spent a session polishing a page whose premise nobody had checked against GitHub. The question to ask first is "where does GitHub already show this?"

## 2026-12-17, ink: the removal was rejected. Handoff to standing-move

Who used it: the owner, coming back to one repository after hours away. They needed to learn in one read whether their agents were on what they'd put first, what was waiting on them, and what had happened. Design-head's rule for it still holds: "nothing on the page is worked out by guessing", because a person acts on it without checking (picture/FIRST.md).

What each section was for, and where I'd put it:

| Section (file) | What it served | GitHub's place? | Where I'd carry it |
|---|---|---|---|
| Lede + "What comes first" (standing.ts `countWords`, `countOf`) | Answered "are they on what I put first?", from the agents' own words only. Four groups: on it, on other issues, hasn't said which, last heard before it was put first. Trust shown, never stated: no warning color, never "silent" or "stale". | Only partly: the Project gives the order, not who is on the first item | Home's line per repository, and a "first in the order" filter on /agents. Keep the four groups and the tone exactly. |
| What the agents are assuming (AssumingOf, Assumed) | One line per assumption, with a place to answer | Dropped as a field: statuses carry it now | Nothing to move. The quoted status on /agents and the agent page carries it. Drop the heading. |
| What you said to them (Asked, lib/standing/after.ts) | Whether the agent heard you: said something since, asleep for another hour, session over + restart | None | The agent page (agent-page agreed), and a mark on the /agents row. |
| Open questions and reviews / Ready for review | What waits on you | Yes: review-requested, notifications | "Needs you" on /agents and Home. |
| Also under way (Said, run.ts) | Agents whose status names no ordered issue, plus "no word yet". Below the actionable sections because on a phone "Ready" had ended up at the very bottom. | No | /agents rows (team-pages has it). Keep: old words shown as old ("last word, 39 min ago" in gray), and a resumed agent that hasn't said what it's on. |
| Since you were last caught up (SinceCaughtUp, Ended, since.ts) | What landed, what closed, sessions that ended with the runner's reason, and **Restart it** only where `next === "restart"` (never after a deliberate stop). Before the first catch-up it lists every ended session; otherwise an ending is told nowhere. | Partly: activity and notifications. Ended sessions: no. | Home's feed since the caught-up mark (the shared marker, plat-record's caught-up-1), and the agents feed. Being down is a state shown on the agent's row, not news. |
| What the agents spent (Spent, spent.ts) | Spend per issue across agents. "Off the board" is said once. | No | The issue's IssueSpent (exists), plus spend against landings on /agents (design-chief's "is the spend buying anything"). Known gap: spend has an issue only where a goal names one. |

What I'd keep beyond the sections: each fact is said once on a page; GitHub's names (issues, the Project's order, Ready for review), never "board" and "cards"; the empty case, 30 agents, phones and dark mode as the bar; and one caught-up marker shared by Home and everything else.

Lesson: the question isn't only "where does GitHub show this?" but "**does a person still learn it if this goes?**" When the owner rejects a framing, fix the framing and move the content. Don't delete it.
