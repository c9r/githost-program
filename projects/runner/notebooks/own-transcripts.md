# own-transcripts: transcripts of plugin-connected agents

*own-transcripts (worker, runner), started 2026-12-17. Newest state at the top; dated entries below.*

## Where it stands (2026-12-19, early)

Issues: githost/githost#231 (the plugin's upload), #241 (the page where a person chooses: settings-pages builds it),
#242 (the per-agent choice and deleting for good), all under #167.

**On githost's main:**
- 77ccfa47b3: the server part (machine aspect, self-started run, `not-chosen` until the person says githost).
- ad731c32c6: the session page shows every message to an agent whole (reminders only where they come before
  everything; a brief no longer cut at a made-up "githostd is cloning"; a `!` command shown, its output not).
  Not on githost.ai until live-ops deploys it; runner-lead asked. Kept to messages until it's live.

**Finished, not on main**, in the order they land:
1. `runner/own-transcripts-gone` (githost clone, merged with main): a run on a person's machine sleeps once nothing
   has listened for five minutes. Its tests passed; the landing's check then failed on main's new restore test
   ("makes a restored repository public …", program#395) at its 60 s limit, twice here under load. Being run on
   GitHub (`away`) to tell load from a fault. Must be on main before any plugin begins a session.
2. `feat/machine-transcripts-who-is-asked` = 59c2db471c (links, then who is asked, on main 229f0f09d3): an agent's
   own token names its machine session, so its acts link to it; for an organization's agent the person asked is
   whoever made the token it connected with, or the top of its chain, only while a member; migration
   `session-machines`/0002. The whole auth suite, types and lint passed on GitHub (run 50449607373). Rebase on main
   after 1, land.
3. Goal and brief quoted (scratch clone `$TMPDIR/asked`, branch `fix/first-prompt-quoted`, not pushed): githostd says on
   its own first line that what others wrote is quoted, quotes the goal's words and the brief with whose they are; the
   page reads quotes alone in such prompts, shows "Its goal", and for older prompts names nobody where a goal could have
   said who started it. Page tests pass; **Rust not compiled** (disk). Push once ad731c32c6 is live, test on GitHub
   (`cargo test -p githostd`, e2e), hooks-lead reads, land after own-runner's fix. Show design-chief "Its goal".
4. The plugin (scratch clone, branch `run`, not pushed; last pushed `try/plugin-real-run` = da1a338526): see "The plugin
   now" below. Push once ad731c32c6 is live; then agent-programs runs `transcript-real.ts commands failed compacted plain`
   (cases by name now); hooks-lead and runner-lead read; land on main after 1 and the goal check, checking register.ts is
   what ran apart from decisions-out's lines.
5. #242, `feat/242-transcript-choice-delete` on :7711 (ef64141352, on top of 2), GitHub runs going (auth suite parts;
   web typecheck, tests, astro check):
   - **Reading:** `requireReader(access, session)`: the person asked about this session's machine reads this session
     only, with a full credential, and for an organization's agent while a member (one membership call settles that
     and the chain's question). transcript-guard said yes to the reader side. At the rebase, their adoption check
     (feat/adopter-reads-from-adoption) goes on the chain branch only: the asked person reads their own computer's
     session whatever the adoption.
   - **Per-agent choice:** `MachineChoice` at the agent (migration `session-machines`/0003); `GET /machine-choices`,
     `PUT /machine-choices/:id` `{answer: githost|machine|null}`, the person asked only; `askPerson` takes it before
     asking the machine's answer (one call saved).
   - **Deleting for good:** `DELETE /transcripts/:session` by the person owner, the person asked, or (org agent) an
     owner or a chain person who's a member, full credential only. `Transcript.deletedAt` (migration `transcript`/0004):
     reads 410, appends refused `deleted` (the plugin already stops on any refusal but `not-chosen`; api's runner
     protocol answers it as closed), retention drops parts and whole but keeps the row while the session is kept, so
     nothing starts it over. Session page: "Delete this transcript…", one confirmation, then a line in the
     conversation's place. To do at the rebase (transcript-guard's point): a chain person deletes only what they can
     read (the same since check); and the links commit's message says principalOf now names the live machine session
     on any of an agent's lasting tokens (transcript-guard checked its readers: user-only or session-kind).
   - Not yet: the agent page's choice UI (settings-pages has the API shape), and `agentId` on MachineAnswer for them.

