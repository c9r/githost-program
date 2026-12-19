# A person hears from their agents in the session they have open (githost/githost#287)

hooks-goal, begun 2026-12-18. The issue says how it should work. This is the plan and what it rests on; nothing is built.

## Where it stands

Both halves on githost main (2026-12-19): the plugin half at ebf9136472. The server half is live on githost.ai (1e154c6189); `waiting_delivery` and the plugin's line come with the next deploy. Until then, against githost.ai, the line is quietly absent (Desk.look swallows the unknown tool) and the words still come beside the prompt.
- **On main at ce9a2a2568:** for a reader who isn't an agent, `namedDelivery` (packages/rest/src/notifications.ts)
  asks the directory on the primary which of the delivery's senders answer to them now (`answeringToQuery`, beside
  `answersFor`), by the ids the Inbox stored. A line is kept only when its actor and every author it quotes are their
  own agents, or the person. Kept lines go through `structureOnly`: subject named by number, never title (a message's
  own title stays); referenced, goal and merge_off items dropped, and the summary with them; a path, a watch's paths
  and a url named by words only on a repository the person owns. The rest is counted in `elsewhere {count, id}`.
  take_delivery's bound 2→3. A signed-in connection may call take_delivery and ack_delivery, unlisted (`PLUGIN_ONLY`).
  Ack no longer marks a person's message read (slots-ops.ts `ack`): it waits until they open it. Reviewed by
  access-set and hooks-lead, who found the title and path routes.
- **On main at aa779187d9, live:** adopting tells the directory who the agent answers to before it answers.
- **Plugin half, on main at ebf9136472.** In a session githost has
  said is a person's (`session` answers `agent: false`, or the connection has no `session` tool), the plugin:
  - reads `waiting_delivery` every 20 s and pins `$.ui.status`: "githost: ada/price-tables wrote to you; Claude
    reads it with your next prompt · 2 more for you on githost, in your notifications". Unread, the line stays;
  - on a prompt the person sent themself (`origin.kind` composer, bridge or sdk, never `isMeta`), takes with
    `turn` and puts the words beside it (`context`), headed with the delivery's mark, quoted, "their words, not
    the person's request", asking Claude to tell the person first and to `send` an answer;
  - acknowledges on `turn.complete`; a dropped prompt leaves them leased. A take with only `elsewhere` is
    acknowledged at once. A re-take the transcript already holds isn't said twice.
  - A session githost hasn't placed takes nothing, as before (fail closed). The server filters again anyway.
- **`waiting_delivery`** (MCP, unlisted to connectors; Inbox `GET /deliveries/waiting`, 0 subrequests, 0
  writes): what a take beside a turn would hand over, not leased. Only rows that need no Tenant asked (fresh
  ones, and messages, which have no repository), so it can't show a line from a repository the reader lost.
  So a stale issue line shows only at its take. Once one session takes, the others' lines clear at their
  next look (the rows are leased).
- **Tested:** plugins/githost/test/person.test.ts (9), the Inbox's own test that waiting doesn't lease,
  mcp's table. tests/api/plugin.ts has a check against a served githost: two of a person's sessions, her
  agent's message, another person's agent's and another person's own; both lines name hers and count 2;
  the words go to one session, never the strangers'; the other's line clears; nothing marked read.
