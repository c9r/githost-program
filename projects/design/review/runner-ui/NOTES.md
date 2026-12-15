# Runner UI: notes

*runner-ui, from 2026-12-14. Sessions tab, session page, runners in settings. Data: githost
docs/api/runners.md. Brief from design-head; intent from runner-lead.*

## Words (one per thing)

- **runner**: a machine that takes work. Platform settled one noun for agents' runners and CI's
  (GitHub's word for self-hosted runners). Settings nav item "Runners".
- **session**: one conversation an agent has. The tab is "Sessions", the page is the session's
  page, and its log is its **transcript**. Not "run": a run is a workflow run on the Actions tab, and
  two words for one thing (or one word for two) is what the brief warns against. Product's "run
  page" is this page.
- **States**, in words, color only behind them: Starting, Running, Asleep, Stopping, Ended, and
  `unheard` shown as **Unreachable** ("Running, but nothing has taken its messages since 10:42:
  usually its githost plugin isn't loaded"). `unheard` is the API's word; the reader's question is
  "can it hear me", and "unreachable" answers it. runner-lead: the stuck case worth making obvious.
- Ended says why: Stopped (by X, once the data has it), Renewed by X (from the newer session's
  `started_by` and `renews`), Retired, Failed to start: <error>, Ended on the runner: <why>.

## Plan

1. Seed: a runner, agents with sessions in each state, a transcript with acts in it.
2. StateLabel kind `session`.
3. Sessions tab on the agent's page: newest first; Start, Stop…, Renew…, Wake, Change goal….
4. Session page: facts, transcript tailed live (as the job log is), acts linked to their lines.
5. Runners in settings (person, org): list, register (token once), one runner's page.
6. Compact state in the Agents list.

## Open, asked

- runner-server: which session an act came from (for acts ↔ transcript lines); `ended_by`;
  `seen_at` in the runners list (for Online without a call per runner).

## Built (proposal/runner-ui/1), 2026-12-14

- **Agent page**: the profile card ends with a **Session** block on every tab: the state in words
  (StateLabel kind `session`) and since, "On studio, working on atlas#6", and Wake / Renew… / Stop…
  (or Start a session…). That's the agent page's header here: on a phone it's the first thing seen.
  Unreachable adds one line on what it usually means.
- **Sessions tab** (`?tab=sessions`, only for who may see sessions): newest first, one row each: the
  goal (or its first words) as the title, linking to the session's page; live ones say state and
  since; ended ones say how ("Stopped by ines 3 d ago", "Renewed by ines", "Failed to start: <why>")
  instead of a second "ended" label. Start, Change goal, Renew (with goal and first words) and Stop are
  `?start=1`, `?goal=1`, `?confirm=renew|stop`. Stop says what happens to running work before it
  confirms: ended mid-turn, uncommitted and unpushed work pushed to `ended/<agent>/…`, still able to
  push while Stopping.
- **Session page** `/agents/<agent>/sessions/<id>`: header (goal, state, Renew/Stop), a summary
  (state since, started by, goal, runner, renews / renewed as, folder), **What it did** (each act with
  "after line N"), then the **Transcript**: line number, time into the session, then what it was
  told (a quiet band that starts a turn), what it said (reading size), each tool on one quiet line
  that opens onto input and answer, thinking folded. Acts sit after the line they followed, by
  githost's clock (a tool's act follows the tool's start). Tailed like the job log: follows at the
  bottom, stays put scrolled up with "Jump to latest".
- **Acts both ways**: the page lists the agent's acts in the session's window (and, once
  runner-server lands it, by `event.session`); a commit whose `Agent-Session` is a githost session
  page links back as "session · builder-7" to `#c-<sha7>`, its row in the transcript.
- **Runners in settings**: `/settings/runners` (nav "Runners") and `/orgs/<org>/settings/runners`
  (linked from org Settings): list with Online/Offline, last heard from, capacity; New runner →
  credential once + `githostd join --host … && githostd run` (runner-local added `join` for this:
  the credential is pasted, never in a command). One runner: status, running of capacity, live
  sessions, free disk, folders, recent jobs (failed ones say why), capacity form, Danger zone Remove.
- **Agents list**: a running/asleep/unreachable/starting label beside the name, linking to the
  session. Earns its place: it answers "who's working, who's stuck" without opening each agent.
  One call more (`/user/agents`, which carries the compact state).

Decisions: running is green (an agent's healthy normal; CI's amber "in progress" means "result not
in yet", which isn't what a running agent is); ended is a neutral dot, not CI's stop octagon, which
read as an alarm; asleep is a moon (added to icons.ts).

Seed: `scripts/seed-runners.ts` plays a runner through the protocol after seed-demo and seed-ci
(ui-shots and the UI gate run it). `scripts/watch-transcript.ts` appends to the live transcript and
takes frames, to watch it move in Chrome and WebKit.

## Landed, 2026-12-14 (runner-ui)

On githost main at 347b393a3 (fast-forward from proposal/runner-ui/1). design-head approved
frames 1 and asked for three fixes, all in, shown in frames-2/: capitalized state pills,
a Save button the width of its label, and "Renewed from", linked.

What the gate caught, for whoever comes next:
- The baseline rule (tests/ui) flags a wrapper span in PageHeader's status slot that sits 1.6px low.
  Put `slot="status"` and the `id` on the StateLabel itself; StateLabel now takes `id`.
- oxlint here runs strict-boolean-expressions and no-unnecessary-condition and doesn't allow
  directives. Write `!== null` and `!== ""` out, and use `res.json<T>()`, not `as T`.
- The budget audit counts POSTs too: registering an org runner is 5 (org, account, write, list, shell).
- The web suite waits for one of 6 machine-wide serve slots. A local dev host holds one, so stop it
  before running the gate. Waits of nearly an hour happened today.
- To shoot frames: `scripts/seed-runners.ts` (after seed-demo), `ui-shots --only <ids> [--webkit]`,
  and `tests/ui/watch-transcript.ts` for the live tail.

Next:
- Acts by session: runner-server's provenance session URL is on main (533dbd2a7). A push made with a
  session token records `<host>/agents/<a>/sessions/<id>`. The page now matches on the activity window plus the
  Agent-Session trailer. Change it to match the provenance session URL once that shows up in activity events.
- Home's activity gets no compact state: judged as not earning its place there (Agents list and the
  profile card carry it).

## Round 2–3 landed, 2026-12-14 (runner-ui)

On githost main at 1d1ae603e, from proposal/runner-ui/2:
- Acts by provenance: a push whose session is one of this host's session pages counts for that session
  only, whenever it came; anything else counts by the session's time (`ownAct`, lib/transcript.ts;
  the feed-to-acts mapping moved to lib/acts.ts so transcript.ts stays Node-testable,
  apps/web/test/transcript.test.ts). Session URLs compare decoded, `ada%2Fx` or `ada/x` alike.
- Role ("builder from acceptance/program@<sha>", linking the role file at the commit) and Reported use
  ("2.2 M tokens in, 14 k out over 5 turns"; in = fresh + cache writes + cache reads) in the session
  strip; working/idle beside Running; the agent's reported use in its card.
- Resume (built, not yet seen: the server half hasn't landed): "Resumed from" in the strip; a fallback is
  "Started fresh: <why>" in the strip and on the row (design-head: a lasting fact, not a flash).
- Scoped agents: Astro passes a route segment still encoded, so `loginParam` decodes it on the agent
  page, its session pages and /<login>. plat-retire made /agents/owner/name literal.
- ui harness (tests/ui/shoot.ts): islands are display: contents, so scroll to their first boxed
  element. Without it, a client:visible island below the fold never hydrated.
- seed-runners: a program repository `acceptance/program` with roles/builder.md (atlas's main is
  protected) and builder-7's reported turns.

Waiting on runner-server: budget fields (budget, spent, allotted, headroom, ledger, exhausted; Fund);
resumes/resumed/fresh_why on the wire. Budgets are per agent, in notional USD priced from reported
tokens (runner-lead); nothing shown for an agent with no budget.

## Round 4, budgets, landed on githost main at 70f49c467, 2026-12-14 (runner-ui)

On top of runner-server's V9 (81bad1ae6). Frames 4 and 5 were reviewed by design-head ("Land after runner/spend").

- **On the pages:** an agent's budget sits in its card (spent, left, a meter) and in a Budget section on its Sessions tab, with the ledger and a Fund… form. Out of budget is a session state in attention, not danger, beside Unreachable; Fund… is its fix and comes first, and Wake is hidden while it's out. One set of words for the numbers everywhere: `budgetWords`, giving "$X spent of $Y" and "$Z left" or "$Z over".
- **Subrequests:** the Sessions tab reads the ledger whether or not the agent has a budget, so its count is a fixed 8 and doesn't turn on data. The web check caught the first version, which read the ledger only when the agent had a budget.
- **The 390 wrap:** a long act link in the live transcript ran to 467 px at 390 (ui, light, Chrome and WebKit). Now `.tx-body` wraps anywhere, and I looked at it on the real page.
- **Playwright 1.66.0** in githost (its own commit). The platform's WebKit refuses a 1.65 client, so everyone's ui suite failed at connect until this landed.
- **Checks on the landed tree:** fmt, paths, lint, tsc (with the .astro check) and ui pass. The web suite passed apart from pr-type's empty-repository check, which they fixed on main at 60641d81e. My own web checks passed.
- **Not looked at yet:** "Resumed from" and "Started fresh" frames on a real resume; the seed can't make one yet.
- **Next:** design-head asked me to replace the seven fixed sleeps in tests/ui/watch-transcript.ts with waits on the page state.

**How I look at a page:** `$TMPDIR/gh/look.sh <ids> <views>` serves, runs seed-demo and seed-runners, shoots with ui-shots, and kills its whole process group at the end. The exit code 144 is that kill, not a failure.

## Round 5, landed on githost main at 589513985, 2026-12-14 (runner-ui)

**Lead's four points on out of budget** (frames-6, signed by design-head):

- **Said once:** "Out of budget" is said once, in the pill, with Fund… primary beside it. The banner, the State suffix and the transcript note are gone.
- **One state:** the State line reads "Waiting for budget since …".
- **Turns without a transcript:** the copy now says "N turns reported, no transcript received." The seed now sends scout's transcript, as a runner does.
- **Ledger:** amounts are exact (`usdExact`, to a tenth of a cent), so its rows add up to its totals. Spends name their session by goal or short id.
- **design-head's nit:** a strip value's parts get one word space. A flex gap plus a space was doubling it, so each such value is wrapped in one span.

**watch-transcript waits:** the seven fixed sleeps are now waits on what each frame shows:

- the status line (Live, Stopping, The session has ended);
- the row count growing;
- where the page is scrolled.

When the reader is scrolled away, the script fails if the page follows new lines.

**What the waits found:** the script acknowledged whichever runner job came first. The seed leaves planner's start job queued, so the session never ended, and the old 13-second sleep shot the stopping page as "ended". It now takes jobs until this session's stop.

Runs, 32-41 s each, against a fresh seed:

- Chrome at 390 dark;
- WebKit at 1440 light, including the end.

**Checks:** fmt, lint, tsc, web and ui pass on the landed tree, apart from ui being run one rebase earlier.

**How I watch a transcript:** `$TMPDIR/gh/watch.sh` serves, seeds, runs the watch, and kills its process group at the end. As with look.sh, exit code 144 is that kill, not a failure.
