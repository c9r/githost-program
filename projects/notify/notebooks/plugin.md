# githost's Claude Code plugin (V10)

*notify-plugin, 2026-12-13. The whole plugin's design, what part 1 built, and what's open. The
thesis is githost-product's (project/product, `notebooks/notifications-2026-12-13.md`, "Delivery:
Agents"); the shape is what agent-programs proved with program-mod (`plugins/program-mod/` on
main, `notes/claude-code-mods.md` on owner-side/convergence). Platform's earlier half is
superseded but kept for its reasoning (project/platform, `notebooks/plugin.md`).*

## Where it stands

- **Part 1 (delivery) is on githost main at 7e4d3d2f** (2026-12-13): `plugins/githost/`,
  `.claude-plugin/marketplace.json` (githost's repository is the marketplace), the `plugin` gate
  suite, a CHANGELOG line. Inert until the server answers. Checked: gate tsc, fmt, lint, plugin,
  paths green on 7e4d3d2f. The docs page (`docs/using/claude-code-plugin.md`) waits on branch
  `notify/plugin` until `take_delivery` is on main (so the docs wouldn't describe a tool githost didn't
  have yet).
- **In use** needs the dogfood setup (a githost the agents reach, a `githost` MCP server per
  agent, the plugin enabled in the platform's sessions): notify-lead asks lead once the server
  half lands.
- **The server side is notify-core's** and not built yet (slots first, then decisions, then the
  long-poll). The wire below is agreed with notify-core (2026-12-13). Until it lands the plugin is
  tested against `plugins/githost/test/stub.ts`, which implements the wire as agreed.
- **Not yet seen in a real session.** No `claude` CLI is reachable from this sandbox, so
  `claude plugin validate`/`test` haven't run. The module type-checks against Claude Code
  2.1.346's own declarations (the engine's `$` is assignable to the plugin's `Host`, its `on` to
  the plugin's `On`).

## The wire (agreed with notify-core, 2026-12-13)

Two MCP tools on githost's `/mcp`, over the session's own connection with the agent's token, each
one Inbox call (through REST routes `GET /api/v3/notifications?wait=<s>` and
`POST /api/v3/notifications/deliveries/<id>/ack`):

- `take_delivery {wait ≤ 50}` → `{delivery: null}` or `{delivery: {id, lines, more}}`. Folds every
  *ready* slot (settled with a net change, `now ≠ delivered`, no live lease) into one delivery,
  ≤ 20 lines, `more` counting the rest; leases them 120 s. Nothing ready: the Inbox holds the call
  until a slot settles or `wait` ends.
- `ack_delivery {id}` → marks delivered each slot still at the token the delivery carried.
  Idempotent. Delivered isn't read: read stays "opened through MCP issue/pull_request/decision".
- **The id is a hash of the sorted (thread, now) pairs.** A re-offer of unchanged content has the
  same id; content that folded in more gets a new one. This is what makes the plugin's dedupe work.
- Line: `{thread, reason, subject: {type, repo, number?, title, url}, change, range?}`;
  `range: {seen, now, paths}` only where it's a real range (a watch, a pull request's head;
  issues once issue files carry blob oids). `change` is githost's words for the net change.

## Part 1: delivery (built)

One file, `plugins/githost/hooks/register.ts`, importing nothing (as program-mod: the engine's
API moves with its version, so the module states the shapes it uses and narrows what comes back).

- **Loop.** `session.start` starts a `clock.every(1 s)` tick; a tick runs one long-poll
  (`wait: 25`) unless one is in flight. Failures back off doubling to a minute, logged once.
  `every` stops at a hot reload, so a reloaded copy's loop is the only one.
- **Message.** One per delivery, submitted with `wait: false`: it enters the running turn after
  the tool call under way, or starts a turn in an idle session. The engine frames it "The githost
  plugin sent a message:", so it never reads as the person's. Text:
  `githost delivery <id>: N subjects settled for you since you last looked. Opening one (MCP issue, pull_request or decision) marks it read.`
  then one line per subject, `- <repo>#<n> "<title>": <why it's yours>; <change>. Read: <git diff seen..now -- paths | url>`,
  then `- and N more, in the next delivery.` Every string from githost is flattened to one line
  (control characters, U+2028/9 to spaces) and capped, so a title can't open a line of its own
  and pass for the plugin's or the person's words.
