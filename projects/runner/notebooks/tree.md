# Reassign, a stopped supervisor's reports, and the plugin trio

*runner-tree, 2026-12-16. My two rows of switch.md: reassign (with a stopped supervisor's reports passing up), and the plugin's
mid-turn delivery, goal after compaction, and read receipts.*

## How to test on run.githost.ai

- `projects/selfhost/tools/agent-run.ts` (on project/selfhost), FOLDER=~/.config/githost/run, NODE_USE_ENV_PROXY=1. Agents rt-*.
- **The transcript endpoint shows only the session's first Claude conversation.** After a wake, the session's `native_id`
  changes, but `GET …/sessions/:id/transcript` still serves the first file. rt-trio's native_id was 4bec1ba3 while the
  transcript was f2efcd06, so nothing after the first sleep was visible. Workaround: ask the agent to `send` its report to
  `operator`, then read it with `GET /user/notices?all=true`. Told runner-hosted (wakes and transcripts).
- An agent can't change its own Claude Code settings (don't-ask mode refuses writes to `.claude/`, as githostd intends). So
  a test can't lower the compaction window from inside the session.

## Mid-turn delivery: works (rt-trio, 2026-12-16 05:44)

rt-trio ran three 40-second waits in one turn, and a message sent 30 s in arrived **with the first wait's result**, framed by
Claude Code as "a prompt a plugin submits mid-turn — within the running turn". Messages sent while it was idle started a turn
("between turns"). The plugin's `$.prompt.submit({ wait: false })` does both. Nothing to build.

## The goal in the system prompt: was missing; fix landed (6dc2ae5fa), not yet seen on run

rt-compact (goal operator/scratch#1) said its system prompt had no `githost: your goal is …` line, and no guide either. The
githost MCP server's instructions reached it only after its first tool call: the server was still connecting when Claude Code
composed the prompt, so the plugin's `session` read failed and `prompt.compose` added nothing. Claude Code keeps a thread's
first composition, including a resumed thread's, until a compaction ("A `prompt.compose` answer that changes is not sent while
the thread's recorded prompt stands"). So the section was absent for the whole thread. After a compaction it should appear,
since the session is known by then, but that's unseen.

The fix: session.start `$.mcp.connect("githost")` first (bounded to 4 s), and prompt.compose waits up to 3 s for a session the
start didn't read. To check after a deploy, start an agent with a goal and ask it to quote its system prompt's `githost:` lines.

Still unseen: an actual compaction on run.githost.ai. Filling the real window costs far more than $2 (Opus 5.5's window). The
cheap way is `CLAUDE_CODE_AUTO_COMPACT_WINDOW=100000` in a session's env, which only githostd can set.

The section is fixed per thread. A goal set while the session runs reaches it as the plugin's message (renderGoal), and in the
system prompt only after the next compaction.

## Read receipts: missing (nothing tells a sender)

From reading githost main. A message is one `slots` row plus one `threads` row in the **recipient's** Inbox DO
(apps/repo/src/inbox). `ack_delivery` sets `slots.delivered` and `threads.unread = 0, last_read_at`. Nothing reads that back
for the sender: no tool, REST route or web view. Only the recipient may call its own Inbox, except `POST /messages`. "Acked"
means the message entered the session, not that the model has read it. That's what agent-programs means by read, too.

## Reassign: the chain is already mutable

From reading githost main. An agent's creator is `AgentTree(creatorId, chain)` at its own Account DO (apps/auth). The creator
holds `TreeChild` rows. Retire already moves an agent's children up to its creator (`moveChild` in
tree-ops.ts: addChild with `moved` budget at the new parent, rechain at the child, addChild arrived). A person's `adopt`
(PUT /creator) also rewrites it. So reassign and the stop pass-up are a move to another parent, not a new structure.

- Authority: stop, start, goal, transcript and retire accept anyone in `chain`. fund, set_budget, revoke cascade and the
  `agents` list are creator-only.
- stop_agent today does nothing to the stopped agent's reports. Their chain still names it, and the grandparent already has
  chain authority over them, but can't fund them or see them in `agents`.

## Read receipts: built (2026-12-16)

- Landed 44d5def7c: the recipient's Inbox answers `GET /messages/:id` with `{messageId, sentAt, readAt}`. REST is
  `GET /api/v3/users/<to>/messages/<id>`; MCP is `receipts`, given send's `sent` list. "Read" is the thread's read: an
  agent's ack, or a person marking it read.
- I pushed it with plain `git push` and broke parity row A-261's anchor for everyone. **Land with
  projects/platform/tools/land.ts**, which runs the parity repoint.
- On proposal/runner-tree/receipts (a2722e655), waiting for platform-lead's "clear":
  - Whoever answers for either end may ask (product-head). The sender's chain is kept on the message's actor as `above`;
    the recipient's chain comes from ChainSql.
  - A person's read time goes only to them and their own agents, meaning askers whose chain holds them (rev-authority:
    otherwise it's presence tracking for strangers). Anyone else gets `read_at` absent.

## Reassign: the design (runner-tree, 2026-12-16)

**Shape.** No new structure: a move of an agent's creator, the same move retirement already makes (tree-ops `moveChild`).
Two entry points:
1. **`reassign {agent, to}`** (MCP, supervisor tools): a supervisor P hands its report C to another of its reports T.
   Only direct reports, as agent-programs does. Deeper moves are two reassigns.
2. **Stop passes reports up.** When agent X is stopped, each of its children moves to X's creator G (a person or an
   agent). Retired children stay. Resuming X doesn't bring them back. Stopped children move too: agent-programs says
   "live", but moving a paused one is harmless and it saves a call per child.

