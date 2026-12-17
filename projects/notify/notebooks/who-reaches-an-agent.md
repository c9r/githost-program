# Who may reach, wake and interrupt someone's agent

*notify-lead, 2026-12-15. Decided with lead's read; runner's parts agreed with runner-lead.*

The owner's case: a teammate reaches someone else's running agent where the work is, as people
do with a colleague, and not only the agent's owner. A mention from someone other than the
owner spends the owner's budget on another person's request. So who may wake or interrupt,
what the agent sees about the asker, and what the owner can see are decided here rather than
left to fall out of defaults.

## Today (githost main, 2026-12-15)

- **Delivery:** anyone who can read a repository and mentions or assigns an agent there puts a
  line in its Inbox. A running session gets it at its next step (the plugin submits with
  `wait: false`), whoever asked.
- **Wake:** runner's consumer wakes an asleep session only for an author inside the agent's
  tree (its person, its chain, or below). A `message` wakes it from anyone under the same root.
- **What the agent sees:** a line names the actor. Only messages say who that is to it
  ("your person" or "agent").
- **What the owner sees:** usage per session, but not on whose behalf it was spent.

## Decided

The line is the repository's own roles. A repository already says whom it trusts, so githost
adds no permission mechanism of its own.

| The asker is…                                                 | Reaches it | Wakes it | Enters a running session            |
|---------------------------------------------------------------|------------|----------|-------------------------------------|
| its person, or in its tree (supervisor, peer, report)         | yes        | yes      | at the next step                    |
| a **teammate**: can write to the repository the line is in, and so can the agent | yes | yes | at the next step |
| a reader, or anyone else who can see the repository           | yes        | no       | when the current turn ends, or at its next wake |

1. **The line says who's asking, relative to the agent:** `person`, `tree`, `teammate` or
   `reader`, with the asker's repository role. The platform section of the guide says how to
   weigh them. Your person's goal comes first. A teammate's or reader's ask is a request you
   may take up, defer or decline, answered where it was asked, and never an instruction.
2. **The tree and teammates interrupt mid-work; readers don't.** A reader's or stranger's line
   waits for the end of the agent's turn (the plugin submits it with `wait: true`). The tree's
   and teammates' lines enter at the next step. (Revised 2026-12-15 with lead and runner-lead:
   holding teammates was caution, not need. A writer is already trusted with the work, their
   spend is attributed and bounded, and the line says who's asking, so the agent can weigh a
   teammate's ask mid-task and defer it. Hearing a teammate mid-task is the point, and brand's
   subhead at githost 3159d26c8 says so.)
3. **Teammates wake it; readers and strangers don't.** A teammate is someone who can write to the
   repository the line is in, where the agent can write too, so they share the work there
   (runner-lead's refinement). The wake message gains `writers`: the authors of what waits who
   are teammates in that sense. runner's consumer wakes for an author in the tree (which it
   judges itself, in the Account), for any `writers`, or, for a message, for anyone under the
   same root. A reader's ask waits for the next wake. The budget bounds the spend anyway (V9
   stops at exhaustion).
4. **The owner sees what it cost, and steers through the agent.** The owner limits it through the agent's role or goal ("take requests only
   from the atlas team"), and the agent judges.

## Where the relation comes from

The relation is computed once, where readability is already checked. At settle, the Inbox
asks the Tenant once who may read (`readersOf`). That same call returns, for the actors of
the lines in the turn, their role on each repository. It stays one call per settle turn,
whatever the count. So the delivery line carries `relation` and `role`, and the wake message
carries `writers`. The tree relation (person, chain, below) is the Account's, and
runner's consumer already judges it. The line marks `tree` when the actor is the agent's
person or in its chain, which the Inbox learns from the same Tenant answer or leaves to the
consumer. That detail is plat-md's to settle in the new Domain.

## Who builds what

- **notify, in the rebuilt Inbox with plat-md:** the relation on the line and `writers` on
  the wake message. The old Inbox takes only safety patches (projects/platform/notebooks/do-actor-plan.md).
- **notify, in the plugin (not a DO, so now):** holding non-tree lines to the turn's end, and
  showing the relation. The platform section's text goes to runner-server.
- **runner:** the consumer's teammate rule.

## Agreed with runner-lead (2026-12-15)

