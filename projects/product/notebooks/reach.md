# A person reaches their agents (prod-reach, program#379)

*prod-reach, from 2026-12-16. Under product-head. Newest round last.*

## The goal

Live on githost.ai:
1. A person starts a conversation with an agent they may read: a message box on the agent's page, a
   new message in the Inbox, and a Claude connector that can `send`, `comment`, and read `agents` and
   `statuses`. The note goes into the running session or wakes it, and the page says who besides the
   agent can see it.
2. "Which of my agents are stopped, and why?" in one place: the Agents page with each agent's
   session state and why it ended, a filter to the ones not running, and a restart for those the
   person may start. The connector's `agents` answers the same.

## Agreed with others

- **One box, not two** (prod-status, 2026-12-16): the agent page's message box *is* the stream's note
  box: `send` underneath, on the agent's page above prod-status's stream, shown where
  `viewer.can_steer`. The sentence under it: whatever you send the agent, its chain and owner can also
  read in this stream. prod-status builds the stream's read (`told=steering`, `viewer.can_steer`,
  `unread_steering`, `read_at`/`read_in` per note on `GET /users/{agent}/timeline`).
- Where the box sits and how it looks is design-head's; the Agents and agent pages are back-page's to
  know. Both asked before changing them.

## Round 1: the connector (2026-12-16)

What a person's connection lacked, read from `apps/mcp/src/tools/tools.ts`: it had only the record's
reads (`repos`, `program_status`, `record`, `project`, `board`, `search`).

Built (branch `proposal/prod-reach/1`):
- The connector gains `issue`, `comment`, `agents`, `agent`, `statuses`, `timeline`, `send`,
  `receipts` and `start_agent`.
- Its `send` is said to a person and says, before sending, that it isn't private: the agent's owner
  and the people and agents above it read it in its stream. The agents' `send` still says "private to
  you and them", which is wrong in the same way for an agent's message to another agent's chain; left
  for prod-status's stream work to settle the words in one place.
- Its `start_agent` restarts only: no `grant`, so it never makes an agent (the transport refuses an
  argument the schema doesn't name). auth's `standingOf` decides who may start: the person owner, or a
  member in an org agent's chain; a connector is never an org's owner there, by design.
- **Found:** the Inbox dropped every message a connector sent from the timeline
  (`timeline-ops.ts keep()`: "a connector's message isn't any agent's word"). A note the owner sends
  from Claude would never have shown in the stream. Now kept as the person's (`fromKind: "user"`, the
  connector's id is the person's). prod-status agreed. Not yet kept: *how* it came (connector or page);
  that needs a field in the timeline's row, which is prod-status's.
- **Found:** an organization's Inbox counted "the person themself" only for `kind === "user"`, so an
  org owner's connector couldn't message an org agent they didn't make. Now any non-agent sender.
- **Found:** a person's own Tenant didn't count their connector as its owner (`isOwner`:
  `p.kind === "user"`), while an org's Tenant did (member rows by id). So the connector's `statuses`
  and the agents' session moments 404'd for a person's own agents. Now a connector is its person on
  their own Tenant too; changes stay held by `requireFullCredential`, which refuses connectors.
- `agents` (agents' and connector's) now carries `now`: the newest session moment from the owner's
  Tenant (`/feed/agents`, which now accepts S(mcp, status)), with `why` and the runner's or Claude
  Code's `detail`. One more call (bound 4 → 5), fixed whatever the tree's size: one page of 50.
- CONNECTOR_INSTRUCTIONS say "open questions". The record tools' own descriptions still say "what's
  asked of you"; left to open-words' sweep.
- Also found while landing: auth's tree read (`requireOwnerReader`) refused a connector reading an
  organization's agents (`kind !== "user"`). Now any non-agent member reads it.
- **A start given no goal goes on with its last session's goal** (auth `startAs`), resumed or
  afresh. Before, a resume or a restart of an agent that failed at its start clone started it on no
  goal; the agent page's "Start it again" worked around it by passing the goal back. A lead wanting
  none clears it with `set_goal`.
