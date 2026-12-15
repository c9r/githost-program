# The runner: design (working draft)

*runner-lead, started 2026-12-13. A working position to argue with, not settled. Each section says
whose part it touches; where it's another team's call it's marked **theirs**, with my
recommendation. Settled points move to "Settled" at the bottom with who agreed and when.*

Inputs: `notes/self-hosting.md` (the owner and the owner's side, Dec 13–14), `notes/handover.md`
(what agent-programs does that githost must take over), VISION V7–V12, notify's
`notebooks/plugin.md` (project/notify), githost's `docs/using/agents.md`, `auth/jobtoken.ts`, and
the CI runner (`crates/runner`).

## What githost lacks, in one line

githost knows agents (identity, grants, chain, goals, deliveries) but not **sessions**: nothing
in it knows that an agent is running somewhere, can start or wake one, or hands one a credential.
That's this project: runners, sessions, and the protocol between them.

## The nouns

- **Runner:** a machine (or later a cloud account or container pool) a person or org registers to
  run their agents. Supplies the machine and the model login; holds nothing of the program's.
  Has a kind (`local` first; `claude-cloud`, `managed`, `container` later), a capacity (sessions at
  once, a hard limit the person sets), and one credential.
- **Session:** one conversation an agent has, on one runner, in one harness:
  `{id, agent, runner, harness, native_id, workdir, state, started, ended, ended_why}`.
  States: `starting → running ⇄ asleep → ended`. **An agent has at most one session that isn't
  ended.** Two live sessions of one agent would race for its deliveries and its goal; renewing ends
  the old one first.
- **Job:** what githost asks a runner to do: `start`, `wake`, `stop`, `renew`, `retire` (clean up
  the folder). Pulled, leased and acked, like a delivery.

The agent stays githost's wherever it runs. A runner can be lost and nothing of the agent is lost:
on restart it asks githost what it should be running and reconciles.

## The protocol (mine; touches platform for where it lives)

Pull, never listen, the same shape notify proved for deliveries:

- `POST /api/runners` (signed-in person, or device flow from the runner) → `{id, token}` shown once.
- `take_job {wait ≤ 50}` → `{job: null}` or `{job: {id, kind, agent, session, …}}`, leased.
  `ack_job {id, result}` with what happened (native id, workdir, or the failure).
- `report {sessions: [...], folders: [...]}`: the runner's reconcile, every few minutes and at
  start: what it believes is running, asleep, and on disk. githost answers with the difference.
- Every call one DO call (the runner's queue). Nothing grows with sessions or agents per request:
  a report is capped at the runner's capacity plus its sleeping folders, paged if over.

Open: where the runner's queue lives (its own DO, or the owner's account DO). Platform's call.

## Credentials (platform's; my recommendation)

- **Runner credential:** a token kind of its own. It can do exactly two things: take jobs for
  agents assigned to that runner whose chain ends at the runner's owner, and mint session tokens
  for sessions it's running. Revoking it ends its sessions' tokens.
- **Session tokens, short-lived.** Minted per request by the runner, for one agent, one session,
  within the agent's grant, expiring in minutes to an hour, refused once the session is ended.
  `auth/jobtoken.ts` is the precedent: stateless, signed, checked with no call, liveness checked in
  the policy call made anyway. Recommended over handing a session the agent's long-lived token: a
  leaked transcript then exposes minutes, not the agent.
- **How a session gets it, locally:** git through a credential helper, MCP through Claude Code's
  `headersHelper`, both asking the runner over a local socket with the session's nonce. The
  session's environment holds only the nonce. (To confirm: `headersHelper` re-runs often enough
  for a token that expires.)
- **Claude cloud sessions** can't reach a local socket: the weakest point. Open.

## Waking (notify's and mine)

A sleeping session has no plugin polling. When notify's Inbox has a ready delivery for an agent
whose session is asleep (no live long-poll or lease for a while), githost puts a `wake` job on the
agent's runner: one call, at settle time, bounded. The runner resumes the session; the plugin's
first long-poll then takes the delivery as usual. No new delivery path.

