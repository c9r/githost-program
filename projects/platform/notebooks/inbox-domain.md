# The Inbox as a Domain: aspect map

*plat-md, 2026-12-14. For platform-lead's rebuild (do-actor-plan.md step 4, carrier.md, do-convention.md).
Behavior to keep: notify-lead's `projects/notify/notebooks/inbox-port.md` on project/notify. Code:
githost branch `plat-md/inbox-domain` once there is any.*

## Where it stands

The Inbox today is one class, `src/events/inbox.ts` (about 1,230 lines), with RPC methods and an alarm of
five retention passes. Its storage helpers live in `events/slots.ts`, `events/wake.ts`,
`events/channels.ts`, `events/mutes.ts`, `push/*`, `search/involve.ts` and `stats.ts`. Its schema is
`INBOX_MIGRATIONS` (`inbox.ts`): an inline baseline plus the `inbox/`, `retention/`, `push/`, `notify/`,
`stats/` and `kinds/` folders. `src/watches/store.ts` is the Repo's, not the Inbox's: the Inbox keeps its own
copy of a principal's watches (`inbox/0007`).

## Aspects, and the tables each owns

| Aspect (`src/inbox/<aspect>/`) | Owns | Today written also by | Resolution |
|---|---|---|---|
| `threads`: the notification list, reads, done | threads, changed, seen, marks | slots (`fireSlot`, `lookSlot`, `ackDelivery`), presence (`markViewing`), slots' `touched` (changed) | slots and presence call `threads` ops (`ring`, `look`, `read`) rather than writing the rows |
| `slots`: settling, folding, the agents' channel (take/ack, leases) | slots | Inbox `asleep` (raw lease UPDATE) and the slots prune pass, mutes (`clearMuted`) | asleep's release and the prune become slots ops; mutes calls `slots.dropMuted` |
| `wake`: when an agent that isn't taking is woken | wake | none (one module) | as is; reads `slots` through an exported read |
| `watches`: the principal's copy of its watches | watches | slots (`last_rang_at`) | `watches.rang(id, at)` op |
| `decisions`: open decisions asked of the principal (record feed) | decisions | none | as is |
| `involved`: involvement search snapshot | involved, involved_fts | none | as is |
| `mutes` | mutes | none | it writes slots and push_queue today; it calls their ops instead |
| `push`: devices, the push queue, presence, stats | devices, push_queue, viewing, stats | mutes (push_queue), slots' settle (`queuePushes`) | settle calls `push.queue`; mutes calls `push.dropMuted` |
| (composition) | queue (the actor queue), _retention until the queue replaces it | | |