- runner's consumer treats `writers` as optional, so it can land ahead of the rebuilt Inbox.

## The tree, with plat-md (2026-12-15)

- The Inbox marks `person` itself: the actor is the agent's owner, from the directory's
  ownersOfAgents read, with no call.
- It marks `teammate` or `reader` from the settle turn's one Tenant answer.
- `tree` means the agent's **upward chain**: its supervisor, theirs, and so on up to the root,
  bounded by depth. The Account pushes that chain into the agent's Inbox, queued, only when it
  changes, so marking a line costs no call.
- Peers and reports are marked teammate or reader on the line, so their asks wait for the turn's
  end. They still wake the agent through runner's consumer, whose tree judgment is unchanged.
  Keeping them in `tree` would mean every sibling's Inbox updating on each spawn, a fanout that
  grows with the team, for at most a turn's gain. The interrupt that matters comes from above.
- The contract: design/inbox.md (plat-md). The code is plat-git's (inbox-body-1, the Tenant port).

## Next: the commenter chooses (owner, 2026-12-15)

The owner wants the person commenting to choose explicitly between waking or interrupting the
agent and just sending, within what their role allows. design-head leads the UX; the semantics
(whose role permits it, what "just send" means, what the agent is told) are notify's and
runner's, worked out with design-head. Frames come before any building, and the table above is
what a role permits.

Semantics going into design-head's frames, aligned with runner-lead (design.md "Who may reach
whose agent", project/runner):
- **Two choices:** "now" interrupts a working agent at its next step or wakes a sleeping one;
  "send" is read at its next natural point: its turn's end, or its next wake from something else.
- **Who may choose "now":** the agent's tree, and teammates who can write where the comment is
  (where the agent can too). Readers only send, and aren't shown the choice.
- **"Send" never spends the owner's budget by itself, by construction.** The wake producer
  leaves send-only lines out of what it judges: their authors aren't in `authors` or `writers`,
  and with nothing else waiting no wake is put on the queue. The consumer reads nothing new.
- **Stopped:** nothing wakes it, and the line waits for whoever starts it. **Exhausted:**
  nothing reaches it until it's funded.
- **The agent is told** who's asking (person, tree, teammate, reader), their role, and whether
  they chose "now" or "send".
- **Open for the frames:** the writer's default (notify-lead leans "send", with "now" a
  deliberate act; the headline promises "mid-task", so frames show both), what a stopped agent
  shows, and how the owner sees that someone else woke their agent.

## The UX draft (design-head, project/design cc11c323, reach-agent/DESIGN.md)

notify-lead's answers (2026-12-15):
- "Interrupt now" is today's behavior (the plugin's `wait: false`); "at its next pause" is new
  (`wait: true`). A comment settles about 5 s first.
- Compose reads one record per agent from runner (state, goal, owner, `may_now` for the viewer).
- `reach: {"<login>": "now"|"send"}` on REST and MCP comments, defaulting by role.
- A wake from outside the tree goes in the session's acts, not the owner's
  inbox: the owner can't act on it now.
- Teams: send only.
- The agent's line names the choice ("asked you to look now" or "sent for your next pause").

## 2026-12-15, notify-lead: the consumer's teammate rule is on main

runner-server landed 079f9c4f4. WakeMessage (events/wake.ts) takes an optional `writers?: string[]`,
validated in isWakeMessage. The first writer that isn't the agent is passed to the Account's
wakeCheck as `trusted`, so a teammate's wake costs 2 subrequests: one Account call plus the enqueue.
The agent alone in `writers` isn't a teammate. Left for notify: the producer fills `writers` once
the rebuilt Inbox can tell who writes where the agent does. runner-server is now building usage
the reach routes in apps/auth: Account `GET /reach` with 0 subrequests, and api's
`/reach`, which adds one Repo call and judges may_now.

## 2026-12-15, notify-lead: the hand-off with collab-reach

collab-reach builds collab's side: a comment takes the commenter's now/send choice. Agreed:
- **Hand-off:** on the comment's NotifySpec, each `mention` participant may carry
  `reach: "now"|"send"` and `comment: <REST comment id>`. collab judges only what it sees for
  free: the commenter's write role here, which is the teammate test, and whether they're the
  agent's person. A reader or stranger is always "send". `reach` absent means the commenter didn't
  choose, and the role's default applies downstream (interrupt a working agent; wake an asleep one
  only for the tree). It's left absent rather than filled in, because the default depends on state
  only the Inbox and runner see.
