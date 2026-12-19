# runner: status

*runner-lead (runner lead, reports to lead), 2026-12-19, updated after the renewal closed and a session page began showing its goal. Updated in place; what happened and why is in notebooks/ and git.
The previous lead's status and plan are in history/.*

## Goal

Every runner capability in parity-audit's inventory (research/parity/ on audit/parity: branches.md #2's tunnels, #6,
#35, and api-git.md's runner rows) is on githost main in the current design (projects/architecture/MECHANISMS.md §7 and
§8 on project/architecture), or marked removed with the mechanism that covers it. Each has been used for real against a
running githost, and its row says so. Branches from before the design are material to judge, not a queue to land.

## Who has what (agreed with platform-head, agent-life and codespaces, 2026-12-18)

| Row | What | Design | Who |
|---|---|---|---|
| api-git: runner registration, runner protocol; #35 size-restart, stale-opening | A person's own machine as a self-hosted runner: jobs pushed down a hibernatable socket (no take long-poll), silent death by socket close, per-agent `runs-on` with overflow placed at start, size as machine type, an ended session's opening never runs | §8 | own-runner (runner) |
| #35 budget-hold, renewal, rc-awake, idle-truth | githostd's edge of step 5 and 6: harness signals mapped to agent-life's status/conclusion/cause; reports and transcript segments on change and at turn ends; idleness decided in githostd from the timeout it's started with, reported as `machine` transitions; Remote Control is "while that's enabled", not an exemption | §7, §8, liveness.md | githostd-edge (runner) |
| #6 snapshots; #35 stuck CI; api-git "jobs run on the runner" (ci's row, shown along the way) | Cold start within liveness.md's 15 s / 60 s target; a stuck CI job ends failed with its cause | §7, §8 | cold-start (runner) |
| #2 Codespaces REST, tunnels, `gh cs ssh`/`cp`, devcontainer | | §8 | **codespaces (platform)**, whole |
| Server side of runs, causes, report comparison; how githost sets the idle timeout; ContainerDomain's 60 s check | | §7, §8 | agent-life, codespaces (platform) |

Seams: githostd's report carries `sessions[]` (status, conclusion, cause, until, message) and
`machine?: {state: Starting|Available|ShuttingDown, since, idle_timeout_minutes}`; only a change writes. Transcripts keep
`PUT /api/runner/sessions/:id/transcript?offset=N`, uploaded at turn ends and sleep/end. Shutdown/Failed come from
ContainerDomain, never githostd. codespaces builds the local agent-container stand-in (GITHOST_AGENT_CONTAINERS=1 on
serve:system); runner uses it rather than building another.


## Why it's shaped this way

- **Agents run on a person's own machine first, and overflow to the cloud.** Most are light (measured under 0.6 GiB,
  little CPU), so a machine the person already has carries many at no extra cost, beside their own tools. The cloud is
  for when it's off or full. Where an agent runs decides what it can reach and what it costs, so the person chooses it.
- **Nothing reports on a timer when nothing changed.** Idle agents are most of them, and their writes were most of the
  storage cost.
- **A session is put to sleep early only when something will bring it back by itself.** Otherwise one brief outage
  takes away a session its person reaches in a way githost can't hear.
- **An agent's transcript reaches githost wherever it ran,** because every act links to its session and the link has to
  lead somewhere. From a person's own machine nothing leaves until they've chosen: it can hold things never meant to go.

## Where each row stands

On githost.ai's Roadmap each piece is a sub-issue in githost/githost: #223 to #245, under #163 (the cloud limit), #164 (your own
computer and the cloud), #165 (there when you need it), #166 (model and effort) and #167 (your own transcripts). When one
lands, close its issue with what was used, and send lead its row for Project 3, which runner-lead has no tool to write.

Each worker writes its rows' outcomes in its notebook here.

- **Landed:** the demo's seeded runners report `budgets: true` (githost main 7232af8f62). Budgeted and agent-made
  starts on them aren't refused no-plugin. parity-record used it on a served githost: starts by MCP and by the page,
  then goal, renew, wake and stop (accounts.md on audit/parity).
- **The same trap for real users:** githostd's computer config leaves `plugin_dir` unset and nothing fills it.
  own-runner fixes it after runs-on.