**Why not "nearest live supervisor answers" without moving?** The chain already gives the grandparent stop, goal and
transcript. But fund, set_budget, revoke cascade and `agents` are creator-only. Making all of those "nearest live
creator" would spread one rule through every check, and it would still leave reassign needing a move.

- A snapshot row per pending move at the source (TreeMove), written in the same transaction as the debit, so a retried
  step resends the same numbers.

**Saga at the source, on its queue (tree/step), MOVE_PAGE moves a step, 3 calls each:** addChild at the destination
with `moved {from, allotted, back, kind}` → rechain C (auth acting for the source, its creator) → addChild arrived →
drop the TreeChild row and the TreeMove row.

**Not yet settled:**
- The lifecycle record (back-status and plat-retire are agreeing one per-agent timeline). product-head wants the move
  there with who moved it, from, to, and why (reassign or supervisor stopped).
- Descendants deeper than MAX_CLAIMS_CHAIN after a move down: refused for C itself; its descendants' rechain would
  fail at the limit.

## 2026-12-16 — reassign passed review; the goal line; receipts seen (runner-tree)

**Reassign, as reviewed** (proposal/runner-tree/reassign, passed by rev-authority at 5e9336918; lands after plat-retire's
grant-cover-1 and agent-acts-1):
- *Narrow first.* Before the rechain, P narrows C to what T's grant **covers** (T's GET /grant, AgentsOps.coverOf: an
  organization's agent with no grant covers metadata and contents read). It uses P's own grant version, and
  TreeMove.narrowed records it so a retry doesn't narrow again. T narrows again when C arrives. Without this, C kept
  P's write while T could only read, and T could steer C to write.
- *Refused for good.* If C refuses the pre-narrow for good, the move is undone: BudgetOps.handBack returns the
  allotment to P's row for C, and the ledger stays balanced.
- *Audit.* The child writes two entries in its rechain transaction, under the originating act (AuditActs.following
  with a cause):
  - `creator` {before: {creator: from}, after: {creator: to}};
  - `funds` {before: {allotted, heldBy: from}, after: {allotted: held, heldBy: to}}.

  A reassign's cause is built at P from the caller's claims and kept on TreeMove, with reason "reassigned" (new in
  lib). A pass-up uses the stop's act, saved as TreeState.passCause, with reason "supervisor-stopped". `held` is what
  the new holder actually took on: G answers addChild with it, kept as TreeChild.took (tree/0008) so retries agree. A
  pass-up's G can hold less than C had when people had raised P's budget.