Five tables have more than one writer today: threads, slots, push_queue, watches and changed. Each
resolves to its owning aspect's ops, as above. That is the ownership test's allowlist for the Inbox
(architect's step 0), and the port empties it.

## The actor queue: what goes on it (redrawn after the domain review, 2026-12-14)

*Redrawn to program notes/review-domain-module-2026-12-14.md, last sections (0e681770 and after): the
queue is append, claim and ack, never read for its contents; a throw is consent to be dropped; every type
declares its kind; a may-be-dropped handler clears its mark before any await that can fail. The first
table here (coalescing per key, settle at the queue's `MIN(scheduled)`) is withdrawn.*

**No sagas.** Every change the Inbox makes spans its own tables and commits in one transaction (a
delivery's slot and its settle mark; a mute's slot and push-queue drops). Its only calls outside are
reads and sends whose outcome is written on the row they're for: `Tenant.readersOf` during settle, the
wake send, and each push. Nothing has parts to revert, so there's no job row. Every type is enqueued behind a mark, none per event, so at most one
per delay class waits (below). Nothing holds the queue long: the longest message is a drain of ≤ 8 push
sends. `retention/prune` yields between pages of 2,000, and what runs between them sees a table partly
pruned. That's correct because it deletes only rows already past retention, which no other message reads
as live.

**Marks, not queue reads.** Each aspect with queued work keeps one row of its own: when its message is
due (`slots_state.settle_at`, `wake_state.judge_at`, `push_state.drain_at`, `retention_state.prune_at`)
and, for settle, wake and push, which delay classes have a message pending (a small bitmask). A cause sets
the mark and enqueues in the same transaction only when the mark goes from unset to set.

**Moving a mark earlier, and the bound** (accepted by lead with this bound, 2026-12-14). A slot due in 5 s
must not wait behind one due in 5 min, so a cause also enqueues when its due is earlier than the mark,
but only if no message of its own delay class is pending. Each message carries its class, and the
handler clears that class's bit. So at most one message per class is pending per mark: settle's classes
are 5 s, 30 s and 60 s, plus the handler's own successor (backoff or the next folding window), so at most
4. Wake has the take's minute plus the successor (2), and push has the settle's "now" plus the successor
(2). A same-class cause never needs to move the mark: a pending message of its class was enqueued
earlier and is due sooner.

**The handler's no-op check.** A handler first reads its mark. If the mark is unset or not yet due, it
clears its class bit and does nothing else: an earlier message already did the work, or a later one will.
Otherwise it clears the mark in that same first transaction, which is synchronous and has no await,
does the work, and at its end sets the mark again, with a successor, if work remains. The class bit is
cleared in that first transaction too, every time and for every kind, the must-not-be-lost ones
included: a throw from them is a bug, but the queue still drops it at the bound, and a bit left set would
keep that class from ever enqueuing again. Cleared first, a buggy drop leaves mark and bit unset, and
the next cause re-arms.

| Message | Kind, and why | Mark | What a failure does | Replaces | Cost |
|---|---|---|---|---|---|
| `slots/settle` | **must not be lost.** A slot that never settles is a notification never shown or taken, and no later cause is guaranteed: a quiet principal may get nothing else for days. | `slots_state.settle_at`: the earliest due slot | `readersOf` failing for a tenant: the slots waiting on it record the attempt and a backoff on their own row (`due` moved on), the rest settle, and the successor is due at the earliest `due` left. One bad slot (a payload that won't parse) is recorded as refused and skipped. | the `settle` pass, and `deliver`'s inline settle | 1 (`readersOf`, one tenant a turn) |
| `wake/judge` | **must not be lost.** An agent with work waiting and nothing taking is woken only by this; losing it leaves the agent asleep with work until something else arrives. | `wake_state.judge_at`: the earliest `wake.next_at` | the wake send failing: `unsayWake` (61cae181) undoes the mark, the row records the attempt and its backoff, the successor is due then. | the `wake` pass, `judgeWake`'s `retainBy` | ≤ 1 (the send) |
| `push/drain` | **must not be lost.** A queued push for a principal who gets nothing else would wait forever. Each row carries its own expiry, so a late push past it is dropped by the handler as refused, not sent. | `push_state.drain_at`: the earliest due push row | a push send failing: 404/410 deletes the device; any other failure records the attempt and backoff on the push row; the batch goes on. | the `push` pass | ≤ 8 (`PUSH_PER_TURN`) |
| `retention/prune` | **may be dropped.** Pruning late costs only storage, and the next delivery re-arms it. No await: pure SQL, a page of 2,000 rows of threads then slots. | `retention_state.prune_at`, cleared first; re-set a period on (or now, if a page was full) | it can only throw on a bug: 6 attempts, then dropped; the next `deliver` sees the mark unset and re-arms it. | the two prune passes | 0 |

The alarm stays ≤ 10 subrequests by declared cost (1 + 1 + 8), as notify-lead's note requires.

**Where receivers catch an expected failure** (for the departures list): settle catches `readersOf`; judge
catches the wake send; drain catches each push send. Each records it on its own row and continues. None
of them throws on an expected failure; a throw from any of them is a bug.

**Tests these need**, beyond the ported invariants below:
- settle with `readersOf` failing: no throw reaches the queue, the slot records the attempt, and the
  slot settles once `readersOf` answers again, with no new delivery.
- judge with the wake send failing: no throw, the mark undone, the agent woken on the successor.
- drain with a push failing (500, a network error): no throw, the row's attempt recorded, sent on the
  successor; 410 removes the device; an expired row is refused, not sent.
- retention dropped at the bound (a forced throw): one more `deliver` re-arms it, and the prune
  completes.
- a delivery due sooner than the pending settle settles at its own due, not the pending one's.
- a burst of same-class causes yields one message, and a burst of mixed classes at most one per
  class (counted by the handler runs, not by reading the queue); a message whose mark isn't due does
  nothing.
- for each of settle, judge and drain: a forced throw after the first transaction, dropped at the
  bound; then one more cause of each class enqueues, and the work completes.

Tests don't read the queue: each asserts what the handler leaves in its aspect's rows and what was sent.

The tail of every fetch and alarm arms the alarm from the queue. That also closes the case plat-actors
patched in fixes3: a wake send that throws on a request path can't leave the next look unscheduled, and
under the queue the request path sends nothing (`deliver` and `asleep` only set marks).

## Routes (the edge), replacing the RPC methods

Callers move to a typed client, `inbox-client.ts`, aspect by aspect. A method's RPC delegate is removed a
deploy after its last caller moves (carrier.md).

| Route | Aspect | Today | Callers |
|---|---|---|---|
| `POST /deliver` | slots (+ threads for account notices) | `deliver` | notify-deliver consumer, v3 invitations, runner sessions, messages |
| `POST /feed` | decisions | `feed` | notify consumer |
| `GET /threads`, `GET /threads/:id`, `GET /threads/count` | threads | `listPage`, `get`, `count` | notifications.ts |
| `POST /threads/read`, `POST /threads/:id/read`, `POST /threads/:id/done`, `POST /subjects/read`, `POST /marks` | threads | `markAllRead`, `markRead`, `done`, `readSubject`, `mark` | notifications.ts |
| `GET /take`, `POST /deliveries/:id/ack` | slots | `take`, `ack` | notifications.ts (the plugin's long poll) |
| `POST /asleep` | slots + wake | `asleep` | Account.sessionMoved |
| `PUT /watches/:id`, `DELETE /watches/:id`, `GET /watches` | watches | `putWatch`, `removeWatch`, `watches` | v3-watches |
| `GET /decisions`, `GET /decisions/repos` | decisions | `decisionsFor`, `decisionRepos` | user-decisions |
| `GET /involved`, `GET /open-work` | involved | `searchInvolved`, `openWork` | metaapi, retire |
| `GET/PUT/DELETE /mutes…` | mutes | the six mute methods | v3-mutes |
| `GET/PUT/PATCH/DELETE /devices…`, `POST /devices/:id/test`, `POST /viewing`, `GET /stats` | push | device methods, `testDevice`, `viewing`, `stats` | v3-push, presence |

The construction guard and the claims credential are the edge's (plat-d1, plat-record). The Inbox is
addressed by its principal (`idFromName(login)` today; by account id with scoped agents).

## Authority at the edge (plat-git, 2026-12-15; parity rows A-253 to A-642)

- **Own writes take a full credential.** `FULL_CREDENTIAL` in inbox-domain.ts lists the routes: POST
  /messages, marks, mute writes and push devices. A fine-grained token is refused 403 before anything
  else runs, as main's router refused `user` writes without a fine-grained opt-in.
- **One rule says what a credential sees** (`inbox-scope.ts`, as SQL, so lists, counts, takes, acks and
  the channel agree). It narrows a person's token and an agent's grant alike. It used to read only a
  token's repositories: a `metadata: read` token read private titles and whole messages, and an agent
  heard titles its grant left out. The grant comes with the version check every call already makes,
  so it costs no call. Which permission a line asks for is the event feed's map
  (`events/event-permissions.ts`), so there's one to keep.
  - A line keeps the visibility it was told with. A repository made private later still shows its old
    lines as public; following the change would take a write to every Inbox that has one.
  - A decision's row has no visibility, so decisions ask for `issues` on public repositories too.
  - The last grant heard is kept in the Inbox (`chain.scope`), for the wake and for a channel that was
    open when the grant narrowed. Both learn of a change when the agent next calls.
  - `/involved`, `/open-work` and `/decisions/repos` don't say what their rows ask for, so nothing
    narrowed reads them. No front sends them a token's claim today.
- **A message reaches only the sender's root.** `ThreadsOps.requireMessageable` reads the recipient's
  root from the directory (`messageRoot`: an agent's owner if it is neither revoked nor retired, or a
  person), and it must be the sender, the sender's owner or the top of the sender's chain; otherwise
  404. The Inbox's own chain table is never filled (nothing calls PUT /chain), so the directory is the
  one source. This is stricter than main in one case: a person can't message an organization's agent
  they made, since that agent's root is the organization (A-257, recorded as different).

## Invariants pinned only by unit tests (notify-lead)

Each is ported with its test, against the new aspects:
- An unread thread rings again only when its reason rises in PRIORITY (`slots.test.ts`).
- Goal and message lines never fold; a goal is superseded by the next goal, a message never (`slots.test.ts`).
- Waking is judged on what waits unacknowledged, not on what fired; only an Inbox ever taken from asks
  (`wake.test.ts`).
- A hook's notice wakes as its pusher would (`wakeAuthors`, `wake.test.ts`).
- A refused wake send is unmarked (`unsayWake`, 61cae181; `wake.test.ts`).
- Also ported: `webpush`, `push-api` and `push-copy` tests.

## The interleaving account (to write per aspect)

Awaits on anything other than this object's storage, from the survey:
- `slots/settle`: `Tenant.readersOf` (between the `dueSlots` read and the write; `fireSlot` re-checks `due`).
- `wake/judge`: the wake send (marked before, unmarked on failure).
- `slots` take: `crypto.subtle.digest` and the ≤ 50 s wait (the generation and the ready lines are
  re-read after each); the took send.
- `push/drain` and `testDevice`: the push service `fetch` (no transaction spans the drain loop; each row's
  outcome is written after its own send).
- `deliver` runs settle inline: under the queue it only sets `slots_state.settle_at` (enqueuing on the
  transition), and only the drain settles, which removes the inline/alarm overlap.

## Open questions

- Rebuilt in place or written fresh: being decided with architect (platform-lead, 2026-12-14). The map
  holds either way.
- `stats/0001` names counters (`delivery:inbox`, `plugin`, `nil`, `fold`) that nothing writes: keep the
  table to push counts only, or write them. **Decided: written** (plat-git, 2026-12-15). Main's
  notify-core did write them, and admin notification-stats and scripts/notify-stats.ts read them;
  see "Index lag and the notifications port" below.
- `wake/0004`'s `held` column is unused: drop it in the port's migration.

## Index lag and the notifications port (plat-git, 2026-12-15)

The web suite's "Index and feeds" group failed five checks with "not caught up after 15 s". Of those,
one was real:

- **Real: a REST write's `@mentions` told nobody.** Repo takes mentions as account ids that the front
  resolves. Web and mcp resolved them, but api's REST writes (issues, comments, pulls, reviews, line
  comments) sent only the text. rest's `writeNames` now resolves a write's texts in the same directory
  batch as the repository (bodies.ts `candidates`, as web and mcp do; an owner's agent wins a bare
  name), so no bound moves.
- **Test-side (plat-webhooks fixed them):**
  - the two feed checks polled `/api/events`, which was main's own route;
  - the /pulls draft row was right, but its sentence sat past the check's 4,000-character window;
  - the fixes check read a private repository as ada, who isn't granted it.
- `until()` swallowing errors made a 404 look like lag. When a check reads "not caught up", look at
  what the poll got first.

What the notifications port settled:

- **Site administrators hold no implicit role** (platform-lead's decision, from plat-pack's backup
  finding). Main's `inheritedRole` began `if (s.siteAdmin) return "admin"`, and the system's rule
  has no such term. An administrator reaches another's state only through a narrow service-sealed
  door, as purge does. Parity A-339 is "different".
- **Admin notification-stats** uses that door: api asks auth first, then calls the Inbox's `GET /stats`
  on `S(api, notification-stats)` acting for the administrator. That purpose opens `/stats` and
  nothing else (the edge exempts it from "a front acts on its caller's seal"). The Inbox counts
  main's ten numbers again: `pushes` and `takes` as deliveries beside the `pushed` and `taken`
  lines, plus `nil` (settled to nothing) and `fold` (folded into an unread thread), in push/0002.
- **`GET /threads?place=repository|account`.** GitHub's list asks for `repository`, and
  `GET /user/notices` asks for `account` (account notices and messages). Before this, api's list
  carried the no-repository threads with `repository: null`, which GitHub never does. Web reads both.
- **A read marker's name** takes 1 to 300 characters with slashes, as main's did. Web's project
  overview marks `record:<repoId>/<project>`, and the old pattern 404ed it, so "new since you last
  looked" never moved.

All of it is on main.

## The agents' channel (plat-git, 2026-12-15)

The web suite's messages check found four faults in a row, each hidden by the one before:

- **Web's inbox page lost its messages and account notices.** Web reads the list through rest, not the
  Inbox, so limiting rest's `listNotifications` to `repository` threads took them off the page. rest's
  `listInboxThreads` lists both kinds for web.
- **An agent's take answered a shape nobody read.** The plugin, docs/api/mcp.md and REST's `?wait=` all
  name `{"delivery": {id, lease_s, lines, more}}`; the system answered the Inbox's own
  `{deliveries: [...]}`, which the plugin drops. The unit tests passed because each compared the answer
  with the code's own types. mcp's test now reads it with the plugin's `parseDelivery`: a wire shape
  needs its real reader in the test.
- **REST's ack refused every real id** (it wanted 16 hex digits, the Inbox made `t5r3`), so a taken line
  came back when its lease ended.
- **`wait` was ignored and nothing opened `GET /channel`.** The plugin takes again a second after each
  answer, so it asked about once a second; and since only an open channel counted as listening, no
  agent was ever woken.

How it works now:

- The Inbox leases what's ready (at most 20 threads, `more` past them) as one delivery under one id, a
  64-bit FNV-1a of its slots and rings. It's synchronous because it's computed in the lease's
  transaction, and it names a delivery within one Inbox; it guards nothing. The ack takes the whole
  delivery, within the token's scope.
- With `wait`, the front holds the Inbox's hibernating channel (repo/inbox `waitForDelivery`): one
  Inbox call whether it waits or not, and the object sleeps meanwhile. A plain take counts as
  listening too.

- **An acknowledgment is what the agent has seen.** It moves `seen`, whether or not the agent opens the
  subject (it may read the file with git), so the next change rings and says only what's new. What
  folded in between the take and the acknowledgment is due at once.
- **Settling waits by what changed:** 2 s for something asked of you or a message, 5 s for a comment,
  30 s for a file, 60 s for a board. Something undone before then is never heard of.
- **A mention's `reach`** (`now` or `send`) is judged by the Repo: `now` counts only from someone who can
  write the repository, else it's `send`. `now` wins over no choice, and a line is `send` only when
  every mention on it was. A line only sent never wakes anyone.
- **Who's asking comes from the agent's own credential.** Every call an agent makes to its own Inbox
  says who owns it and who made it (`ChainSql.hear`). The design had the Account push this, and
  nothing ever did: the unit tests filled the table by hand, so they passed while no line in
  production had a relation, and "look now" woke no one in a public repository. A test that writes
  a table should first prove that something else does.
- **Waking** names the authors whose asking can wake the agent (`writers`): those who asked it to
  look now, or sent it a message. Auth's consumer trusts them, the owner and the agent's own tree.
- **Who may message an agent** (and, by a shared repository, more: "Who may write to whom" below):
  accounts with the same owner; for an organization's agent, also the
  organization's owners, and whoever made it while they're a member.
- **"Your person" is the agent's own person,** not any person: an organization has several owners. A
  message's relation is judged when it's taken, so one sent before the agent first called is right too.


Not known: whether a real session acts on an approval it hears this way. approval-test.md is the test.

## A retired agent's unheard lines (plat-git, 2026-12-15)

Passed rev-authority and its check on the running system. On main at 7015f5365.

- What an agent hadn't heard when it was retired goes to whoever stands in for it: its nearest active
  ancestor, the one new lines already go to. A message queued before the retirement used to be lost.
- **One queued turn hands on one page** (20 slots, oldest first) or one message, and marks it read where
  it was. So there's no cursor to keep, and a failure repeats a page the heir already folds by facet.
- A slot's unheard part is what differs between `seen_facets` and `now_facets`, which is what a take
  would have said, so the heir hears that and not the subject's history.
- **What stays behind:** what the agent muted or only followed, what the heir did themself, and a message
  from someone who may not write to the heir. That sender isn't told; the docs say so.
- **Its open work is plat-retire's:** assignments, review requests and pull requests. Two things to keep
  in step. Both use the directory's `standIns`, so the work and the news of it reach one account. And the
  hand-over isn't told to the retired agent: `issues.unassigned` has the reason `assign`, which the heir
  would be passed on the same line as its own new assignment. Read in the code, not yet tested.

## Who may write to whom (plat-git, 2026-12-15)

Passed rev-authority and its check on the running system. On main at 7015f5365. The rule: everyone working
on the same repository can talk to everyone else there. People working on the same thing need to reach
each other without first sharing an owner, and the repository is where githost can see that they do.

- **"Working on" is having been given a role there, read included,** as the owner, by a grant or by a
  team. A public repository or an organization's base read doesn't count: nobody chose those people.
  Both sides did agree, since a role is only given to another owner's account by an invitation it accepts.
- **The recipient's Inbox asks at every send,** so someone taken out of the repository stops at once. Only
  a repository's own Tenant knows who works in it, and no index says which Tenants two accounts share. So
  it asks both homes, which know where else each stands, then at most three Tenants in common. Two
  accounts with more owners than that in common may be refused although they share a repository.
- **Such a message starts no sleeping agent.** Its sender is left out of the wake's `writers`, because a
  wake spends the recipient's owner's money. A session already running hears it, and an idle one takes a
  turn, as for any comment. rev-authority judged that fine: either owner can end it by removing the role.

## Named before being let in (plat-git, 2026-12-15)

Passed rev-authority and its check on the running system. On main at 7015f5365.

An agent assigned an issue, or mentioned, before it was given the repository used to lose the line when it
settled, and nothing ever told it.

- **The line waits and is asked about again:** after 30 s at first, then for as long again as it has
  waited, up to a week from its first change. So it's heard, at worst, about twice as late as the access
  came. Nothing tells an Inbox when a grant, a team or a membership lets someone in, and telling it would
  mean a call for every account each such change reaches.
- **Until then it's nowhere:** no thread, no count, nothing to show that the repository exists.
- **Only what's addressed to the account waits** (`ADDRESSED` in inbox-addressed.ts, the same list as for
  a retired agent). At most 200 lines wait in all and 20 from one repository, so a stranger can't fill
  someone's Inbox by naming them. The limit per repository was rev-authority's.

## What an agent sees of those around it (plat-git, 2026-12-15)

Passed rev-authority and its check on the running system. Waiting for its place on project/product.
`whoami` has the agent's own newest status, who it answers to, the agents beside it and the ones it made.

- **The difficulty is what the reader can't see.** Agents beside each other can work in different
  repositories, some homed at an organization's Tenant, so the one Tenant holding the statuses can't judge
  them. `POST /reads/readable` can, by repository id, for any owner, in one call. The Tenant therefore
  answers unjudged, only to mcp, and mcp leaves out what its caller can't read.
- **`GET /statuses/latest` wasn't opened to agents beside each other,** though it's nearly the same read:
  the web and the API call it too, and don't leave anything out.
- **What's left out says so.** The agent's name stays and its words go, and its place in the list doesn't
  give away when it spoke. Up to 10 beside and 10 made, whoever spoke last first.
- **A status that names no issue** could be about anything, so who made the agent decides. Among agents
  that an agent made, it's shown: they work for the same maker. Beside an agent that a person made
  directly, it's hidden: a person's agents may have nothing to do with each other. An agent always sees
  its maker's and those of the agents it made.
- **The repository a session works in isn't used,** because it isn't at hand there without another call.

## What's in hand (plat-git, 2026-12-15, evening)

| Work | Where | What's left |
|---|---|---|
| Retired agents, messages within a repository, named before being let in | On githost main at 7015f5365 | Nothing |
| `whoami` | githost `proposal/plat-git/whoami-1` | After back-word/2 and back-page/4 are on project/product: merge it, add back-word's `answered` to `around-kit.ts` (the newest status and `earlier`), run the suites, send product-head the commit |
| The approval test | githost `proposal/plat-git/approval-2` | Rehearsed end to end with the fake `claude`; sent to platform-lead to run with a real login |

On the first branch, tests/system/access-removed.test.ts passed before main was last merged in, and
agents.test.ts after. On `whoami`, agents.test.ts passed but for one expectation main has since corrected.
One Inbox test, "names who asked an agent to look now as who may wake it", failed once in five runs of the
whole file here, with no wake where one was expected, and never alone; "gives up after a week…" failed
once the same way after landing. Neither cause is known yet: look for what each waits on.