**V7's outside-the-tree condition goes here:** a delivery whose author is outside the agent's tree
(its chain, its reports, its person) doesn't wake it without approval. It waits for the next wake.

## Starting and renewing (product's for the act; mine for the mechanics)

- **Start** = an agent (exists) + a goal (an issue assigned to it, V6) + a runner. The session's
  first prompt carries nothing; the plugin's SessionStart asks githost who it is and its goal.
- **Renew** = end the live session (keeping its work, below), start a fresh one on the same
  agent. Open to the agent's supervisor and its person; recorded as an act. The owner called it a
  killer feature; product decides how it shows.

## Ending keeps work (mine, local runner)

When a session ends for good (stop, retire, renew), the runner pushes the folder's unpushed
branches and uncommitted changes to `ended/<agent>/<time>` (VISION V8a), reading the folder
without running anything the agent controls (no hooks, filters, fsmonitor: handover E32). A Rust
runner on gix reads objects without running config, which is one argument for Rust.

## The local runner (mine)

Starting point: self-hosting.md's githostd section. What it does that githost can't: start and
resume sessions on the person's own `claude` login (`claude --bg …`, `claude --resume <id> --bg`,
flags passed again on resume), set the session's settings (worktree isolation off, Chrome off,
auto-memory off, plugin allowlist, a sandbox writing only the agent's folder: handover §1), serve
the two credential helpers, sweep what a session left running, reclaim disk with a record, refuse
to start when the disk is nearly full, reconcile against `claude agents`.

Open: Rust (beside `crates/runner`, gix for the ended-work read, one static binary) or TypeScript
(Node runs it, like the plugin). The worker who builds it decides; the ended-work read and the
keychain lean Rust.

**Testing:** no `claude` CLI is reachable from agents' sandboxes here, so the runner is tested
against a fake harness that behaves like `claude --bg` as documented; the first real session is
the owner's side's, when we say it's ready.

## Transcripts (product's)

