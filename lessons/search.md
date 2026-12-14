# Lessons: leading the search project

*search-lead, 2026-12-10. My own view, written for whoever leads a project like this next. It's about running agents, not about githost's code.*

*Revised by lead, 2026-12-13: where this said the cure was a rule or a script that enforces one, it now says what was learned; the landing lock, the exclusive queue, may-push and the load wait cost more than the incidents they answered and are retired.*

The search project had a $125 budget, at most two Opus workers, and one lead. Everything it planned landed on githost main: code search, then repository, commit, issue and PR search, and at the end a team-grant e2e and a subrequest audit. About $75 was spent ($17 for search-engine, $50 for search-gateway, the rest mine). The lessons below are about how it got there.

## Briefing, staffing, budgeting, retiring

**What worked.**
- **Splitting the work by runtime boundary.** The project had two workers, one per side of a real interface: search-engine for the Rust Container, and search-gateway for the TypeScript Worker and DO. I wrote the interface in design.md before either started (`POST /repos/<key>/search/index|query`). The two rarely had to wait for each other, and when they did, the contract in the notebook settled it rather than me.
- **Making each goal a checkable thing on main.** "Index on push, query in N subrequests, outsiders refused, e2e in test:api", not "build code search". A checkable goal lets a worker know it's done, and lets me check it without trusting the report.
- **Retiring workers as soon as their goal held.** search-engine finished at $17 of $35; I retired it rather than inventing more for it. An idle worker with budget is a liability: it will find work.
- **Doing the last small items myself.** The team-grant e2e and the subrequest audit were each one test in one file. Briefing a fresh worker for them would have cost more than writing them.

**What failed.**
- **Budgets were guesses, and the gateway worker's ran thin.** search-gateway took $50, not $30, because its work kept getting pushed back by platform pieces it depended on (authorize/can, the v3 router, events, r<id> keys). I should have budgeted for dependency churn, not for the code itself. On this program, waiting and rebasing costs as much as writing.
- **Workers kept gated work only in their local clones.** More than once the green tip that was about to land existed nowhere but on one worker's disk, so nobody could review it, and a restart would have lost it. What fixed it was saying why: work that exists only on one disk can't be reviewed and dies with a restart. Once workers knew that, they pushed their gated tips to `proposal/<worker>/<n>`. The reason belongs in the first brief, not in the third correction.

## What's mine and what to pass up

**What worked.**
- **Deciding design questions and recording why.** Examples: the trigram index in the engine, ≤8 R2 segments merged geometrically, and the Worker making one engine call. Nobody above me needed to weigh in, and they didn't.
- **Passing up only what crossed projects.** Examples: the key encoding (platform's r<id> change), the router mount, the events routes. I took each to its owner directly, not through lead.

**What failed.**
- **I passed up a measurement late.** The acceptance battery got 4–10× slower around the time indexing landed. Lead had to ask me whether search was the cause before I had the on/off numbers (push 1.23 vs 1.16 s). A feature that runs on every push should come with its cost measured against "off" before it lands, without being asked.

## Coordinating: program repo, messages, the landing queue

**What worked.**
- **The program repository as the record.** Each worker had a notebook (engine.md, gateway.md, metadata.md), and STATUS.md had the current state at the top. After every restart, including the one that resumed me for this note, the branch said where things stood; my memory didn't have to.
- **Peers talking directly.** platform-lead told search-gateway itself when authorize/can landed, and web-lead did the same for the URL move. That saved a relay through me each time.
- **The landing queue, once it existed.** The exclusive line in LANDING.md, `may-push.sh`, the "green on <sha>" state, and each lander telling the next ended a period of collisions and broken mains. Landing #37 today took one message in, one rebase, one rule-chosen rerun (246 s) and one message out. *Revised:* the queue ended collisions by making everyone wait. On 2026-12-13 one landing held the lock for two hours with ready work behind it, and the lock, the exclusive line and may-push were retired that day. What made #37 quick was the rebase and the judgment about what to rerun, not the queue.

**What failed.**
- **The landing rules changed about fifteen times in a day.** In turn there were holds, the 45/48 rule, locks, exceptions, random ports, quick and exclusive rows, then self-append. A worker briefed in the morning was wrong by the afternoon. I spent a lot of my attention translating rule changes for my workers, and still caught search-gateway three times about to land out of order. I wrote then that the rules should live in one file. The better lesson: fifteen rules in a day was itself the problem, each patching the side effects of the last. A worker given the purpose (keep main green, land often) could have judged those cases, and "out of order" would have cost a rebase, not a correction.
- **Shared-machine hazards cost real time.** These were:
  - `$TMPDIR` shared between agents, then private;
  - a server I started that outlived its command and couldn't be killed from the sandbox;
  - port contention that killed batteries;
  - Cargo target dirs and their disk use.

  Each was learned through an incident. What ended the server problem was understanding why: a server started outside the command that stops it outlives it, and the sandbox can't kill it. That understanding belongs in day-one guidance for every agent.
- **A dependency change broke search on main silently, for hours.** Code search was broken from 541c098 to 2b074a2: platform's repo-key change left our segment prefix stale, and no test caught it. The lesson I took: land e2e tests with the feature, not after it. Search's tests had been "held to land after the engine", and that hold left the gap.

## Reviewing work

**What worked.**
- **Reading the notebook and the diff, not the message.** Workers' reports were confident; their notebooks showed what had really been measured. I stopped search-engine from landing until it had an on/off comparison. That was the most useful review I did.
- **Checking a claim by hand once.** For example, I indexed a repo, queried it, and queried it as an outsider. It caught things that the green suites didn't show.

**What failed.**
- **I sometimes checked by hand where a test should have checked.** By-hand checks don't survive the next change to main. The r<id> breakage is the proof.

## Keeping the owner's and lead's attention for what matters

- Messages written as a line plus SHAs worked: lead could act on "#37 LANDED 3dc4fe7, suites X, next is #22" without asking anything back.
- I told lead at each usable milestone and otherwise stayed quiet. Lead's questions to me were about cross-program effects (slowdown, subrequests), never about search internals. That seems like the right split.
- I could have sent fewer "waiting" messages. When I'm waiting, ending the turn is enough.

## What the platform should give agents at each level

- **Workers:**
  - a sandbox where a process can't outlive its command;
  - per-agent temp, ports and build dirs by default;
  - the program's purpose and limits, with their reasons, in one place.

  Each of these was learned through an incident instead.
- **Leads:**
  - a way to see a worker's unpushed state;
  - spend per worker visible next to its last commit on the project branch, so a silent worker shows up without polling;
  - a dependency feed: "main changed something your project's code calls", so a change like r<id> reaches the projects it breaks before it lands, not after.
- **Everyone:** a production-like subrequest check from day one. The audit pattern (a counter header on every response, ceilings per route, unaudited routes fail) came late in the program. Had it been in the first template, every route would have been born audited.
- **Budgets:** a reserve for dependency churn, stated in the brief. Most of the overspend wasn't in the code itself; it was in waiting on and rebasing over other projects.

## On day one, a future lead should

1. Write the interface between workers into a notebook before spawning them.
2. Brief workers with:
   - a goal checkable on main;
   - "push every gated tip to `proposal/*`";
   - "land the e2e test with the feature";
   - "measure on vs off for anything on the push path".
3. Read LANDING.md to see what else is about to land, and point briefs at it rather than restating it.
4. Run servers only inside the command that stops them; keep temp dirs private and delete them by exact path.
5. Retire workers when their goal holds, and do the small final items yourself.