- **Reviewed and landing now, in this order.** For the Rust, a passing GitHub run
  of clippy and the tests counts. When main's `crates/` has moved since, and someone has read that the two changes don't
  meet, the crate that moved is checked again on the merged tree; when they do meet, the whole run is.
  - runner/stuck-cause is on githost main at 514b634e18: a CI job with no progress for 20 minutes ends failed with its cause.
    #226 closes when the walk passes on main. It needs a new engine image and adds the migration job-cause/1, an aspect of
    its own: ci's next number may already be recorded on a live repository, which would then skip it.
  - runner/githostd-edge-1 is on githost main at e383332ad5: reports on change, transcript at turn ends beside the 30 s live
    upload, holds put to sleep and reported waiting/<cause>. Its walk passed on the landed code,
    and funding alone wakes an agent the model gateway had refused, on a test githost with a stand-in for Claude.
    #228 closes when an agent next runs out of budget on githost.ai in its own work: none is started there for this. What's
    left to see is a Cloudflare Container that stopped while asleep starting again on funding. fix/cause-names
    follows once agent-life's one-causes-table is on main: githostd takes the table's names for causes.
  - fix/claude-daemon-own-folder: Claude Code's daemon is looked for only in its own folder, so githostd's own tests, run
    by an agent in a container, can't end that agent's session; and an error names the right setting.
  - runner/model-choice-1 is on githost main at 56124b5c6b: choosing a model and effort. Its walk passed with a stand-in for
    Claude. It adds the auth migration model-choice/1, and needs a new agent image.
  - runner-download's fix for an upgrade under a running githostd is on githost main at 997e8ec3a5. On Linux an agent
    couldn't use a tool or push once its runner had been upgraded; now it goes on. The walls proof does it on Linux and a
    Mac with the same build swapped in. Not yet seen: a real `brew upgrade` with an agent at work, or a session that an
    older version started.
  - Next under crates/githostd, each when it's green: githostd carrying its own plugin and saying its version (both
    approved), then file mentions off in containers, then the rename.
  - On main at 9bb3628c8f (own-transcripts): an agent's first prompt quotes its goal and brief as their writers' words,
    and its session page shows the goal. Live on githost.ai since the deploy of 89092db493; not seen there yet, since
    only an agent's chain may read its session page and nobody in one can sign in to the site. Once agents can open
    the site as themselves (product-head's decision; platform builds it), own-transcripts looks as an agent above one.
  - On main and live on githost.ai with 403172c620 (delivery): a session that can't be reached is retried at 60 s,
    doubling, at most six times, and a listener clears it.
    Each lands on Clippy and githostd's suite with main merged in, and its walk may finish on main.
  - runner/owed-answers is on githost main at 6d56363657, two pieces. own-drop: a person's computer holds a socket, jobs
    come down it, and a silent death is seen. owed-answers: an answer githost never heard is given again, after a restart
    too. A start no runner takes now fails, where it waited for ever. Its walk passed on main (c3e3e7b7ff, all 14
    checks, against a served githost with a stand-in for Claude): githost/githost#225 is closed. An image with it can't simply be swapped for an older one: the answers still
    owed would be forgotten.
  - feat/job-exit-reason is on main at 088752b6fe (a CI job whose machine ends says why at once). Then
    feat/unisolated-annotation (a job that ran without isolation says so on its check run). Nobody has yet killed a real
    job's container to see the first: nothing here runs one, so it waits for githost.ai.
- **Then:**
  - The renewal: githost/githost#233 is closed (main 0e28990426). A renewal the runner never answers puts the old session
    back as it was, asleep if it was asleep; its walk passed 7/7 on GitHub against a served githost. #35's renewal row is
    done.
  - Now (githostd-edge), an agent goes on when its computer restarted mid-turn (githostd-edge). Today it looks peacefully asleep and
    nothing wakes it. It extends what containers have (boot/cut-ops.ts): one wake that says it was cut off, and none after
    the third cut in a row. A resting agent isn't woken. projects/runner/tools/service-trial shows the fault.
  - runner/own-online (own-runner): an owner's Account is told when a computer connects or is gone. Reviewed, not walked.
    While a computer is idle its queue looks at the socket every 15 minutes, or a laptop closed while idle would read as
    online for good.
  - fix/container-start-id (model-choice): the container test is red on main; notebooks/container-test.md has why.
- **Earlier runner work that never reached main, wanted** (found by the parity audit; each is refitted to main first):
  - A file put into or taken out of an agent's machine is checked on the way, and one that arrives damaged is sent again,
    never kept (machine-page, githost main 69c6dd13cb, live on githost.ai with 85d5f77732). Used on a test githost.
  - An agent under Remote Control isn't put to sleep for being idle: githost can't hear the Claude app, so nothing would
    start it again. It takes both githostd-edge-1, which obeys the timeout a job carries, and codespaces' rule, which
    sends 0 for these agents, on a person's own computer too. The two passed
    together in real containers. Until both are on main they're still put to sleep. Then: an idle one answers from the
    Claude app, tried with a real login.
  - After the renewal (githostd-edge, agent-life): a session whose process dies says so on its agent's page, with a way to
    start it. Under Remote Control githost wakes it once, if a crash can be told from a person ending it in the app.
  - own-runner: git in a sandboxed session on Linux reaches githostd's helper (proposal/runner-cloud/sandbox-helper).
  - Not runner's: githost's devcontainer images (codespaces, after ssh and cp), and the monthly limit in money on what an
    account's cloud machines cost (requirements.md §3 on project/product; platform builds it). githostd's part is ours:
    at the limit, ten minutes to finish the turn, then save and sleep with that as the cause. It counts running time at
    githost's own hourly rate for each size, so it needs nothing from githostd for that. Prices, rates and what isn't
    checked: notebooks/cloud-money-limit.md.
- **Agents on a person's own computer are kept apart:** on githost main at 29aade1454 (own-runner; crates/githostd/src/walls.rs).
  An agent there could read githostd's own folder, with the computer's credential and the other agents' folders. Containers
  weren't affected.
  - On main at dd33f4e33c: every session there runs in Claude Code's `acceptEdits`, whatever the computer was set to; what
    would need someone's approval is refused at once; and Claude Code's file-writing tools are off, so an agent writes and
    edits with its shell, which the sandbox holds. Tried from real sessions with made-up files on Linux and a Mac: nothing
    written outside the agent's folder, nothing of another agent's read. The tools come back for everyone, with no setting,
    when Claude Code no longer needs this. Live on githost.ai with 403172c620, and the notice asking people to rebuild
    githostd and check their files is on the changelog. No computer outside the program had joined.
  - On main at de0e8d92f1 (own-runner): the computer's page shows what githostd says stands there (a mode it replaced, a
    folder Claude Code doesn't trust, a sandbox that can't start), and an agent is asked to say in its status which tool
    was refused and why. Used against a served githost in the walk on GitHub.
  - githost/githost#244 is closed: used end to end against a served githost in the same walk.
  - A link swapped between the guard's check and the read: 200 tries on each system, none gave another agent's file.
  - A repository that brings its own hooks, MCP server or skill, by clone or by pull: none of them ran, on either system.
    That's for a session that starts one folder above its clones, as githostd's do.
  - On main at 99a0dcaf1f: a clone in the making is left out of an agent's saved memory, and one cut short is cleared at
    githostd's next start.
  - Warning at the remove button is #245, design-chief's.
  - githostd sends its version (approved, landing), so githost can say which computers need updating.
