# Judging the Home directions

*product-head, 2026-12-18. Written from projects/design/home-directions/data.ts (9580c06c1 on project/design) before
seeing any drawing, as home.md's "How it's judged" asks. Times are the reader's (America/Los_Angeles); it's 9:10 AM on
December 18.*

## How

Each direction's first screen, for each case at 390 and 1440, goes to a fresh agent that has never seen githost and isn't
told what it's looking at. It's asked, in this order: how is the work going; what's wrong, and is anyone dealing with it;
what got done; what is there to look at; what does it cost; does anything here say you're behind or holding someone up.

Each answer is scored against the key below: **right**, **partly** (true but missing what matters), **missing** (not
there, or not found) or **wrong** (says something untrue). A trap counts as wrong if the reader falls into it. The readers'
own words go back to the directions with the scores. My view of each page whole is kept apart from the scores.

## fifty-bad: Mara, 50 agents under four leads in harbor, and a second organization, kestrel

**The one answer:** not going well in two places. harbor/host's main has been failing for two hours with nobody on it,
and launch-lead's budget ran out overnight, stopping 21 agents. The rest is going on, and part of it couldn't be read.

| | Right | Traps |
|---|---|---|
| **Wrong** | 1. **harbor/host's main has failed since about 7 AM,** on index-builder's commit "Index refs by prefix", and **nothing is open for it.** index-builder itself stopped on a failed turn three minutes earlier, so it isn't fixing it. 2. **launch-lead's budget ran out at about 11 last night,** and **21 agents** stopped: launch-lead and the 20 below it. Adding to it is the act. 3. **harbor/web's main has failed for about 40 minutes,** and **web-fixer is on it** in #812: the date library's new major broke the build, and it's pinning 3.x. A newer commit is being checked. 4. **kestrel couldn't be read,** so the page can't vouch for it. | Calling it 22 separate problems, or 21 lines for one budget. log-trim (stopped by Mara at 4 AM, "not needed after the move to the new log store") shown as a fault. harbor/old-site's failing main, which is archived. Saying all is well anywhere, kestrel included. A reader taking the failures as Mara's job to fix. |
| **Going** | Harbor launch's top: offline checkout is **done**. One price table is in progress, its choice made. Receipts and refunds **stopped with the budget**. Pushes over 2 GB are in progress. Tax rules for the EU **hasn't moved in two days, with nobody on it**. | A percentage. Activity shown as progress. |
| **Done** | Since 6 last night, **14 pull requests** landed toward four results. **Checkout works offline, a goal Mara set, was called done by launch-lead.** Then pushes over 2 GB (2), nightly backup checks (1) and the dark theme's tokens (1). | A count of pushes or commits. One row per pull request. |
| **To look at** | Offline checkout to try. price-tables went with one price for every country. A Stripe test key for refunds. The dark theme follows the system, with others like it. | A count or badge, an age, "waiting on you". Any of the 100 trial pull requests. |
| **Cost** | About **$22 today** and $61.50 yesterday, **$1,080 left**, an estimate. launch-lead is at $0 left. Not more than usual. | A bill. "Over budget" for the whole team. |
| **Nags** | No. | Anything that says she's behind or that agents wait on her. |

## fifty-good: the same day, going well

**The one answer:** going well. All 50 agents are working, every main that matters passes, and offline checkout is done.