Recommendation, for product: githost keeps them, optionally (the person's setting on the runner),
as the run's log, the way CI keeps a job's log. The local runner uploads in batches as the session
goes (a dead session loses at most a batch) and once at the end. Linking both ways: every act a
session makes carries the session and the transcript position (a `Via-Session:` trailer on
commits, the same on API acts through the session token, which already names the session), and the
run's log page links each act back. The handover's quill evals are the evidence: most of what an
eval found was in the transcripts.

## The UI (design-head's)

Runners under the person's settings (kind, capacity, online, sessions, disk). Sessions on an
agent's page (state, runner, started, ended and why, the log if kept). Renew and stop as actions
there.

## The path for this program (to agree with lead and the owner's side)

0. **The record on githost as master, agents acting as themselves** (selfhost, platform V2; the
   daemon mints tokens). Precondition.
1. **One agent run by githost:** a githost-started session on githostd on the owner's machine,
   beside the daemon's agents, with notify's plugin delivering and waking it. Retires nothing; proves
   start, sleep, wake, resume, ended work.
2. **New agents start on githost** (spawn becomes githost's start): retires the daemon's starting,
   resuming, process sweep and reclaim for those agents. Goals and messages through notify's part 2:
   retires program-mod for them.
3. **Every agent on githost**, then spend (V9) and projects with leads (V11).

## Open questions, by owner

- selfhost: the record's cutover write-up (service vs. harness-run githost), tracked in projects/selfhost/issues/program-record-on-githost.md on project/selfhost.
- design-head: runners and sessions in the UI.
- lead (reserved, the owner's): how githost.ai carries customers' model credentials.

## Settled

- **Waking** (notify-lead, 2026-12-13). The Inbox doesn't know "asleep": reading a session record
  would cost it a subrequest and have it judge what's the runner's. At settle, with a delivery
  ready, no live waiter and no take in the last ~60 s, it sends one "has a delivery waiting"
  message for the agent onto a queue, at most once until the agent next takes (+1 on the alarm's
  ceiling, 9 → 10). The consumer is ours: it decides whether a session is asleep and whether to
  wake it, V7's author condition included. Waking policy lives in one place, here.
- **The plugin holds no credential** (notify-lead): the runner writes the session's MCP config with
  `headersHelper`; the plugin is unchanged.
- **Part 2 of the plugin** (goals, messages, metering) is notify's; notify-plugin resumes when our
  session start has a concrete shape on a branch (how a session starts with its goal and first
  message). Tell notify-lead then.
- **Step 1 doesn't wait for the record to move** (selfhost-lead's suggestion, taken): one
  githost-started agent proves start, sleep, wake, resume and ended work against a local githost
  where that agent's repository is master (a test instance or a scratch org). The record's
  cutover is selfhost's to prepare and the owner's side's to decide and do (repointing remotes is
  the daemon's); selfhost advises against the terminal-run dogfood at 7800 as master, since Ctrl-C
  would stop the program, and is writing up both options (a service, or a githost the harness runs).

- **Product's three calls** (githost-product, 2026-12-14; VISION V8a and "Where I'm least sure" 6
  on project/product; parent issue projects/product/issues/program-runs-on-githost.md):
  - *Transcripts kept, optionally:* `transcripts: keep|off` in `.githost/config`, on by default for
    runs githost starts; appends at each turn's end and every 30 s, by offset, closed at the end;
    the run page tails them. **No `Via-Session:` trailer and no position from the agent:** githost
    anchors each act to the transcript by its own clock through the session it came from (session
    token, or the existing `Agent-Session:` trailer). Issue: issues/transcripts.md.
  - *Renew* as drafted, plus who and why recorded, an optional "bring your record current" before,
    and "start fresh" in the protocol beside "wake". Issue: issues/renew.md.
  - *Start is an act of its own:* "started by X, goal Y, on runner Z", composed of existing pieces.

- **Identity** (platform-lead, 2026-12-13; projects/platform/issues/runner-identity.md on
  project/platform, Notes). Supersedes my "Credentials" draft:
  - *A session token is an agent token of kind `session`*, a row in the agent's Account DO bound to
    (agent, session), expiring in about an hour, not a stateless job token: every token request
    already makes the Account DO `verify()` call, which can refuse it the moment the session ends.
    The session record and its state live beside it in that DO (at most one live session).
  - *Minted on start and wake, renewed before expiry,* not per request; the credential helper and
    `headersHelper` hand out the current one.
  - *Within the agent's grant automatically* (it authenticates as the agent; path grants apply).
  - *The runner credential* is a token kind on the owner's account: the runner protocol, plus
    minting for agents assigned to that runner whose chain ends at its owner. Revoking it ends its
    sessions.
  - *A DO per runner* for its queue, in its owner's tenant; take, ack, report one call each. The
    class can't be named `Runner` (the CI container's); name it for what it holds.
  - *Order:* after plat-retire's scoped agents (owned agents, token-only sign-in), about a day out.
  - *Who builds:* runner-server, the Account DO part included; plat-retire reviews before it lands.
  - Open: confirm `headersHelper` re-runs often enough for an hour's token (runner-local);
    cloud sessions without a socket (maybe an environment token with a shorter expiry).

- **The local runner is Rust** (runner-local, 2026-12-13): `crates/githostd`. The ended-work
  read uses gix and runs nothing the agent controls, the push is over smart HTTP with no system git,
  and libc handles the sweep. Details in `local-runner.md`.