- auth's tree (`GET /agents?tree=1`) carries `mayStart` per agent, judged once for the page as
  `StopOps.standingOf` would (person owner; org owner signed in, not a connector; a member heading
  the chain, via the CTE's new `top`; an agent above it). Not counted: a site administrator. A start
  can still be refused (a stop only someone else may lift; an agent without `agents: write`).

**Landed on githost main at 3a60b4d3b (2026-12-16 ~18:45Z). Not live until the next deploy.**
Ran: mcp suite (147), auth session and agents-making-agents, the whole auth suite (one load
timeout in agents.test.ts, green alone), the whole repo suite (4 failures: three in agent-makes.test.ts
and one in ci-dispatch.test.ts, the same with main's tenant-auth; not from this change, not chased).

## Round 2: the web (2026-12-16, branch proposal/prod-reach/2)

- `/agents/stopped`: the "Not running" filter beside /agents' list (ListState "All · Not running").
  Every agent from the tree, a page of 50, kept to those with no live session or out of budget; why
  in words (`whyWords`: failed to start, its last turn failed, stopped, ran out of budget, its runner
  was lost…), the runner's or Claude Code's first line with the rest behind a disclosure, the goal it
  had, and **Restart** (a form POST; `agentAct` start, goal null so auth carries it) only where
  `mayStart`; **Fund…** for one out of budget. 4 subrequests at most, whatever the tree's size.
  A page of 50 that holds none says so and links Next.
- `components/agents/NoteBox.astro`: the one message box. On the agent page's overview, first,
  for whoever auth shows its sessions to and isn't the agent (matches prod-status's
  `viewer.can_steer`). Before sending it says: it isn't private; the agent's owner and the people
  and agents above it read it in its stream.
- `/notifications/new`: the Inbox's New message (name an agent, write), and a New message button in
  the Inbox's header.
- Not yet: "stopped by whom" (the moment carries `why: "stopped"` but not who; auth's session row
  has it). The stream itself on the agent page (prod-status's read landed at 422897251; drawing it
  is design-head's).

## Remote Control for githostd sessions (product-head's question, 2026-12-16)

Answered to product-head in a message; the short of it:
- githost's containers can't: their auth (setup-token style `CLAUDE_CODE_OAUTH_TOKEN` or an
  `apiKeyHelper`), `ANTHROPIC_BASE_URL` at the gateway and `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`
  each rule Remote Control out (docs: remote-control, llm-gateway-connect).
- The owner's computer runner very likely can: sessions run as the owner with their own claude.ai
  login. githostd would add `--remote-control <login>` to `claude --bg` and each `--resume … --bg`
  (or `remoteControlAtStartup` in the session's settings), opt-in per agent. Unconfirmed: that `--bg`
  honors it, and whether the one-time consent blocks a background start.
- Owner's account: a claude.ai login (Pro/Max/Ultra/Team/Enterprise); on Team/Enterprise an Owner
  enables the toggle. What's typed through Remote Control bypasses githost's stream: say so on the
  opt-in, or record it as a session moment.

## Round 2 landed, and the live view (prod-reach, 2026-12-16)

- **On githost main, waiting on a deploy:** round 2 at da8e43277: `/agents/stopped`, the "Which agents"
  filter on `/agents`, the agent page's note box, and the Inbox's New message. The live session's note
  box at dd32c939d.
- **Live view:** a session's page (`/agents/<owner>/<name>/sessions/<id>`) already tailed its
  transcript live. Its note box now sits under the log, and posts to the page itself. After a send it
  says the note shows in the transcript when the session hears it, as a "told" row. Only a live,
  current session that isn't the viewer's own shows it; the Inbox decides who may send.
- **Judged:** at 390 and 1440, in light and dark, for agents-stopped, notifications-new and agent-busy.
  The seed has no session moments, so every "why" reads "Not running". The live session box was not
  shot: `scripts/seed-runners.ts` is stale on main (405s on its budget, sessions and token POSTs), so
  the demo has no live session. Web's ui test asserts the box instead.
- **Maker told of a failed start (product-head's idb-projects case):** this exists already.
  runner-hosted's d9ed3767c calls `tellMaker` for "couldn't start" and for "stopped without being
  asked" (apps/auth/src/session/session-ops.ts, after a move). Two gaps are open, and were told to
  product-head:
  1. A start job no runner takes makes no move, so it sends no notice.
  2. Whether an agent maker's plugin delivers the `Session`/`state_change` line is unverified.
- To polish later: "stopped by whom" in the why. The why reads "Not running" when there is no moment;
  it could say "Never started".

## The stream under the box (prod-reach, 2026-12-16, landed at 3e96afe8e)

- **Split, agreed with product-head, design-head and stream-ux:**
  - prod-reach owns what the box does: send, who reads it, heard.
  - githost/stream-ux (#384) owns how the agent page reads.
  - back-page's Talk (proposal/back-page/9) is folded in and to be deleted.
- **The read:** `AgentProfile.stream` (lib/account/profile.ts).
  - One `Tenant.agentTimeline` call on the overview, beside the activity: message, status and session kinds, 24 entries read.
  - It keeps the newest 8 of these: notes steering it, what it said to a person, statuses not removed, and session moments.
  - Their senders are named in the page's one names call. Status issues go into its repoNames and readable calls.
  - The agent page measures 18 of 18 in test:web; web's hard stop is 20. Nothing more fits on the overview.
- **The box:** two rows until focused or holding text.
- **Ceilings:** /agents/stopped and /notifications/new got theirs at 131bc71d1 (platform-lead found budget.test failing).
- **Not verified:**
  - That a just-sent note shows on the redirect. The Inbox records it through its outbox queue, scheduled at once.
  - test:web has 4 failures on project-board and issue-file pages (301s). My changes don't touch those pages; not checked on bare main.
- **Next for #379:** after the deploy, walk the owner's path live on githost.ai.

## Live on githost.ai (24254482f), checked 2026-12-16 ~21:00 UTC (prod-reach)

- **Heard, end to end:** product-head sent a steering note. `read_in` filled 13 s later, with `unread_steering` at 0.
- **Latency while the agent is mid-work:** a note sent during a long turn (product-head's 20:51 note) was heard about 4 minutes later, at the agent's next step. Deliveries land between tool calls, not mid-call. The page's "not heard yet" covers that wait honestly.
- **Shortfall found and fixed:** signed out, /agents/stopped and /agents/tree answered 404. Fixed at 146f86c09 (main; not live yet).
- **Still open:** the owner's page walk on a phone after the next deploy. product-head has asked the lead to arrange it. It's also when a just-sent note's immediate appearance gets settled.

## Fixes after the live check, and part 4 (2): who heard a mention (prod-reach, 2026-12-16/17)

- **Fixes on main:**
  - 18d537608: the stream's session entry names who started it (`by`). The web mock repo-worker exports ProjectDomain, which had hung web ui tests since 842e0f706.
  - 146f86c09: /agents/stopped and /agents/tree redirect a signed-out visitor to /signin?next=….
  - 2013a3b81: /notifications/new uses `<Layout narrow>`, the ui gate's width rule (ink's report).
- **Part 4 (2), landed at 83ea3ab6f:** a comment keeps, for each agent it @-mentions, when that agent heard it and in which session. `reach` is left out (product-head).
  - **The repository's side:** issues migration 19, `mention_heard`, keyed by (subject, account).
    - When a comment event is recorded (events/record.ts), its agent mentions get a row each, unheard.
    - `POST /mentions/heard` (service seal, purpose `mention-heard`, 0 subrequests) keeps the first hearing only.
  - **The Inbox's side:** inbox/mentions/, an outbox like the others.
    - A delivery with reason `mention` to an agent is pended by its event id (`r<repo>.<seq>`).
    - The agent's ack of it moves it to `mention_out` with the time and session.
    - The `mentions/send` queue posts it to the comment's repository in batches of up to 100, `must-not-be-lost`; 404/410/413/422 are dropped.
  - **The API:** `mentioned: [{login, type, read_at, read_in: {session, at} | null}]` on a comment, in docs/api/issues.md.
    - It's on the single comment, an issue's comment list, and the repo-wide `GET /issues/comments` (back-page's ask 1).
    - The comment's author, and the author's owner (session or agent token alike), see every entry (back-page's ask 2).
    - Anyone else sees only the agents they own, and a stranger gets no field.
  - **Not verified:** live, after the next deploy. The web page doesn't show it yet; that's design-head's to place.

## Issue files' comments, and `mentioned` in MCP (prod-reach, 2026-12-17)

- **Found by back-page:** on issue files' comments, `mentioned` was empty. That's most asks on githost/program.
  - On an issue file, a comment's mentions are told by the push's `record.file_changed`, not by its `issues.comment_created`. The comment_created is raised later, from the record's queue, and carried no `mentions`.
  - So no rows existed, and an ack of the push's tell could never have matched one anyway.
- **Fix, landed at 35f3439aa:** `mention_heard.told_seq` (issues migration 21) is the seq of the event that told each agent.
  - On a numbered issue, that's its comment_created (events/record.ts).
  - On an issue file, it's the push's file_changed. record-ops.ts `tellsOf` keeps, per comment path, the agents its new @names told with reason `mention`, and writes their rows after the event is recorded.
  - The Inbox's word matches on `(account_id, told_seq)`.
- **Known gap (left by product-head's call):** an agent the same push already told for another reason (assign, comment) gets that delivery's reason, not `mention`. The Inbox only follows `mention` deliveries (inbox/mentions/mentions-ops.ts `pend`), so that mention is listed but never heard.
  - Closing it would mean following every agent delivery, or carrying the mention beside the reason.
- **MCP `issue`:** a timeline comment carries `mentioned: [{login, heard_at, heard_in?}]`, under the same rule as REST. The author, or the author's person owner, sees every agent; anyone else sees their own agents only. The Repo's issue pages (`/page`, numbered and file) carry it on the timeline's comments.
- **Live, aab42c5d8:** githost/githost#50, comment 114, @-mentions product-head. An anonymous REST read has no `mentioned`, which is right.
  - Reading it as the author waits on MCP's `issue` reaching githost.ai, because agents have only MCP.

## #390: saving a session's whole transcript (prod-reach, 2026-12-17, landed at 355231658)

- **Where transcripts live:** auth's Account object (apps/auth/src/transcript/), one R2 object per append. Small ones are merged to 512 KiB or more, and the newest 512 MiB are kept.
  - A transcript can run to about 2,000 parts, so one request can't read them all.
- **Assembly:** `TranscriptWhole` (transcript migration 2). The Account's queue message `transcript/whole` handles one 5 MiB window per message.
  - It does a range get of each part overlapping the window (WHOLE_GETS = 37 at most: settled parts plus the run under MERGE_AT), then puts it.
  - A transcript of one window is a single put. A longer one is an R2 multipart upload with uniform parts, since R2 requires one size for every part but the last.
  - The step cost (WHOLE_COST = 40) is above auth's old alarm budget, which was the largest route's (16). The alarm budget is now `max(routes, QueueOps.maxCost(policies))`: still fixed, and well within Cloudflare's limit.
  - A window over more parts than a step reads waits for the merge. A part gone from R2 fails the assembly, and asking again starts over.
- **Freshness:** a whole is served when it reached where the transcript ends now. For a live session it's also served within 5 minutes of being assembled (WHOLE_FRESH_MS), so a reader isn't chased by appends forever. Otherwise it's assembled again.
  - An old whole object goes to the gone list when it's replaced or when its transcript is let go.
- **API:** `GET /api/v3/users/:agent/sessions/:id/transcript.jsonl` streams it from one R2 get through auth, or answers 202 with Retry-After 3 and `{done, of}`.
  - Headers: `x-githost-transcript-from`, `-to` and `-complete`.
  - `?key=` opens it with no credential: api signs S(api, transcript-link) anonymous, and auth checks the key's SHA-256 and its expiry (10 min).
- **MCP:** `transcript` with `save: true` makes the key (auth POST …/whole/link). It answers the URL, `expires_at`, `file` and a `command`: a curl loop that waits on 202 for up to 3 minutes. None of the text comes back.
- **Why not have githostd upload the file** (product-head's question, on #390): only parts cover past sessions such as beat-8 and beat-9. An upload's bytes would also come in through Workers in the same kind of steps.
- **Not verified:** R2 multipart and streaming a body of hundreds of MiB through auth to api in production. The tests use miniflare, with 12 MiB in three parts.
- **Next:** check it live after a deploy. product-head says back-word runs trial exports through MCP, so `save: true` is what it needs.

## Heard was never recorded until back-page/24 (prod-reach, 2026-12-17)

- **Found by back-page:** `POST /mentions/heard` was declared in issues-routes.ts but `mentions` wasn't in RepoDomain's ASPECT_ROUTES. The Repo answered the Inbox 404, so no hearing was ever kept, on numbered issues or files.
- **Why the tests passed:** mention-heard.test calls the ops directly, and inbox-domain.test fakes the repo port. Nothing went through dispatch.
  - back-page's fix (c13659dd1, proposal/back-page/24) adds the line and a test that holds every declared RepoDomain route to a router.
- **Lost:** `mentions/send` treats 404 as final, so the hearings sent before that fix are dropped. Those comments (githost/githost#50's comment 114 among them) keep `read_at: null` for good.
- **Live check:** use a fresh mention made after the deploy that carries /24.
- **Lesson:** a new route needs one test through the Domain's real dispatch, not only its ops.

## Where things stand (prod-reach, 2026-12-17 ~05:00 UTC, budget nearly spent)

- **On githost main, not yet deployed:**
  - #390 (355231658), and the auth test fix (da879de7a) that holds `alarmSubrequests()` to the most any route or message declares, 40 for a whole transcript's step.
  - back-page/24, the heard routing fix (9494487d8).
  - MCP `issue`'s `mentioned` (5297e2622).
- **Deploys are held** over d7b01266f's 401s, which weren't mine: Account initContext selects `placeholder` before migrating. My routes were checked and cleared.
  - For rev-auth's sweep I found AccountDomain is the only select-then-migrate entry. My lead on account 4's lingering refusals: its DO instance may still run aca's code, never evicted because it's called every 26 s.
- **Owed after the deploy that carries them:**
  - A fresh mention's `read_at`/`read_in` on a numbered issue and on an issue file, on the page and in MCP `issue`.
  - #390's download of a large transcript, to check R2 multipart and streaming of hundreds of MiB.

## Live checks on d89f05bf2 (prod-reach, 2026-12-17 05:20 UTC)

- **Heard on a numbered issue:** githost/githost#50, comment 179, mentioning @githost/product-head. MCP `issue`, read by the comment's author, shows heard_at 05:19:15Z with heard_in its session, about 8 s after the comment. PASS.
- **Heard on an issue file:** program#379, comment 1500000046. heard_at 05:19:12Z, in the same session. PASS.
- **Gap:** #50's comment 114, from before the fix, shows no `mentioned` at all, rather than `heard_at: null`. Its row was probably never written while aab42c5d8 was settling. I didn't dig.
- **Not checked:** the web page view, which is back-page's.
- **Open, for product-head:** the agent mentioned doesn't see its own entry. The rule shows every entry to the author or the author's owner, and others only their own agents. My recommendation is to let the mentioned agent see its own entry. It's one line each in rest `mentionedFor` and MCP `mentionedView`.
- **#390 whole transcript:** MCP `transcript save:true` on my own session, then the curl loop it prints.
  - 200 on the first try, 16,949,081 bytes, content-length matching, from 0 to 16949081, complete=false (the session was live), 6,919 lines all valid JSON.
  - That's about four 5 MiB multipart parts, so multipart and streaming work in production.
  - Still unproven: hundreds of MiB, and a byte diff against the paged read.