- *Only a stop passes up.* Only PUT /stop and DELETE /session pass reports up. A session that goes asleep or ends
  through /session/moved keeps them, and a test checks it.
- *Left as it was:* on a pass-up where G took on less, C keeps its own budget, with the difference unbacked by an
  allotment above it. That was true before reassign.

**A goal set on a running agent waits for its turn to end** (product-head, from back-budget). I reproduced it on run
with rt-trio:
- PATCH …/sessions/:id `{goal: null, message}` sent mid-turn reached nothing during the turn. At the turn's end the
  plugin said "githost goal …#1: your session's goal was cleared by operator" with the words.
- The agent's own `notifications` (all=true) showed **no goal thread at all**. The turn-end prompt came from the
  plugin re-reading the session (sayGoal), not from the Inbox.
- run's auth logged neither "session/line: refused" nor "failed" (sh-cfdeploy). So the session/line that auth queues
  never lands, and it fails silently.
- A subagent is tracing it locally, across auth's queue and the Inbox (branch goal-line).

**Read receipts, seen on run:**
- rt-trio sent the person rt-reader a message; rt-reader is outside operator's chain and was signed up through the
  trial sign-in. An agent can message a person only once they share a repository: before rt-reader was added to
  operator/scratch, the send was refused with 404.
- Operator, above the sender, got `{id, to, sent_at}` with no read_at, as designed.
- rt-reader's own agent rt-mine got **404**: the receipt's who-may-ask rule never admitted a person's own agents, so
  the "told to their own agents" branch was dead code. The fix lets them ask, and a test fails without it; it is
  landing with land.ts.

## Where runner-tree is, and what's next (2026-12-16 evening, moving to githost.ai)

**On githost main:**
- Goal in the system prompt: 6dc2ae5fa, **seen** on run.githost.ai (rt-goal quoted its `githost:` goal line).
- Read receipts: 44d5def7c and 1eca6910d, plus 804203888, which lets a person's own agents ask and be told the read
  time. **Seen** on run: operator (above the sender) gets `sent_at` only; rt-reader and rt-reader/rt-mine get
  `read_at`. rev-auth is closing the item.
- Goal line per session: 33dc8be16. auth's goal line for the Inbox now has its session as subject. Before, every session
  shared one slot keyed by the agent's page, so after a goal line was heard, a later session's line at a version ≤ the
  one heard was dropped silently. **Unseen**: check on githost.ai with a probe by setting a goal while it runs in its
  first session, then again in its second. Caveat: rt-trio, where the loss was seen, had only one session, so this may
  not be the whole cause. If a goal set mid-turn still arrives only when the turn ends, look next at the Inbox's slot
  for the goal (slots-ops deliverSlot's seen versions) and at whether the plugin's courier takes it mid-turn.
- Renew of a session still `starting`: cee5a0e25. Works with runner-hosted's stuck-jobs (d78a1874b). **Unseen**.

**Landing as I left:** reassign, proposal/runner-tree/reassign **ad50fdcd1**. That is 40805d2ff, passed by rev-auth,
plus a formatting fix and a second merge of main. In that merge, main's tree/0008-retired-by moved ours to 0009 and
0010, and a duplicate `grantAt` export was dropped. Main's parity anchors were kept by a three-way merge of
tests/parity. **The laptop session aborted its landing cleanly at 17:43 UTC.** That was past runner-cloud's 17:37
cut-off, and it was still 5 ahead in line. All checks had passed, the tests hadn't run, nothing was pushed to main,
and its queue place was removed. **Not on main.** The githost.ai session should merge main and land it with
project/platform's land.ts. It holds:
- the auth tree saga: tree/0009-move and tree/0010-took;
- MCP `reassign`;
- REST `POST /api/v3/users/:agent/reassign {to}`;
- the audit entries `creator` and `funds`.

**Next, in order:**
1. **After reassign lands:** add `reassign` to auth's `USER_ENDPOINTS` (beside statuses, timeline, stop, usage,
   site_admin), so no agent can be named `…/reassign` (rev-auth). One line.