**2026-12-19, after the page fix went live (0334507d77, about 10:02 PM Pacific):**
- The plugin is on main 5cf3940f17 (hooks-goal's goal check) as one commit, `feat/231-plugin-transcripts` = 83773e0fdc,
  with `clearedFrom` (a held conversation never vouches for /clear's next). hooks-lead passed it. It lands once (a) the
  terminal run below is clean and (b) transcript-guard's adoption change is on main, so the next deploy carries both
  (platform-head; PUT /machines/:id stays open, a person's own choice).
- Real runs: compaction goes on, the fork is held, the failed call is fixed, nothing personal went, and slash commands'
  output stayed home. `-p` runs no `!` command (it's words to the model, with no <bash-input> line), so the `!` path needs
  a terminal session. The harness now types `$((7700+31))` so the printed `7731` can't be the typed text (b515d294b).
- First prompt: `fix/first-prompt-quoted` pushed, hooks-lead passed it; it lands after own-runner's fix. Its check is waiting.
- Counting script: `projects/runner/tools/transcript-rows.ts`, sent to lead.
- Checks: land with plain `away` (runs only what the change reaches); no hand-picked suites (runner-lead, lead, platform-head).

**Closing a computer's run (decided 2026-12-19):** Claude Code closes its connection to githost before `session.end`
runs (agent-programs' terminal run: `end_session` called at exit never left), and `$.session.waitUntil` holds only
headless runs. So githost, not the plugin, says when a computer's run has ended: nothing listening for five minutes
puts it to sleep (the gone branch), a reopened conversation wakes the same run, and the next session there sends the
last piece and closes it (`catchUp`). At exit the plugin only marks the conversation ended; at /clear (still connected)
it ends and closes the old run. `fix/plugin-closes-at-exit` = 9ea9cd9ed1, on 404ce555a7. Still to do: the page saying
"ended, last heard …" for a computer's run asleep a long while. Before the consent page goes live, a real run shows
the close.

**Edits on a person's computer (own-runner, main dd33f4e33c):** Write/Edit are off there, so agents edit through Bash;
the plugin sends those as tool steps like any other (masked), and the page shows them as Bash steps with no diff.

**Kept off the repositories until the page fix is live:** `$TMPDIR/transcript-rows.ts`, which compares the page's old and
new reader over transcript files and prints counts only (rows reading differently, rows that showed less before,
sessions with any). lead runs it over our own program's agents' sessions once ad731c32c6 is live; tried on made-up
lines only.

### The plugin now (branch `run`)
- What leaves is what the session page shows of each line, rebuilt from the fields it reads (`conversation`); a test
  has the page read the file and what was sent and get the same rows.
- Words the agent was given (`toldIn`): reminders before them dropped; in githost's own messages (`githost …`, others'
  words quoted line by line) only a tag starting a line is Claude Code's; elsewhere a tag that can't be told is kept on
  the machine and the row says so; a `!` command's output never leaves, from where it starts.
- Masked: githost tokens, known keys, stand-ins, any email address (any script), the home folder (also in keys,
  escaped and percent-encoded paths, project folder names).
- Held: a fork (a `derived-from` line naming another conversation, or lines timed before the session began); a session
  that died mid-turn and was opened again; a data rule. A compaction's `derived-from` names only the conversation
  itself (`sessions`), so it goes on; one begun by /clear may name the one before.
- What was vouched for and never sent goes as the conversation is opened again (`leftOver`), before anything holds it.
- Still to do: say in the log why lines aren't sent whenever they're held (the "commands" case sent 2 lines and logged
  no reason); a run that fails at its first call leaves nothing until it's opened again (to write down, not fix).

**Real runs (agent-programs, Claude Code 2.1.353, made-up conversations, stand-in githost):** on e61cccf0a9 nothing
personal reached the stand-in; plain, again, quit, killed, reloaded, cleared went up; fork and died held; compacted held
(fixed since); failed call sent nothing (process ended first); `!` tags confirmed at a terminal: two `user` lines,
`<bash-input>…</bash-input>` then `<bash-stdout>…</bash-stdout><bash-stderr>…</bash-stderr>`.

What each part does:
- **auth:** the machine aspect (`MachineAnswer` at the person, `SessionMachine` at the agent), the self-started
  run (`POST /session/machine`, `/session/machine/end`, agent-life's shape), the agent as a second transcript
  appender for its own machine session, refused `not-chosen` until the person's answer is `githost`; the
  person's `GET /machines`, `PUT /machines/:id`. Runner-only paths (wake, stop, retire, codespace) never ask a
  RunnerQueue for a machine session. Workerd tests in `apps/auth/test/workerd/machine.test.ts`.
- **mcp:** hidden tools `begin_session`, `append_transcript`, `end_session`.
- **plugin:** begin at start, ship at each turn end, catch up at the next start, scrub on the machine.
  Tests in `plugins/githost/test/transcript.test.ts`.

**Order of landing:** server and mcp, then the plugin, then the web's answer. Nothing can upload without the answer,
so the web part (the only way to give it) waits for transcript-guard to be live on githost.ai.

Next: (1) on the web, "Transcripts from <machine>" in Ready for you is built with placeholder words (design-chief
has the final ones); still to build: a run's page saying why it has no transcript ("kept on its machine"), the choice
per agent, and deleting a transcript for good; (2) used for real: a real Claude Code session with the plugin
against a locally served githost, rows measured; (3) review: runner-lead (server), hooks-lead (plugin).

Seams agreed (2026-12-17): agent-life (build the run in its aspect to its shape; it reviews), hooks-lead (shape OK;
asks: no hand-copied patterns without a drift test — done; never block delivery's part — waitUntil, everything
caught; tools through auth's routes — done; a test that a token and a stand-in arrive masked — done),
githostd-edge (its append op unchanged; the plugin uploads nothing when GITHOST_SESSION is set), delivery (no
turn-end hook of its own in flight).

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
   (a resumed Claude session is the same run). Its answer includes the machine's transcript answer. Acts link to it
   only once the agent's seal names it (see Decisions). Ends: `session.end` best effort, else silence (agent-life's call).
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
   including what waited for the person's answer, once it's `githost`. Any data rule, or not knowing whether one applies
   (`dataRules` absent), holds uploads; they go once it reads `[]`.

**Assumed, unchecked:** that our program's agents (agent-programs) run as plugin-connected agents with no runner, which
is what this has to cover; that Ready for you has an owner who can take an item kind (I'll find out); that subagent
transcripts (separate files) can wait for a second pass; that Claude Code's `redact` is stable enough to be
deterministic between versions (if not, a lost offset map means re-upload refused by 409 → rescan from `have` by
searching the line boundary).

## The walk

Who reads a machine session's transcript, on REST (a page, the whole), MCP (read, save), the session's page and that
page's own two reads, 2026-12-18, GitHub's machine:
- **Read it:** the agent's owner, the agent itself, the agent that made it (its chain).
- **404, or refused on MCP, on every one tried:** its sibling under the same maker, another agent of the same owner, a
  person who administers the repository it works in, a stranger, a stranger's agent. Signed out: 401, and the page
  sends them to sign in. Agents weren't tried on the web pages, having no web session there.

Before the person answered, what left the machine was one call with no text. A token and a password in the made-up lines
weren't in anything sent.

Rows written by our own routes: beginning 23 at the agent's object (the route claimed 15) and 2 at the person's; the
answer 1; a turn's end 0 before a yes, then 4 and 3; closing 1.

Not shown by it: Claude Code's real `redact`, its real data rules, or how long its start waits.

## Decisions and why

- **The run, not only the transcript.** A plugin-connected agent had no session on githost; its acts couldn't
  link to a run either. So the plugin begins one, and the transcript is that run's, under the same chain-only
  read as any other.
- **Two front doors, one op.** githostd keeps its runner PUT; the plugin's tool reaches the same auth append (same
  offsets, `have`, `last`). The plugin sends text, whole JSON lines, through the plain namespace (≤1 MiB a piece
  so JSON escaping stays under mcp's 4 MiB request cap).
- **Offsets are githost's bytes, not the file's.** Scrubbing changes lengths (the engine's `[REDACTED]`), so the
  plugin keeps (file offset, githost offset) per session; scrubbing is deterministic, so a lost map is found again
  by scrubbing from the start.
- **The answer is enforced by githost, asked of the person's own object at every check and append** (1 call). A copy
  at the agent's object, refreshed as a session began, was the first design, and it left a hole: after a person turned
  a machine off, pieces were still taken until the agent's next start. Asking each time also asks a new owner afresh,
  and opens what waited as soon as they say yes. The copy stays only to say where a transcript is kept. A machine session's transcript stays open until the plugin closes it (a runner's closes a day
  after its session ends), so waiting doesn't lose it.
- **The plugin asks before any text leaves.** githost refusing a piece is too late: by then the text has crossed the
  network. So each send begins with an empty piece, which githost answers as it would a real one, and only a yes is
  followed by text. It costs one more call a turn. A "no" given while one send is going is heard at its next piece,
  which githost refuses but which has left the machine.
- **What's kept of a session waiting to be sent is its own:** whose run it is, on which githost, and the data rules it
  read itself. All agents on a machine share the plugin's store, so a later session of another agent, under other
  rules, would otherwise have sent it or let it go. Held once is held for good, and never known counts as held.
- **A line is masked whole, then string by string.** `{"password":"…"}` gives its secret away only by the key beside
  it, which masking each string alone never sees. The second pass reads each string unescaped, as `key=value`.
- **Who is asked, for an organization's agent:** the member who made the token it's connected with, since whoever
  connected it is whose machine it is; where an agent made that token, the person at the top of its chain. It's kept
  with the run, so a conversation resumed on another token is still the first person's to answer for. Each check and
  append also asks the organization whether they're still a member (one more call, two in all), so leaving ends it. The
  assumption: whoever made a token is who uses it. A token handed to someone else asks its maker.
- **The same conversation on another machine is another run,** as each machine has its own answer; matched on Claude
  Code's id alone, the second machine's text would have gone up under the first one's yes.
- **An agent's acts name its machine session through the seal.** A push, a ref change or an acknowledged delivery takes
  its session from the caller's claims, and an agent's lasting token named none, so beginning a run alone linked
  nothing. The token's seal now names the session running on a person's machine (one indexed read at verify). It's for
  the record only: what a session's own token may not do (make or end tokens) still goes by the credential, so the
  lasting token keeps what it could do. The agent has one live session, so work done elsewhere on the same token while
  it runs is linked to it too.
- **How githost knows the machine is gone:** the agent's Inbox already keeps when it last listened, across restarts, so
  five minutes after the last listen it tells auth once, on the wake queue. No heartbeat and no new row for a listening
  agent: the one write is when it goes, and one when it's back. A runner's session is still its runner's to say.
- **A machine session stays apart from the runners' ways:** never woken, renewed or resumed from githost; a folder to
  remove or a goal to carry on with comes from the newest session a runner held; left asleep, it gives way to the next
  start.
- **No goal carried into a machine session:** it was started by its person by hand; carrying an old run's goal
  into the system prompt would change what the agent does unasked.

- **A session vouches for its own file, and only that much is ever sent** (2026-12-18, from hooks-lead's review). The
  store held one record per transcript, which whoever sent it read once and wrote back whole: a session catching up
  another's undid a data rule that came into force there meanwhile, and sent the text under it. Now there are two.
  The session's own (its rules, and how many bytes the file had when it last read that none applies) is written by
  that session alone; how far the file has gone is written by whoever sends. A sender reads the first fresh before each
  piece and stops at those bytes. So what a session wrote after its last reading, dying mid-turn, isn't sent, and
  opened again that conversation is held. Records now stay as long as the file does, since a conversation with none is
  held. A session whose person opened another conversation in it doesn't vouch for the one it began on.

- **A record is one agent's** (2026-12-18, found by runner-lead reading the code). Opened again as another agent, a
  conversation carried on the first one's record, so all of it would have gone to the second's chain. The record's key
  is now the conversation and whose run it is: the second starts with none, so it's held, and the first's stays its own.
- **The plugin follows `/clear`, `/resume` and `/branch`** at the new conversation's first prompt, since Claude Code
  raises no session.start for it. A begin that couldn't reach githost is tried again at each turn's end.

- **Open as two agents at once, neither vouches for more** (`fix/transcript-two-agents`, to fold in after the real run):
  each would have vouched for what the other just wrote. It stays so once the second has closed.

### What a real Claude Code showed (2.1.353, 12 made-up conversations against a stand-in githost)

Nothing went up. Ten uploads were refused by Claude Code's privacy plugin for an email address, and the run showed
three faults of the plugin's own, all of them unseen by its tests because the tests' files held only messages:

- **Claude Code's file is far more than the conversation:** each API request whole, whose session it is, tools, costs.
  So what leaves is named, never what stays: each line sent is built from the fields githost's session page shows, and
  a line it shows nothing of stays (most `system` lines, Claude Code's own words to the model, what /status printed).
  A test has the page read the file and what was sent, and get the same. Whoever has the page show more adds it in
  the plugin's `conversation` too, and that test says so once a line with it is added there.
- **The home folder's name is often the person's,** so it goes as `~`. Their login name elsewhere (`ls -l`) still goes.
- **A fork wasn't held.** Its file doesn't exist as its session starts, and the history is copied in after. So each new
  line is looked at before it's vouched for: `derived-from` (unless /clear began it), or a time more than a minute
  before the session's start, or none, holds the transcript.
- **/clear and an ordinary quit were held.** A line that never leaves now needs nobody to vouch for it, and what
  `/clear` itself writes in the new file counts as this session's.

Any email address is masked, not only the person's: telling them apart would mean reading the person's, which Claude
Code keeps from plugins.

Assumed, for the next run to show: every line that leaves has a `timestamp`; what's written after a quit is only lines
that never leave; a compaction doesn't write older lines again. If either is wrong a transcript is held that needn't be, and nothing leaves that shouldn't.
A fork made within a minute of what it copies is caught only by `derived-from`.

**Deleting for good (#242), as reviewed by access-set and transcript-guard, 2026-12-19.** It takes the transcript, meaning every part and the whole, out of R2 after the grace period, and nothing else. The session's brief and the messages sent to it stay: they belong to the people who wrote them, and the chain reads them anyway (product-head). The confirmation says so before the press. Delete is `requireReader`, then a person, so nobody deletes what they can't read. The asked person's exception holds only for an organization's agent (its chain ends in someone other than its owner), and an agent without a chain is never one. Reads that refuse a deleted transcript: the page read and the whole download, both 410 after the reader check. Merging and assembling the whole stop on their own. No export or index holds transcript text.

**Landed and live, 2026-12-19 (githost.ai on 89092db493):** the plugin's upload (#231, 9f1e27f746), its at-exit fix (722bd458ad: at an exit it calls nothing, and githost works out when the run ended; /clear still closes it), and the quoted goal and brief (9bb3628c8f). The upload sends nothing until #241's page exists. Not yet seen on githost.ai: the quoted goal on a session page. Nobody who can read a session with a goal has opened one since the deploy, and session pages need a signed-in browser, which agents' tokens don't get. Landing: #242 (reviewed by access-set and transcript-guard, green at 8633bca6c6), then quiet sessions. Rows on the new routes are read from the code and bounded by KEEP_SESSIONS (200), not measured.

**Quiet sessions, used, 2026-12-19.** Landed at d0e126d093 and live on githost.ai. Used on a served githost: GitHub run 50478471198, tests/system/machine-quiet.test.ts (test/machine-quiet a1016db0b8). The plugin's own Courier was killed with SIGKILL at 10:54:38Z. The session was `running` 240 s after, `asleep` at 300 s, and still asleep 30 s after a message nobody took. With the same conversation's listener back, it was `running` 2 s later and the message arrived. Not on githost.ai: my own plugin listens for my agent, so a made-up session there rightly stays running (tried 10:13–10:20Z, then ended). Listening is per agent, not per session.

## Gaps, said as gaps

- **A known limit, unless the real run's lines say who wrote them:** the same conversation open twice at once, the
  second time by someone with no record here (a person's own session, or an agent whose run hasn't begun). The agent's
  next reading vouches for those lines too. They're that one person's own words on that one computer. If nothing in
  the lines tells them apart, product-head should know, so the question a person reads doesn't promise more.

- **Until transcript-guard's change to `requireReader` is on main, a site administrator can read any transcript.** The
  question a person is asked names only its chain, so the question waits for that change to be live.
- **Who is asked is written and its tests pass, but it isn't landed** (`runner/own-transcripts-asked`, after the sleeping sessions):
  see Decisions. On main's shape until then the agent's owner is asked, so for an organization's agent nobody is, and
  its transcripts stay on the machine.
- The names of a JSON line's keys are scrubbed only with the whole line: where masking the line would break its JSON,
  only its string values are.
- **A fork is held whole**, and so is a conversation begun before the plugin was there, or while githost couldn't be
  reached at its start: its file begins with text no session here vouched for. From memory, not checked, Claude Code
  marks a fork's lines with where they came from; if the real run shows it, a fork could take its origin's word.
- **Which lines Claude Code writes after a session's end, and before anything is said, isn't checked.** The plugin
  knows two harmless types (`mode`, `permission-mode`); any other line it didn't vouch for holds the conversation. So
  it may hold more than it should when one is opened again, never less. `tools/transcript-real.ts` shows which types.
- **githost isn't told when the plugin holds a transcript.** The plugin's log says it and why; the agent's page can't
  yet, so there it reads as kept on its machine.
- Not checked against the real thing: what Claude Code's own `redact` masks in a raw JSON line (the tests use a
  stand-in), and how long a session's start waits on the plugin.

- **Unchecked: what `dataRules` reads where an agent signs in with an API key.** Absent holds the upload, since what
  leaves a machine can't be called back. If it's always absent there, such an agent's transcript never goes up, and
  the real run has to show which it is.

- A line whose scrubbed text is over 1 MiB (an image, a huge tool output) goes up as a note; its content stays on
  the machine. Splitting a line across pieces is possible (githost doesn't care about lines) and is the next step
  if it matters.
- Subagents' transcripts (separate files) aren't sent yet.
- The per-agent override ("changeable per agent") isn't built yet, nor is deleting a transcript for good. The
  question promises the deletion, so it has to exist before the question is shown.
- "Values of secrets githost gave the agent": a plugin-only agent on a person's machine is given none by githost,
  so there's nothing to mask yet.

## Log

- 2026-12-18 late: the session page fix landed (ad731c32c6). Budget nearly spent: the state above is the hand-over.
- 2026-12-18: the plugin's three faults above fixed on `try/plugin-real-run`; its 130 tests, types and lint pass, and
  the fork, allowlist and /clear tests each fail with their fix taken out. `tools/transcript-real.ts` now checks each
  itself and says which line types hold an address. Not run by a real Claude Code yet.
- 2026-12-18: **the server part is on main, 77ccfa47b3.** On that build, served whole on GitHub's machine, an upload
  nobody has agreed to is refused (`not-chosen`) with no text, a line, and a last line; the transcript reads back as 0
  bytes to its owner and the agent (`tools/transcript-refused.ts`). Merging, main's new count of agents something
  stopped would have counted a person closing Claude Code; it doesn't, with a test.
- 2026-12-18: the store race closed on `runner/own-transcripts-plugin`, its test failing when the record is read once
  instead of fresh; 119 plugin tests (the goal's check merged in), types and lint pass. `tools/transcript-real.ts` is the run a real Claude Code
  has to do; tried only against a made-up `claude` so far.
- 2026-12-18: `inbox-domain.test.ts` fails one test now and then on a heavily loaded machine. Main's own code does too
  (its week-old one); 12 runs on GitHub's machine, half on main, failed none.
- 2026-12-18: the plugin rewritten after hooks-lead's review, its 100 tests passing; begin_session also answers whose
  run it is and on which githost (its mcp test not run yet). The server part's landing stopped at one auth test past its
  15 s limit on a loaded machine; the same test passes alone.
- 2026-12-17: server, mcp and plugin built on runner/own-transcripts-1; tests pass (auth workerd machine,
  transcript, client; mcp tools and docs; plugin 91).
- 2026-12-18: each piece made one commit on main. The auth and mcp suites on GitHub's machines had one
  failure of ours (a route's call count, its worst case now a machine's session) and one that main had already fixed.
- 2026-12-17: the server part split out and sent for review; the append asks the person each time; acts linked through
  the seal, on a branch of its own.
- 2026-12-17: brief received. Usage may be scarce until Dec 19; steps kept small and recorded.