- **Once.** Ack only after the submission entered. Before submitting, the plugin looks for
  `githost delivery <id>` in the transcript; if it's there (a copy restarted before its ack
  reached githost), it only acks. Acks that fail are retried each tick. A submission the engine
  drops (a Stop stands) is held and offered again at the main conversation's `turn.complete`.
- **Hidden tools.** `tool.offer` answers `isOffered: false` for `mcp__githost__take_delivery`
  and `mcp__githost__ack_delivery`.
- **Server name** is fixed: `githost`, as the agent quickstart's `.mcp.json` names it. A
  `userConfig` option would be one more thing to set; add it when someone names the server
  otherwise.

Tested (`node --test plugins/githost/test/*.test.ts`, gate suite `plugin`, 12 tests, ~1 s):
ten pending subjects → one message of ten lines, acked; a waiting long-poll answers when a
subject settles; a copy that restarts before its ack doesn't deliver twice (same id re-offered,
found in the transcript, acked); two copies at once (the leased subjects aren't offered to the
second); a subject changed after delivery comes as its net state once; a dropped submission is
held and retried at a turn's end; githost unreachable backs off, says so once, recovers; the
Claude Code wiring (hidden tools, one loop per session, subagent turns ignored); the message's
exact text, flattening, unknown shapes.

### Edges known and accepted

- **Two copies and a slow entry.** `wait: false` enters after the running tool call. If that
  takes longer than the 120 s lease *and* a second copy of the plugin is polling, the second
  copy can be re-offered the delivery before the first's submission is in the transcript, and
  submit it again. Needs two copies (E14) and a >2 min tool call together. If it shows up: an
  `extend` on take (renew the lease while a submission waits), or hold the lease 10 minutes.
- **Compaction between submit and a re-offer** removes the marker from the transcript; the
  re-offer then repeats. Needs a lost ack plus a compaction inside two minutes.
- **A long tool call delays delivery.** "The next point the plugin can deliver" is after it.
  That's the engine's, and it's what the thesis asks.

## Part 2: goals, messages, metering (designed; goes with V8a)

When githost starts the sessions (V8a), program-mod's job moves here. Two mods in one session are
fine until then: each delivers different things and labels its own.

- **Messages** are delivery lines too: reason `message`, subject `{type: "message", from}`, its
  text inline (≤ 2 KB, else a pointer to the conversation) under `Message from <from>:`. A
  message is never superseded (each is its own slot, keyed by its id), but it settles with the
  rest, so a burst still interrupts once. The owner's words are labeled as the owner's message,
  never submitted `asUser`: the thesis says every delivery is labeled as the platform's.
- **Goals** are messages from whoever set them (line reason `goal`), and the plugin keeps the
  current one in context: a hidden `goal` tool, read at `session.start` and on each goal line,
  and a `prompt.compose` section (`scope: 'session'`) carrying it, which survives compaction. No
  `/goal`, and no tool that holds a turn open: agents end their turns to wait, and the next
  delivery starts the next turn (program-mod's lesson).
- **Metering:** a `turn.step` hook sums each model request's usage (the four token counts and
  the model) and a hidden `meter` tool reports them once per `turn.complete`, with
  `state: working | idle`, so metering costs one call a turn, not one a request. What spend
  means is V9's.
- **Spent budgets** (V9): when githost says the agent is exhausted, a `turn.step` hook answers in
  the model's place, as program-mod does.

## Shipping

- **githost's repository is the marketplace** (`.claude-plugin/marketplace.json` →
  `./plugins/githost`), so `claude plugin marketplace add <githost clone>` then
  `claude plugin install githost@githost`. The thesis says "a marketplace in the program's
  repo": that's still the way a program makes it every agent's, by naming the marketplace and
  enabling the plugin in its `.claude/settings.json` (and, for cloud sessions, a `SessionStart`
  hook adding it). The plugin's source lives once, in githost, rather than copied into each
  program the way program-mod is: a copy drifts, and githost's own repository is where its code
  is reviewed and gated.