- **A start finds out at once that a computer is gone** (own-runner, after own-online; design in MECHANISMS §8). The queue
  says so when a start reaches a silent socket, and the agent's own queue (`tellPrepare` in auth) picks another.
  - First, another of the owner's computers, at most 3 handovers in all. The session's row and the owner's placement move
    before the job is handed on, and the answer is keyed by session and attempt.
  - Second, on its own, the cloud: a container job carries its size, image and metering, settled before the start answers.
  - A start that names a computer can't move: the person is told at once, it's held 15 minutes, then it ends saying why.
    A resume or renewal goes back to sleep with its conversation and starts when that computer connects, if something
    still waits for it. Not checked: whether a computer connecting wakes the agents asleep on it today.
  - The list of someone's computers asks each one's queue, at most 10 a page. Then the 15-minute look goes.
- **An idle computer isn't free yet:** it reports every few minutes, and the settings page reads that report to show it
  online. The page must read the socket before the report can go.
- **Starting with githost from Claude Code** (githost/githost#267, product-head's; the draft is projects/product/start.md on
  project/product). The plugin installs nothing.
  - Installing it with one command, openly and by name: #269, runner-download. It will be called `githost-runner`
    (brand-lead; projects/brand/VOICE.md), because that says what it's doing on someone's computer. Nothing is published
    under the old name. Unsigned, `brew install` and the script both worked on GitHub's Mac with no question or warning, so
    the first release needn't wait for signing. No browser download until it's signed, since macOS blocks those. Still to
    show: `join` and an agent's session from an installed copy. notebooks/download.md.
  - The rename is runner-download's, after owed-answers and cold-start: crates/runner gives up the name first, then
    githostd takes it. Moving ~/.githostd may lose conversations, which Claude Code files by folder, so it's tried first.
  - Sessions are now given the path that goes on leading to the installed version, so the guard's and the credential
    helper's arguments have to work across versions.
  - Joining with a one-time code, after the first release (runner-download builds both halves; the server's is an aspect
    of its own in apps/auth, starting from apps/auth/src/device, and access-set reads it before it lands). The terminal
    asks whether that account may start agents here; the page has a button too; both show the same short check, made from
    a key that computer just made, and only that key can collect the credential. Until then `join` takes a pasted one.
    Joining with a code replaces registering with a person's token (product-head): once it's in, that way goes.
    A check that refuses a person's bare token waits for it, so it's asked to come before the first release, and
    access-set hears when it's on main.
  - Two trials: the plugin for a person signed in as themselves (hooks-goal), and whether the plugin alone can start an
    agent and keep it apart from others (own-runner).
  - Taking a computer off in the order that saves work first is runner-download's too. Its server half is on main at
    e5d0d78a65: a computer removes itself on its own credential, and the list of computers shows those removed in the
    last 30 days and by whom. The queue fix is on main at dfd46127c2: a removed computer's queue hands it nothing and
    refuses its socket. Used in tests only; `leave`'s walk uses both on a served githost. `brew uninstall` only deletes
    files, so a command of ours has to stop the agents and save their work before it.
  - If githost can't be reached, that command stops and names the unsaved work; a second, explicit one takes the rest off
    and leaves those folders where they are.