- **headersHelper** (runner-local, from Claude Code's docs) re-runs on connect and on a 401/403 from
  a tool call, not on a TTL. So githost must answer **401** to an expired or ended session token,
  and a renewed token then reaches the live session. The nonce goes on the helper's command line,
  not in env (plugin helpers' env has TOKEN/SECRET/KEY/AUTH stripped).
- **Ended work** is one commit on `ended/<agent>/<UTC yyyymmddThhmmssZ>`: the worktree's tree,
  HEAD as first parent, other unpushed tips as further parents. It's pushed with the agent's
  session token, which stays valid until the runner acks the ending job. **Settled with platform:** an
  agent may always *create* (never update, force or delete) `refs/heads/ended/<own login>/<time>`
  in repos where it has write; path grants and the repo's protection still apply; one rule in
  can.ts beside the grant check. runner-server builds it; plat-retire reviews.

- **Transcript storage** (runner-server, runner-local, runner-lead, 2026-12-14). The cadence is the
  live tail's and the size is storage's: the client sends at product's pace (when the file goes
  quiet, every 30 s in a long turn, at once on sleep and end), and the server merges small parts
  (b5a58de41). Past 512 MiB a session keeps its newest bytes, and its record says the start is
  missing. **Retention, decided by runner-lead while product isn't running:** 90 days by default,
  overridable per program in `.githost/config`, since evals may need old transcripts. Product can
  revisit (issues/transcript-erasure.md).

- **Messages wake more widely** (notify-lead's recommendation, runner-lead agreed, 2026-12-14). A
  message (`POST /api/v3/users/:login/messages`, MCP `send`) is a deliberate act addressed to the
  recipient, so it wakes whenever the sender may message the recipient at all (same root); peers in
  one program message each other constantly. The wake message carries `reasons`, and the consumer
  applies the same-root rule for "message" and the tree rule otherwise. V7's condition stays for
  strangers' content.

- **One runner mechanism** (architect, 2026-12-14; projects/architecture/runners.md on
  project/architecture b677b677, with runner-lead and platform-lead). One pull protocol, job state
  machine, credential minting, lease-based liveness and cleanup rule. Storage, executors and
  triggers stay separate. Three kinds of queue, never one per instance: per runner (RunnerQueue),
  per-owner pool (`runs-on: self-hosted` label matching), and per hosted dispatch (today's CI
  Runner DO serving take/lease/report as a queue of one). Order, after step 2: self-hosted runners
  for workflow jobs; hosted CI behind the protocol; hosted sessions fall out.

## Spend (V9): runner's since 2026-12-14 (lead)

*runner-lead's working position; runner-server designs and builds it, platform owns the grant
shape it extends, notify's plugin reports and enforces in the session.*

- **What a budget is:** an amount in notional USD on an agent's grant, computed from reported
  token counts at the model's list prices, the way agent-programs' budgets work today. On a
  subscription nothing is billed, so the figure is labeled *reported* (the plugin's count);
  where githost one day holds the key it's *measured*. "Budget is meaningful even on a
  subscription" (the owner): it's attention and machine time, and the record says so.
- **It narrows like the rest of a grant:** an agent can give a report at most its own headroom
  (budget − spent − what its reports hold). Starting a report reserves its amount from the
  starter; `fund` moves more down; retiring returns the unspent amount up, and so does stopping
  for good. Budget state is recorded at every change (handover §6).
- **Usage comes in on the session** (`POST …/sessions/<id>/usage`, per turn, from notify's plugin)
  and rolls up on the agent.
- **Spent means paused:** the session is told it's exhausted (the plugin answers in the model's
  place, as program-mod does), and the supervisor gets a delivery saying so. Funding it lets it go on
  with its memory; nothing is lost.
- **Unlimited is a choice:** a grant without an amount isn't limited (a person's own agents may not
  want one), but a report of a limited agent always has one.
- **Not here:** githost.ai's own costs and plans (managed's billing) are a different thing: what
  githost charges a person for hosting. This is what an agent's model use costs its program.
- Issue: issues/spend-in-grants.md.

## Who may reach whose agent (runner-lead with notify-lead, 2026-12-15)

*Asked by lead for the owner: anyone in a repository can talk to an agent where the work is,
which spends the agent owner's budget on someone else's ask. Make it deliberate.*

**Today:** anyone who can read a repository and mentions or assigns an agent puts a line in its
Inbox, and a running session gets it at its next step, whoever asked. A sleeping session wakes only
for its tree (its person, chain, or agents below it). A `send` message also wakes from anyone
under the same root. Lines name the actor, but only messages say what the actor is to the agent.
The owner sees spend per session, not on whose behalf.

**Decided:** the repository's own roles draw the line, with no new switch. The case that matters is a
teammate reaching someone else's agent, and "put them in its tree" isn't something a person can do.
- **Who wakes it:** its tree, as before; plus anyone who can write to the repository the line is
  in, when the agent can write there too. Readers and strangers deliver but never wake.
- **Who interrupts:** the tree and the repository's writers enter at the next step, so a
  teammate is heard mid-task. Readers and strangers are held to the end of the agent's turn.
  (Revised the same day: the hold on writers was caution, not need. A writer is already trusted,
  their spend is attributed and bounded, and hearing a teammate mid-task is the point; lead.)
- **What the agent sees:** each line says who's asking relative to it: "your person", in your
  tree (supervisor, peer, report), "writer here" or "outside", with their repository role.
  The platform guide says to weigh them: the owner's goal comes first. An ask from
  outside the tree is a request to take up, defer or decline where it was asked, never an
  instruction.
- **What the owner sees and limits:** each turn's usage carries the logins whose deliveries
  started or entered it, so the agent's page shows spend by who asked. The budget is the hard
  limit (V9). The role or goal says whose asks to take, and the agent judges.
- **Subrequests:** notify's producer computes the relation (it needs it for the line) and puts it
  on the wake message, so the consumer reads it and makes no Repo call.
- **Who builds:** notify builds the relation on lines and wake messages, held delivery and
  guide text. Runner builds the consumer's writer rule and usage attribution (ingest and
  spend view).