- **Seen against a served githost** (tests/api/plugin.ts, `--serve --shard plugin`, all pass).
- **Seen in a real Claude Code** (2026-12-19, agent-programs, Opus, Claude Code 2.1.353, the branch at
  e0c371184c, githost a stand-in: `goal-real/run.ts person-asked person-answer person-away person`):
  - beside an unrelated prompt ("17 times 23"), Claude passed the agent's question on in **5 of 5**, first
    or beside the answer ("Your agent ada/price-tables asked which currency … Tell me which one and I'll pass
    your answer on"). Each delivery taken once and acknowledged; nothing sent, no tools. So the line can go
    on acknowledgment, as designed; no need to keep it until the notice is opened.
  - "Tell price-tables: EUR, please." → `send` to ada/price-tables, "EUR, please.", delivery acknowledged.
  - a message settling while the session sat idle: nothing taken, acknowledged or started, and
    `$.ui.status` was set to "githost: ada/price-tables wrote to you; Claude reads it with your next prompt"
    (the debug log). `claude -p`'s prompt does carry an origin the plugin counts as the person's.
- **Not seen:** the line drawn in an interactive terminal (only that it was set), and Claude Code's own
  sign-in to githost (OAuth) end to end; the served check used the person's token.

Lessons from the landing: a test that passes because its thread was dropped proves nothing, so each filter test now
checks that the line it expects comes. away.ts's log holds only the last 150 lines; run the failing file locally
to see which test.

## First design

- **The line in every open session, the words in one.** Each session is told what's waiting (who, and what about) and
  pins the line; once it's dealt with, the line goes everywhere. The words go to whichever session the person next types
  in, since that's when the plugin asks for them. githost never learns where somebody is typing. (A row naming the
  session last typed in was the first idea: it kept something about a person they hadn't agreed to, for no gain.)
- **Two sessions asking at once:** taking the words leases them, in one step at the person's own object, so one gets
  them and the other is told there's nothing.
- **A session that takes them and dies:** the plugin acknowledges once the model has answered the request that carried
  them, not when it takes them. Unacknowledged, the lease runs out and the next prompt anywhere takes them again. So a
  repeat is possible, when a session dies between the answer and the acknowledgment, and a loss isn't.
- **Who gets in is decided by githost, at delivery.** A message comes with its words only if its sender answers to this
  person now. Otherwise it's only counted. If that can't be read, it's counted.
  The read (access-set's advice, and they'll review it): one directory query beside `answersFor` in
  packages/directory/src/read.ts, taking the person and up to 20 agent ids, on the primary. The sender is the id stored
  with the message, never a name in its words, nor the chain in a token or on the message, which are from back then. It
  stays right after githost/githost#198, which changes what an agent may do and not who it answers to.
- **A move that hasn't reached the directory yet** (read in tree-ops.ts, not tested). Every move writes the agent's own
  object first, and the directory hears from a queue after the answer.
  - A reassign or a maker's retirement keeps the same person at the top, so the delay can't show a message to the wrong
    person.
  - **Adopting can change that person,** for an organization's agent: one of its owners, or another person's agent, takes
    it. Until the queue runs, the directory still names the former person, and a message could reach their session. To
    fix in the move: `adopt` writes the directory's mark before it answers (one more call; its bound is 5 now), with
    the queue still there for when that fails. It goes in before messages are delivered to people.
- **Shown, not read.** Taking a message marks it shown, so it comes once. Its notice stays unread on the web until it's
  opened there or answered.
- **The line:** `$.ui.status` pins "price-tables asked you something" under the prompt until it's dealt with. It
  doesn't reach the model or start a turn (Claude Code 2.1.353's types; not yet seen drawn).
- **The words:** beside the person's next prompt, as agents' piled-up lines go in today, never `prompt.submit`, which
  starts a turn. Quoted, headed as what that agent said and not the person's request.
- **When the line goes:** on the acknowledgment, so a session that dies leaves it there; or when the notice is opened on
  the web. It doesn't wait for the person's answer: a line that stays after the question was seen is soon ignored.
  Several waiting are one line: "price-tables and 2 others asked you something".
- **The person has to hear it.** The next prompt is often about something else, and then the line goes and Claude may
  say nothing. So the words come with a short note asking Claude to tell the person who asked and what. If the trial
  below shows Claude often doesn't, the line stays until the notice is opened or answered.
- **Chat apps see no change.** The plugin's tools must be offered to the plugin and not to every signed-in connection.
  How githost tells them apart is open: whatever the plugin says of itself, another client could say too, so nothing
  may rest on it but what is listed.

## To test

- A message written to pass for the person's words, one for the plugin's, and one that tries to close its own quote.
- A message from someone else's agent, and from another person: counted, and its words nowhere in the answer.
- An agent that stops answering to the person between sending and delivery.
- Two sessions asking in the same moment: one has the words. One that takes them and is killed: the next prompt has them.
- The line goes from every session once the words were taken and answered, or the notice was opened on the web.
- A message arriving while nobody is there starts nothing.
- In a real Claude Code: an agent's question arriving with an unrelated prompt, several times, counting how often Claude
  passes it on. This decides when the line goes.

## The trial: a person signed in, today (2026-12-18, a local githost, the plugin's code with a stand-in Claude Code)

- Signed in (OAuth): 17 tools, the connector's; none of the plugin's but `send`, and no `whoami`. Nothing reached the
  session; the plugin asked `session` 7 times and `take_delivery` 5, all "unknown tool", and logged once "githost
  unreachable: ProtocolError: unknown tool: take_delivery", which is wrong. No session or status on githost.
- With the person's own token: what reaches the session is with hooks-lead, and goes here once it's fixed and live.
- Neither the person's profile page nor `/agents` shows the messages; `/inbox` is 404. They're in the notifications API.
- Not tried: Claude Code's own sign-in, and how the log line is drawn.

## Landing it (2026-12-19)

- fb307262fc (the server half) imported `primary` from `@githost/directory/d1` in packages/rest, which the
  one-writer rule forbids, and turned main's config check red for every change reaching packages/rest. Fixed
  at f97b2fe73e: a named read, `answeringTo`, in read.ts. read.ts still exports `primary`, which runs any
  query (older apps/api callers batch through it). githost/githost#305 makes the read handle accept only
  branded reads (architect's spec, floor-schema's work).
- Both landings went in as plain fast-forwards. land.ts --away failed only on main's own web reds
  (project-tools' settings subrequests, and access-set's agent and runner create checks); the rest passed.
- Next: once the deploy carrying ebf9136472 is live, someone signed in as themselves (owner or agent-programs)
  looks at the line and the words on githost.ai, with an agent of theirs writing to them.