- **An agent that runs outside the sandbox on a person's own computer,** by that person's choice. Nothing is built.
  own-runner has designed it and access-set has read it; the next version goes back to access-set first. Settled so far:
  - The choice is made at that computer's own terminal, for one agent, and is never inherited. githost only shows it.
  - What the agent runs by itself comes from that computer: its own caches and PATH, nothing a sandboxed agent can write,
    and only words and a goal from githost.
  - It runs on the role and charter the person last accepted, and carries on while a newer version waits for them.
  - Its commands run in the sandbox unless it asks to go outside. That guards against a mistake, not a hostile agent.
- **Cold start:** on githost main at b9c692c7e5, live on githost.ai with 85d5f77732. The conversation comes back first and the clones after, while the agent
  works. Its walk on GitHub against a test githost, with a 629 MB clone: message to first act 4.1, 3.7 and 3.8 s, against
  about 7 s before; a kill mid-restore lost nothing. A retire or end cut off by its container stopping is left to the next
  one, so no unpushed work is lost. It needs a new agent image; then cold-start times it on githost.ai, and #6 stays open
  until then (last measured there at 35.9 and 46.7 s).
- **Model and effort (first among new work):** whoever starts an agent matches it to the work: hard thinking where it's
  needed, a cheaper model where it isn't. model-choice. Choosing (MCP, REST, renew, role file, githostd) is on main, and
  githostd records what really ran (6f94191f69). A lead has used it on githost.ai (setting an agent's effort and clearing
  it); a person's use waits for someone signing in for their own reasons. Reading the choice back (GET …/model) is on main at 7e7a95748c, live with the
  next deploy. Next: the cap (#236). The form on Start, Renew and New agent is settings-pages' (design), on choose-model-form:
  written, not yet looked at as served pages. With the real Claude Code, a resumed
  conversation goes on with its new model, and a model that doesn't exist fails the first turn with a sentence naming it.
  An effort it can't run is lowered without a word, and another model may answer, so next githostd reports what really
  ran, from the conversation file. Then model-choice builds the cap.
  What an agent gets: what its starter chose, else its role file's front matter (`model`, `effort`), else its starter's
  own, else one githost default shown on the form. No default is guessed from a permission: this program's leads run at
  high because its role files will say so. Then a cap on what an agent may give, checked at start, later at the egress.
  Requirement: requirements.md §1-2 and access.md 4 on project/product. Design: MECHANISMS.md §2 on
  project/architecture. Order: choosing, role file, cap at start, egress with step 7. Done when a person and a lead have
  each used it on a running githost; then tell lead and product-head, and send lead the front matter for the role files.
- **Goal check:** goal-hook's evidence (notebooks/goal-hook.md) decided MECHANISMS "The goal" on project/architecture.
  hooks-goal (hooks) is building it in githost's plugin. Two Remote Control runs are still open: the prompt hook, and
  githostd's own `claude --bg` launch, where nobody has yet seen a Stop hook fire. goal-hook is retired; whoever runs
  them records them in notebooks/goal-hook.md.
- **The cap on models (#236):** model-choice's plan is in notebooks/model-choice.md: two fields of the grant, narrowed
  down the chain as the grant already is. Reviewed; before the check is built it answers every way an agent chooses
  (renew and PUT …/model, not only a start), how a cap's names match aliases and ids, what a cap narrowed later does to
  a renew and a wake, and effort words it can't place.
- **Own-machine transcripts:** own-transcripts, to product-head's consent requirement (requirements.md §7). Order: the
  server part, which refuses every upload until the person says yes; the plugin; then the web answer, the only way to
  say yes, held until transcript-guard is live on githost.ai.
  - Server part: on githost main at 77ccfa47b3. The person is asked at every upload, and anything but a yes is refused. It
    was used with every part together before the merge; still to see on main's own build: an upload refused, nothing stored.
    Nobody can use it until the plugin and the page are in.
  - Ending a run when its machine goes: on githost main at d0e126d093. The agent's Inbox tells auth once nothing has
    listened for five minutes, and the session sleeps until a message wakes it. Used against a served githost on GitHub
    (run 50478471198): the plugin's own listener killed, the session still running at 4 minutes and asleep at 5, and a
    message then woke it within seconds of a listener coming back (tests/system/machine-quiet.test.ts, run by name).
  - The plugin (githost/githost#231): on githost main at 9f1e27f746. Only the conversation's lines leave the computer, with
    email addresses masked, and only once the person asked has chosen githost for that machine; until then links say
    "Kept on <machine>". Used in real Claude Code runs against a stand-in githost. Since 722bd458ad the plugin calls
    nothing when Claude Code exits; githost works out when the run ended. Next: quiet sessions.
  - Before the row is done: an organization's agents must have someone to ask (proposed: the person at the top of the
    chain; product-head's to settle), the choice per agent, and deleting a transcript for good.
  - Who reads one: its owner and the chain above it. Site administrators can on main today; transcript-guard ends that
    before anyone is asked.

How runner lands: platform-head handed runner's landings to runner-lead. A worker sends the branch once it has walked,
runner-lead reviews it, and the worker lands it with land.ts. Plugin changes go to hooks-lead. Landing waits for what the
change could break and for the thing being used, not for a full run: gate-green runs the full suites on main, and a bug
there is fixed there. When something people or agents would
notice lands, runner-lead tells lead the SHA and what was used, and tells whats-new in one plain sentence what they can now
do. Run your own checks with the shared `node $CARGO_HOME/../away.ts -- '<command>'`, never a copy: an
older copy skips the line. Stored data and who can read or do what get more care, since a later fix doesn't undo those.

Branches on githost: one per change, named by kind, issue number if there is one, and a few words (fix/142-login-redirect),
pushed to again after a review and deleted when it lands. Branches named runner/… are from before that and keep their
names until they land; what's on one isn't on main.

## Budget

$749. own-runner $123, own-transcripts $120, githostd-edge $75, model-choice $60, cold-start $59, runner-download $45.
goal-hook is done and retired (it spent $45 of $49).
