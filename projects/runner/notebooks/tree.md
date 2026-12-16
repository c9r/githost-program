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