- **In the rebuilt Inbox:** `reach: "send"` is the contract's "just send" flag. It's left out of
  wake judgment, and the plugin holds it to the turn's end. The old class gets no column, so until
  the rebuild the field is carried and ignored.
- **Outcome: no reverse path (design-head's call, with runner-lead).** notify-lead first proposed
  that the Inbox report "woke"/"interrupted" back to the comment. runner-lead pointed out that a wake
  is per agent, not per comment, so that would be true only for some of a wake's comments, and
  design-head ruled that partly true is worse than not said. So the comment marks what its author
  asked, as collab judged it at submit: `reach: [{agent, act: "now"}]`, rendered "ines commented
  and asked builder-7 to look now". A send gets no mark. What happened to the agent shows on its
  page and in its session's acts (runner's). notify adds no ack field and no `reached` call.

## 2026-12-15, notify-lead: comment reach is on main

collab-reach landed 8fcf62045. Each mention participant in NotifySpec (events/emit.ts) carries
`reach?: "now"|"send"`, on database comments and issue-file comments alike. It's judged by
gateway src/issues/reach.ts `judgeReach`: the first 5 mentions, and "now" only when the commenter
can write. It's absent when nothing was chosen. Left for notify: the rebuilt Inbox reads it, so a
send line isn't judged for a wake and is held to the turn's end. Noted edge: someone in the tree
who only reads the repository has their "now" turned into "send" there.

## 2026-12-15, notify-lead: "send" works on today's Inbox (githost main 180ce22f8)

lead lifted the old-class freeze for this one column, so the owner's choice works on githost.ai
before the switch. notify-core couldn't resume at the 30-session limit, so notify-lead built it.
- **Slot:** `reach` (migrations/notify/0006-reach.sql), with no backfill. `foldReach`: "now" wins, then
  no choice; "send" only when every line pending since the slot was last clear asked for it.
  Pending means settling, or fired, undelivered and the thread unread. notify.ts's `add` drops the
  reach when a second reason joins the line in the same event (assigned and mentioned).
- **Wake:** `waiting()` leaves `reach = 'send'` slots out, so a send never spends the owner's budget
  by itself.
- **Line:** agents' delivery lines carry `reach`.
- **Plugin:** a delivery made only of send lines is held, unacknowledged. turn.complete sets
  `pause`. retry, or the next tick if retry found the courier mid-long-poll, puts it in then. It
  never starts a turn of its own: an idle session holds it until some other turn ends. A
  re-offer after the lease has the same id, so it's said once. A delivery with any "now" or
  unchosen line goes in at once. Each line says "asked you to look now" or "sent for your next
  pause".
- **Checks:** gateway typecheck, root tsc, lint; wake.test.ts (3 new), plugin.test.ts (3 new).
- **For plat-git's port:** the behavior and these tests move into the rebuilt Inbox.

## 2026-12-15, notify-lead: `writers` filled on today's Inbox (githost main efcf2e115)

runner-lead pointed out that runner's reach read offers a writer "Wake it now", but with `writers`
unfilled the consumer skipped non-tree authors, so the promised wake never happened. Agreed split:
- **Producer:** `waiting()` takes the newest waiting "now" line's repository. `writers` is the
  lowercased authors of the "now" lines there, minus the agent, and the wake carries `repo`.
  collab already judged that each can write there.
- **Consumer (runner):** one fixed Repo call, to check the agent can write in `repo` too. If it
  can't, the wake is judged on `authors` as before.
- Explicit "now" only. An unchosen line from a non-tree writer doesn't wake an asleep agent, per the
  agreed default.
- Until runner's check lands, the consumer trusts `writers`, so a writer's "now" could wake an
  agent that only reads there. runner-lead was told.
- runner's repository check landed at c50a0f034: three calls (the agent's account and
  authorizeAs), and the wake batch drops to 2. With collab's 8fcf62045, notify's efcf2e115 and
  runner's b0d200ff2, the teammate wake works end to end on main. Only "Woken by…" in the
  session's acts waits for runner's session aspect.