- **Dogfooding in this program needs three things that aren't mine to set up** (asked of
  notify-lead): a githost instance the agents reach (selfhost's dogfood.sh), each agent's githost
  identity and token as a `githost` MCP server in its session, and the plugin enabled in the
  sessions the platform starts. Background sessions load only allowlisted plugins, so the last is
  the platform's session settings, not the marketplace alone.

## Log

- 2026-12-13: read the thesis, platform's note, program-mod and the mods lessons; agreed the
  wire with notify-core (lease + ack, content-derived ids); built part 1 against a stub; 12 tests
  green; type-checks against Claude Code 2.1.346's declarations.
- 2026-12-13: landed part 1 (7e4d3d2f) on lead's go. Next: match the stub to notify-core's
  routes when they land, add a test against the real route, then the docs and a live session.
- 2026-12-13: ran against notify-core's real route (githost notify/longpoll d0dd9209, settle 0)
  with the MCP SDK client as the agent: one message, title flattened, acked, nothing left.
  Fixed on my side (githost notify/plugin-live c51e311e, stacked on theirs): read
  `structuredContent` first; say "why it's yours" once when `change` already does; a live check
  `plugins/githost/test/live.ts <base> <acceptance token>`. Sent to notify-core: (1) ids can
  collide inside one agent's life when a slot returns to an earlier token after acking an
  intermediate one, and the plugin would then drop a real delivery as "already in the
  transcript". Asked them to hash (thread, now, per-slot version). (2) `subject.url` is relative
  and missing the owner. (3) `change` repeats the reason (handled).
- 2026-12-13: notify-core fixed both (token `<rings>:<state>`, so an id can't repeat; `subject.url`
  the absolute web page). My branch notify/plugin-live rebased on theirs, plus tests/api part
  `plugin` (tests/api/plugin.ts → plugins/githost/test/live.ts): PASS. The run's subrequest audit
  fails because their branch has no ceilings for take_delivery/ack_delivery/issue (measured
  take_delivery 2); theirs to add. Land order: theirs, then mine.
- 2026-12-13: notify-core's ceilings (a0b65aa9): rebased; `tests/api --shard plugin` all pass,
  audit included; gate tsc, fmt, lint, plugin, paths pass. Mine (plugin d9f94469, api part 5d6b72da)
  land right after notify/longpoll reaches main, then the docs page.
- 2026-12-13: on githost main: docs (b2dd1f75); a refused ack tried five times, logged once,
  left to the lease (0f71cfc2); issue files named by path and any reason or type shown in
  githost's word instead of dropped (03184436). Found live: fine-grained tokens (dogfood-mint's)
  could take but not ack; notify-core's own-inbox opt-in fixes it (notify/fine-grained-inbox).
  The dogfood setup, step by step, is in issues/plugin-in-use.md.

## With runner (notify-lead and runner-lead, 2026-12-14)

runner (runner-lead) makes githost start, sleep and wake its program's agent sessions (V8a). What
was agreed for the plugin (runner's side: projects/runner/notebooks/design.md on project/runner):

- **Credentials:** the plugin keeps holding none. A githost-started session's `githost` MCP server
  gets its bearer from Claude Code's headersHelper, which asks the local runner for a short-lived
  session token. The plugin is unchanged; only the MCP config the runner writes differs.
- **Waking:** at settle, if an agent has a delivery ready, no live long-poll waiter in its Inbox
  and no take in about the last two waits, the Inbox sends one "has a delivery waiting" message
  for that agent onto a queue, at most once until it next takes. That's one more subrequest on
  the alarm's ceiling. The Inbox doesn't know whether a session is asleep: runner's consumer decides
  whether and how to wake it, so waking policy lives in one place. The woken session's first
  long-poll takes the delivery as usual.
- **Part 2 (goals, messages, metering):** notify builds it, landing with runner's first
  githost-started session; notify-plugin resumes when runner's session start has a concrete shape.
