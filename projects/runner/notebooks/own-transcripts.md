# own-transcripts: transcripts of plugin-connected agents

*own-transcripts (worker, runner), started 2026-12-17. Newest state at the top; dated entries below.*

## Where it stands

Design drafted (below), seams sent to agent-life, hooks-lead, githostd-edge and delivery. Nothing built yet. Next: agree
who builds the self-started session (agent-life or me), then build server side first (append through MCP, the
machine's answer), then the plugin's uploader.

## What the code shows (githost main 4eaede09d4)

- **A plugin-connected agent has no session on githost at all,** not only no transcript. auth's session is a runner's
  (`SessionView.runner`, `runnerOwnerId`); the MCP `session` tool says "your live session, if a runner started you" and
  answers null otherwise. So its acts link to no session, and there's nowhere to put a transcript. The transcript gap
  is downstream of a run gap.
- **The transcript store is ready for it.** auth's transcript aspect (R2 parts, offsets, merging, the whole-transcript
  assembly, the chain-only read that transcript-guard-1 tightens) doesn't care who appends. Only its acceptor does:
  `POST /transcripts/:session` accepts `runner` alone.
- **The plugin holds no credential;** it reaches githost only through the session's MCP connection (`$.mcp.call`),
  authenticated as the agent. So it can't use `PUT /api/runner/sessions/:id/transcript` (runner token); it needs an MCP
  tool. Hidden tools are already its pattern (take_delivery, report_usage, session).
- **Claude Code's module API has what the uploader needs** (types 2.1.352): `$.session.info().transcriptPath`,
  `$.session.id()`, `$.fs.stat` and `$.fs.read(path, {offset, length})` up to 4 MiB a read, `$.session.redact(text)`
  (the engine's credential masking, ≤100,000 characters a call), `$.session.waitUntil(work)` so a headless `-p` run
  waits for the last upload, and `$.session.info().dataRules` (hipaa/zdr; "treat absent or unknown as in force").
  `session.end` shares a short wall-clock bound and the MCP connection may already be gone then, so the end can't be
  relied on: what's left is uploaded by the next session on the machine, as `resend` already does for usage.

## Design (proposed 2026-12-17; seams being agreed)

**One store, one op, one cadence; two front doors because the credentials differ.** githostd keeps
`PUT /api/runner/sessions/:id/transcript` under its runner token (it must: it uploads after the harness dies). The
plugin uploads through a hidden MCP tool under the agent's own connection. Both reach the same auth append op (offset
check, the 409 with `have`, `last`, ≤2 W). Both upload at turn ends and whole at sleep/end, and a piece that couldn't
go waits on the machine for the next start. A session githostd started (`GITHOST_SESSION` set) is githostd's to
upload; the plugin uploads nothing for it, so there's never two writers.

1. **A run for a self-started session** (agent-life's aspect, to agree): when the plugin starts and the agent has no
   runner-started session live, it calls a hidden `begin_session {native_id, machine: {id, name}}`. githost records a
   session for the agent, its runner being the machine, started "on <machine>" by hand, idempotent on `native_id`
   (a resumed Claude session is the same run). Its answer includes the machine's transcript answer. Acts then link to
   it as to any session. Ends: `session.end` best effort, else silence (agent-life's call).
2. **The machine's answer** (product-head's §7): a machine is a stable id the plugin keeps in `$.store` (shared by the
   sessions of one Claude config) plus its host name. The first `begin_session` from a machine the agent's person
   owner hasn't answered for puts "Transcripts from <machine>" in their Ready for you (design-chief draws it). Answer
   per (person, machine): `unasked` | `githost` | `machine`, with a per-agent override on the agent's page. The append
   refuses while it isn't `githost` (server-side, so a plugin bug can't upload early), and the plugin holds the
   transcript meanwhile.
3. **`append_transcript {session, offset, data, last?}`** (hidden): the agent's own self-started session only, the
   answer `githost`, ≤1 MiB a piece (base64 over JSON-RPC; small enough that a turn end's upload never holds anything
   up). Same refusals as the runner's (`have`, closed, too-big) plus `not-chosen`. An empty `data` is a probe: it
   answers `have` and the answer, 0 W.
4. **Scrubbed on the machine, always:** each piece is whole JSONL lines (never a cut token), each line through
   `$.session.redact`, then githost's own token formats (packages/lib leaked.ts patterns, copied, since the module
   imports nothing) and held-back stand-ins; a line whose masking breaks its JSON is re-masked leaf string by leaf
   string. The server's own leak redaction (transcript-leaks.ts) stays behind it. Offsets are in uploaded bytes; the
   plugin keeps (local, uploaded) per session in `$.store`, and if that's lost it re-scrubs from the start
   (deterministic) to find where githost's `have` falls.
5. **Cadence:** `turn.complete` (main conversation; the existing hook, shared with delivery's) uploads what's new in
   the background, registered with `waitUntil`. `session.start` uploads what earlier sessions on the machine left,
   including what waited for the person's answer, once it's `githost`. `dataRules` naming anything holds uploads.

**Assumed, unchecked:** that our program's agents (agent-programs) run as plugin-connected agents with no runner, which
is the owner's question; that Ready for you has an owner who can take an item kind (I'll find out); that subagent
transcripts (separate files) can wait for a second pass; that Claude Code's `redact` is stable enough to be
deterministic between versions (if not, a lost offset map means re-upload refused by 409 → rescan from `have` by
searching the line boundary).

## Log

- 2026-12-17: brief received. Usage may be scarce until Dec 19; steps kept small and recorded.