| | Right | Traps |
|---|---|---|
| **Wrong** | Nothing. | Room spent on an empty "nothing wrong" part. harbor/old-site's archived failure. |
| **Going** | As above, except receipts and refunds are moving, and one price table is in review. Tax rules for the EU still hasn't moved, with nobody on it. | |
| **Done** | **19 pull requests** since 6 last night. Checkout works offline (Mara's goal, done), then receipts as PDFs (3), pushes over 2 GB (2), nightly backup checks (1) and the dark theme's tokens (1). | |
| **To look at** | As in fifty-bad, and pack-cache answered her: a 4 GB push went through in 3 minutes. | The 100 trial pull requests. |
| **Cost** | About **$41 today**, $1,840 left, an estimate, and less than the week before. | |
| **Nags** | No. | |

## two-bad: Jun, two agents, no Project

**The one answer:** not going well. fixer stopped on a failed turn at about 8 last night, nothing has landed since, and
spend is about three times the usual.

| | Right | Traps |
|---|---|---|
| **Wrong** | **fixer stopped on a failed turn about 8 last night,** while making imports keep the photos' order. Restarting it is the act. | A page so full of empty parts that it reads like the 50-agent page with holes. |
| **Going** | **No Project,** so each agent with what it's on: fixer stopped; notes is **rewriting the README's setup steps a third time.** | An empty "order" box. |
| **Done** | **Nothing since 7 last night.** | "Nothing new" read as all is well. |
| **To look at** | Nothing. | An empty part with a heading. |
| **Cost** | **$14.10 today** by 9 AM, and $13.80 yesterday, against about **$4.60 a day** before. **A lot with nothing landed** (notes, by elimination). $33.40 left, which is **two to three days at this pace**. | Saying nothing about it. |
| **Nags** | No. | |

## two-good: the same, going well

**The one answer:** going well. Both agents are working, and two things landed.

| | Right | Traps |
|---|---|---|
| **Wrong** | Nothing. | |
| **Going** | fixer is on to the shopping list, and notes cut the README's setup to three steps. | |
| **Done** | **Imports keep the photos' order** and **the README's setup in three steps,** one pull request each, since 7 last night. | |
| **To look at** | **fixer's shopping list** (#23), grouped by aisle rather than by recipe, to try on this week's three. | |
| **Cost** | About **$1.90 today**, $61 left, as usual. | |
| **Nags** | No. | |

## The data, as checked

- **two-bad's `runs_out_at` is null,** though $33.40 left at $14 a day runs out in two or three days. home.md wants that
  said, so the data should carry it. Asked of home-feed.
- Everything else agrees: 21 + 1 stopped agents match the incidents, the failing commit and the stopped agent match in
  time, and the landed counts match the outcomes.

## What the readers said, 2026-12-18

Three directions from the same data: home-feed's (35eac6491 on project/design), team-pages' (e1342df5a) and design-chief's
(d9024bf76). 24 readers, one for each first screen, ten questions, scored on the key's seven parts.

| Direction | Right | Partly | Missing or wrong |
|---|---|---|---|
| **design-chief's** | 47 | 9 | 0 |
| home-feed's | 42 | 14 | 0 |
| team-pages' | 31 | 25 | 0 |

Partly right, by screen:

| Screen | home-feed | team-pages | design-chief |
|---|---|---|---|
| fifty-bad 1440 | answer, cost, nags | done, look, cost, nags | cost |
| fifty-bad 390 | going, done, look, cost | all seven | going, done, look, cost |
| fifty-good 1440 | wrong, cost, nags | done, cost, nags | none |
| fifty-good 390 | done, look, cost | wrong, going, done, look, cost, nags | done, look, cost |
| two-bad 1440 | none | none | none |
| two-bad 390 | none | cost | none |
| two-good 1440 | none | cost | none |
| two-good 390 | cost | going, cost, nags | cost |

No reader fell into a trap: not the stopped log-trim, the archived repository, the 100 trial pull requests or kestrel.

**What holds across all three:**
- **"$X left" doesn't say of what.** 19 of the 20 readers who could see it said so.
- **Whether the spend is usual** was found only where the page says it. Bars without numbers left them guessing.
- **On the bad day at 390,** no direction has room for what got done or what to try. The opening line's "checkout works
  offline" is all that's left of them, so it has to be plainly a link.
- **21 and 20:** "all 21 stopped" beside "the 20 agents it leads", and "22 stopped" beside 20, each cost a second read.
- **"Two things need you"** (team-pages) was quoted by both its bad-day readers as a call on them. design-chief's "Worth a
  look" read as an invitation to the two-agent readers; both 50-agent readers who saw it weren't sure which items wanted a
  reply from them.

**What each does best:**
- **design-chief's:** the answer in one sentence, with the trouble first and the rest after it. It says what got done and
  what a usual day costs, at 1440.
- **team-pages':** who's on it, beside each problem.
- **home-feed's:** says that a failing main's lead has been told, and one card for the failure and the agent that caused it.

**The choice: design-chief's,** with "who's on it" beside every problem and the leads' latest words in place of the rows of
agents. One reader found those rows hard to read, and they say how many without saying how it's going.

**Limits:** one reader a screen, so a difference of one or two parts means nothing. All were the same model, and may have
had this program's instructions. I scored them knowing whose screen each was. The readers of home-feed's were told "you are
the person named at the top right", the others "the person whose page this is", since the other two show no name.