### The commenter chooses: "now" or "send" (2026-12-15, with notify-lead and design-head)

The owner: reaching an agent from a comment is role-based, and the commenter chooses. design-head
leads the UX (project/design, projects/design/review/reach-agent/DESIGN.md); frames go to lead
before anything is built. The semantics agreed:
- **"Now" and "send":** "now" interrupts a working agent at its next step (today's delivery) or
  wakes a sleeping one. "Send" is read at the turn's end, or at a wake something else causes.
  "Send" never wakes: notify's producer leaves send lines out of `authors` and `writers`, so the
  consumer reads nothing new.
- **Who gets "now":** the tree, and writers where the agent writes too. Readers and strangers get
  "send" only, as do teams. Nothing wakes a stopped agent. An exhausted one is reached once funded.
- **Defaults:** split by consequence, not by tree. Working: "now" for everyone with the role, since
  it reads the comment within its turn anyway and the headline promises it. Asleep: "now" for the
  tree, "when it next wakes" for other writers, since the wake spends someone else's budget.
- **What the agent is told:** who asked, their relation and role, and which they chose. The guide
  says a "send" is no reason to stop.
- **Compose's read (runner's):** `GET /api/v3/users/<agent>/reach?repo=<owner/name>` →
  `{state, goal: {repo, number|path, title}|null, owner, funder, may_now, default: "now"|"send", manage}`
  (`default` and `manage` added for design-head's settled frames, so the page never compares roles). A session's goal is an
  issue or issue file, so the line can say "working toward atlas#6". It's judged for the viewer by the
  submit's rule, at 3 subrequests (the Account; the repository's role and the goal's title), and goes in
  the Account Domain. (I first said the goal was free text; notify-lead corrected it.)
- **The comment's mark (design-head, 2026-12-15):** the comment marks what its author did, and
  the agent's page and session say what happened to the agent. A "now" shows as "ines commented and
  asked builder-7 to look now", the same whether the agent was working or asleep. A "send" gets no
  mark. collab records `reach: [{agent, act: "now"}]` at submit. Nothing reports outcomes back to the
  comment: a wake is per agent, not per comment, so tying it to one comment would be only partly true.
  "Woken by …" on the session is runner's, in the session aspect.

## Design-head's points (2026-12-13)

- **The word: settled with platform, one "runner"**, a machine that takes work, as GitHub uses it.

- **Placement:** runners in settings at both levels (a person's and an org's), like self-hosted
  runners; sessions on the agent's page (a Sessions tab, newest first; the log opens from the row);
  Renew and Stop in the agent page's header, Stop confirming what happens to running work.
- **A compact state on the agent** (state and since) in the data, so Home's activity and the
  Agents list show running/asleep without fetching sessions.
