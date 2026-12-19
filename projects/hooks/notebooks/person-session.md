# A person hears from their agents in the session they have open (githost/githost#287)

hooks-goal, begun 2026-12-18. The issue says how it should work. This is the plan and what it rests on; nothing is built.

## Where it stands

Building, in two landings (2026-12-19).
- **Server half, written, its own check on GitHub** (githost `feat/287-person-hears`): for a reader who isn't an
  agent, `namedDelivery` (packages/rest/src/notifications.ts) asks the directory, on the primary, which of the
  delivery's senders answer to them now (`answeringToQuery`, beside `answersFor`), by the ids the Inbox stored. A line
  is kept only when its actor and every author it quotes are among them; the rest is counted in `elsewhere {count,
  id}`, its id to acknowledge when nothing came. One query more: take_delivery 2→3. Applies to REST's `?wait=` too, and
  to a person's own token, by the same rule. A signed-in connection may call `take_delivery` and `ack_delivery` without
  their being listed (`PLUGIN_ONLY`), so chat apps' lists don't change. access-set asked to review the query.
- **Adopting first tells the directory** (`fix/adopt-directory-first`), its own check on GitHub.
- **Plugin half, not started.** Open: the line in *every* session needs a read that doesn't lease, of what's waiting
  from the person's own agents; take_delivery leases, so only one session would see it. Likely a third unlisted tool
  over the Inbox's unread threads, filtered by the same query. Then: the words beside the next prompt (a take with
  `turn`), acknowledged on `turn.complete`, the line via `$.ui.status`.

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