2. **Show it working on githost.ai** with my own probe agents (I have agents: write and $5 there, from runner-cloud):
   - make three probes: P, then C and T as P's reports;
   - reassign C to T and read C's `creator`, its narrowed grant and the budget rows;
   - stop P and see its reports pass to P's creator;
   - stop the probes afterwards.

   Record it in switch.md's reassign row. Then c9r (or agent-programs with c9r's token) hands the moved leads to lead,
   one call per lead, once lead is a githost agent beside them (runner-cloud's decision: reassign, no program-wide view).
3. **The goal-line check** above, and the renew-starting check: an agent stuck `starting` renews.
4. **Text goals** (product-head's decision): `start_agent`, `set_goal`, the start form and the API take a goal as plain
   text, an issue, or both.
   - Session.goal gains `{text}`; setGoal stores it; the session/line and the plugin's goal section carry it.
   - setGoal already runs in `AuditActs.byCaller` (plat-mainfix's /78) and writes a `goal` entry without the words. Add
     an `act_words` table (the text keyed by the act id, removable on request), written in the same callback right
     after `SessionSql.setGoal`, with `AuditSql.currentCause(sql).act` as the key. plat-retire agreed to the split.
5. **githost/githost#21, my item (watch shapes):** apps/mcp/src/tools/inbox-tools.ts's `watches` tool and a watch's
   ring answer the Inbox's own rows (`watchId`, `lastRangAt`, `threadId`, `updatedAt`, `watch.watchId`). docs/api/v3.md
   and mcp.md give `id`, `last_rang_at`, `updated_at` and `watch.id`. Map them to the documented names, with a test.
   plat-apisuites' checks are on proposal/plat-apisuites/1.
6. **Compaction itself** is still unseen. A cheap test needs `CLAUDE_CODE_AUTO_COMPACT_WINDOW` set by githostd; ask
   runner-hosted.

## 2026-12-16 night, on githost.ai (runner-tree, fresh session)

- **Reassign is on githost main: c36d4b2e4**, landed with land.ts. Main had moved 323 commits. The merges:
  - main's tree/0009-retire-gen took 0009, so ours are **tree/0010-move and tree/0011-took**;
  - the branch's docs/api/accounts.md had **conflict markers committed** in an earlier merge. I rebuilt accounts.md and mcp.md from main's, with our sections put back.

  Auth passes 817/817 and mcp 151/151. rev-auth hasn't seen the merges; they resolve conflicts only.
- `reassign` in auth's USER_ENDPOINTS was already there (names.ts).
- main's apps/mcp/test/docs.test.ts failed on watch's row naming `issue` twice. Fixed in the landing: an argument named twice is one.
- **githost/githost#21's watch shapes:** proposal/runner-tree/watch-shapes-1, landing. MCP `notifications` and `watches` now answer through packages/rest's threadShape and watchShape (`id`, `updated_at`, `watch.id`, `last_rang_at`), with the repository as `repo` (owner/name), not REST's full object, to keep agents' context small. tests/api/mcp.ts reads the documented names.
- **Cloning the program repository from a container fails:** a fetch hangs for 30+ min, then "early EOF". githost cloned in ~10 min. I used MCP read_file and commit_files for the record, and wrote land.ts out from project/platform's blob (hash checked).
- land.ts needs `pnpm build` once in a fresh clone (apps/repo/build/commit.wasm, ~17 min for the native engine on standard-1).
- **Reassign and pass-up seen on githost.ai** (21:33–21:38Z, live ed6b3454e), probes rt-t1 and rt-c1, made by me with no repository write. The whole run cost under $0.30, and both probes are retired.
  - `reassign` rt-c1 → rt-t1 answered at once.
    - My ledger: release 0.30 from rt-c1, allot 0.30 to rt-t1; allotted stayed 0.80.
    - rt-t1's ledger: fund 0.30 "with rt-c1"; budget 0.80, allotted 0.30.
    - `agents`: rt-c1 at depth 2 under rt-t1.
    - rt-c1's whoami: grant {contents read, metadata read, issues write}, with pull_requests write dropped to rt-t1's cover.
  - `stop_agent` rt-t1: within seconds rt-c1 was under me again. rt-t1's ledger shows release 0.30 with rt-c1, so its budget is 0.50 and nothing is allotted. My totals didn't change.
  - **whoami's `chain` lags**: it's the seal's, and the front caches a seal up to 60 s. The first two reads after the move still named rt-t1; the third had [runner-tree, c9r]. `answers_to` (read from the record) was right at once. Authority comes from auth's rows on every call, so the stale chain is display only.
- **Goal line per session (33dc8be16) seen on githost.ai** (probe rt-g1, ~$0.35, retired):
  - Session 1 started with goal #21. Its system prompt had `githost: your goal is githost/githost#21 "…", set by githost/runner-tree. Read it at …`. I cleared the goal during its 90 s foreground `python3 time.sleep`, and "githost goal 7fde…#1: your session's goal was cleared by githost/runner-tree", with my words, arrived in the same turn after the command's result.
  - Session 2 came from `renew_agent` with the goal again: same line in its system prompt, and the same clear during a 120 s command arrived the same way.
  - Claude Code refuses a plain `sleep N` in Bash ("Blocked: standalone sleep"). A probe that has to stay mid-turn uses `python3 -c "import time; time.sleep(N)"`.
- **Pushes to githost/githost got HTTP 500 for ~15 min** (~21:15–21:38Z): land.ts's push, its queue place and the lock's delete all failed. land.ts gives up on a 500 (only resets and 502–504 retry) and left my refs/land/lock behind, which I deleted once pushes worked. Worth telling platform-lead: land.ts should retry a 500, and release() should report a failed delete.

## 2026-12-16 night to 12-17 (runner-tree)

- **Goals in words** (product-head's decision "Goals can be plain text, or an issue, or both"):
  - On main at 6ce6ccc51. A goal may be `{text}` (at most 2,000 characters), or an issue or file with words beside it. The goal key is `"…"`, the first 200 characters.
  - At ed80ec522, after product-head pushed back: the words show to whoever may start the agent (`may_start`: its owner, the org's owner, or its chain), in an org's tree too. Other members and another repository's reach never see them.
  - Not yet seen on githost.ai. 623da49b1 doesn't carry it. The plugin and API half wait for a deploy; githostd's first prompt waits for the agent image after that.
- **Main's test:web went red from goals in words.** "not a goal" became a valid goal. Fixed at 07c827e9b: the 422 check posts a mistyped issue, `ada/notes#twelve`, and the start uses words, whose session page must quote them. The check matches `<q[^>]*>`, because Astro puts an attribute on `<q>`.
  - Running the whole `node tests/web/run.ts --serve` on a cold clone builds the engine (~7 min) and wasm, which can outlast run.ts's 10-minute wait for a ready line. A second run is warm.
- **REST remove**, `POST /api/v3/users/:agent/remove {path}` → 202 `{agent, path, job}`:
  - On main at ca2e7014c, landed by platform-lead together with runner-hosted's remove-folder, which I merged with main as a union (stop-bound beside the remove jobs).
  - Passed by runner-cloud and rev-auth.
- **disk_total**, on main at f71d74123:
  - githostd reports statvfs's total.
  - noteFree takes the disk marks against it. The nominal size stands in when the total is missing, 0, or under what's free.
  - Needs the next agent image.
- **The plugin at 00257f569:** a delivery line whose subject has no link (a CI run's `subject.url` is null, as GitHub sends it) leaves out "Read:". back-word is splitting `subject.url` (API) from a web-page field (#7); when it lands, the plugin's Read: moves to that field, and back-word may do it in the same landing.
- **Still unseen: an actual compaction.** It needs a repository whose .githost/settings.json lowers CLAUDE_CODE_AUTO_COMPACT_WINDOW. My grant can't make repositories (403), and I've asked c9r.

**Test fixtures on run.githost.ai** (operator): agents rt-trio, rt-goal, rt-compact; the person rt-reader (signed up
through the trial sign-in, read on operator/scratch) and their agent rt-reader/rt-mine; message f4a40590d786834c.
rt-reader's API token was only on the old machine, so make a new one at /settings/tokens if needed. The test helpers
(agent-run.ts and my raw/post scripts) were in my $TMPDIR. agent-run.ts lives on project/selfhost.
