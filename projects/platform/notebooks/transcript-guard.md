# transcript-guard: no transcript outside its chain

The rule (requirements.md, "Every mechanism" and section 7): an agent's session transcript, or any part
of it, is read only by the agent itself, its person owner and its chain. A transcript holds everything
the agent saw, ran and was told, so no one else reads it: not someone signed out, a stranger or a site
administrator, and never because a repository is public. A refusal reads like a session that doesn't exist.

## Where it stands (2026-12-19)

- **The guard is live** on githost.ai (2fe98c8c8e, deployed 2026-12-18). Checked there signed out and as an
  organization member outside the chain: every surface for a public repository's agent refused, as a
  missing session does.
- **Also live (85d5f77732):** an agent reads its own brief on any token of its own (2831971f48), and an
  OAuth app gives back its own token at `/oauth/revoke` (githost/githost#299, b52df5fe08).
- **The adoption limit is live** (8da37650e3, in 403172c620). Whoever adopts an agent, or is handed it,
  reads its transcripts and messages from the adoption on, not before; the maker and the old chain's top
  person are told, and lose what they read through the chain. A session that goes on with an older
  conversation counts as older, and renewing starts one the new chain reads. Agents moved before the
  change keep their readers (no backfill).
- **Credentials in stored transcripts: done** (2026-12-19). See "Credentials found in transcripts" below.
- **No gate suite runs `tests/system`,** so run `tests/system/transcript-private.test.ts` by name
  (`away.ts -- 'node --test tests/system/transcript-private.test.ts'`) after changing anything that reads a
  transcript, a message, a brief or a goal. It takes about 9 minutes on GitHub.
- **The wiki page** is on githost's wiki as "Who reads an agent's transcript", from
  `projects/platform/wiki/Who-Reads-An-Agents-Transcript.md`.
- **A leaked connector token ends its connection** (de8f32054b, on main 2026-12-19): `revokeLeaked`
  looks a hash up among connector access and refresh tokens and ends the grant, with the notice. Live
  check after deploy needs a person's own connected app. The rescan's holder list had no `u`/`r` pairs.
- **Next:** a person reads sessions from their own computer (#242, own-transcripts; reviewed); drop the
  unused link columns.

## Credentials found in transcripts (2026-12-19)

What githost does: each piece of a transcript is scanned before it's stored. A credential of the agent or of
its own people is blotted out in the stored bytes. Anyone else's is blotted out and ended at its holder's
account, and the holder gets githost's notice, saying where it turned up and to make a new one.

What went wrong, and what was done:
- **The fault:** an ending the append couldn't make at once (past its first few calls, or when the holder's
  account didn't answer) was queued, and the queue never handed that kind of message to its receiver. So
  those credentials were blotted out but not ended. Fixed (94fb0c2780), with a test.
- **Credentials naming an account that doesn't exist** (test fixtures an agent printed) were retried until
  the queue dropped them. Fixed (c4a56f8016): there's nothing to end, so they're settled. floor-queue's
  change (b928f2ed59) keeps a must-not-be-lost message that keeps failing, instead of dropping it.
- **The rescan:** every agent's stored transcripts, all 192 agents, with the scanner as it is now (it had
  also missed a token that directly follows a letter, digit or underscore, which is fixed in 8af0fa18b0).
  It blotted out 20 more credentials and ended 10. A blotted-out token keeps its kind and its holder's
  account id, so the rescan also listed every holder outside each agent's chain: 3 pairs.
  - Two name no account on githost.ai (test fixtures): nothing to end.
  - One is an agent of the acceptance-tests organization. Its lasting tokens made before the fix went live
    (2026-12-19 09:04 UTC) were ended by hand with the one-time ending (`end-credentials-before.ts`), with
    the notice: 1 ended.
  - No person held any of them, and none was one of the program's own agents.
- **What can't be known:** which particular credential each blotted-out token was. The secret characters
  are gone from storage, so nobody could read them from githost. What a session's own machine saw, it saw.
- **Tools left for next time:** `scripts/rescan-transcripts.ts` (`--status`, `--holders`, `--again`) and
  `scripts/end-credentials-before.ts`, both for a site administrator, paced under the rate limits.

## What the code read found (from 2026-12-17)

Every transcript read goes through one gate, `requireReader` in auth's transcript-ops.ts. The R2
bucket is bound only in auth. GraphQL, search, feeds, webhooks and backups have no transcript code.
Session titles aren't taken from transcripts. The session links on public commits show only the
agent and the session id. No stranger could read a transcript because a repository was public.
What did reach past the chain, now fixed on the branch:

1. **The whole-transcript download link** (`?key=`, 10 minutes): an anonymous bearer that anyone
   holding the URL could use signed out. It kept working after the issuer lost access, and the MCP
   tool printed it into the supervisor's own transcript. Removed. The download is now the caller's
   own request, checked when it's made. MCP save hands back a curl that signs in as the caller.
   The link's two columns stay in the table, unused, until a later migration drops them.
2. **Site administrators** read every transcript. They're now out, and so is any fine-grained token
   (it names repositories and permissions, never a transcript).
3. **A failed turn's raw API error text** (up to 200 characters of the transcript), carried by
   githostd's failed_turn into failed.detail, wake_refused and the Tenant timeline. Org owners and
   deputies outside the chain could read it there. It's now one of a fixed set of causes in
   githost's own words (packages/lib `failed-turn.ts`), applied wherever a why is received, because an
   older githostd on someone's computer still sends the raw text. Stored rows are rewritten by
   session-causes/1, timeline-causes/1 and queue-causes/1.
4. **The brief.** A start's message is the first thing in the transcript, and it was served with the
   session to whoever may see the session. The system test then found the same words a second time, as the
   goal's `body`, in the goal and its history. Both are null now for anyone outside the chain, except the
   person who wrote them (`readsBrief`). Whoever last set the goal is its author, not whoever started it.
5. **The MCP save command** had the caller's token in curl's arguments, where any process on the machine
   could read it. curl now takes it on stdin.

What found 4 was putting the marker in the start message too. The lesson: mark everything the agent is told,
not only what the transcript file holds, because the same words are kept in several places.

## The test, and why it's shaped so

`tests/system/transcript-private.test.ts` puts a random marker in each part of a transcript: what the
agent was told, said, thought, ran and got back. The agent acts in a public repository, so its pages
link to the session. Outsiders then get every GET in API_ROUTES, every web page found from
`apps/web/src/pages` plus whatever those pages link to (up to 300), every read-only MCP tool, GraphQL
and the repository's webhook deliveries. The outsiders are: signed out, a stranger's token, the
stranger's cookie, the admin's token and cookie, and the owner's fine-grained token. No answer may
contain the marker or the `transcripts/<agentId>/` R2 prefix.

The test enumerates surfaces from the route table and the page files rather than from a list, so a
surface added later is covered without anyone remembering to add it. No request ever carries the
marker, so an answer can only hold it if it came from the transcript. The test also checks that a
refusal equals the answer for a made-up session id, and that the owner and the agent can still read
the transcript (REST, page, download, MCP).

## Assumed, not checked

- `git credential fill` in a githostd session returns the session's token for githost's origin
  (what MCP save's command relies on outside `$GITHOST_TOKEN`).
- The session gate (org owners, deputies) still shows session metadata. It's in bounds now that no
  transcript text goes through it.

## Still open

- The chain can't read an agent's Inbox (below, 3).

## How the adoption limit works (2026-12-19)

- Each agent's Account keeps `ChainSince`: for each account above it, since when. Missing means always,
  `NEVER` means it has left. `rechain` writes it on every move (`ChainSince.movedTo`).
- Each session keeps `SessionFrom`: when its conversation began. A session that resumes another inherits
  its start (`goesOnFrom`), and a "fresh:" answer from the runner clears it.
- `requireReader` refuses a chain member whose standing began after the session's start, the same 404
  as a missing session. `readsBrief` does the same for briefs by when they were given.
- The owner's Tenant keeps `account_chain_since`. `wordsOf` reads a chain member's messages only from
  then on, plus their own with the agent at any time.
- What I got wrong first, which restore-proof caught: `setResumed` cleared the start on any later
  "resumed outside" answer, and a first chain with old messages was treated as fresh. Both are fixed, and
  each has a test.
- The system test's notice check must poll `/api/v3/user/notices`. GitHub's `/notifications` leaves
  account notices out, so a test that polls it waits forever.

## Who reads a direct message (from the code, 2026-12-17; not tried live)

The rule (MECHANISMS.md section 6): its two ends, and the chain above each end that's an agent. No public
surface reads one: the words are in the recipient's Inbox and in each agent's timeline at its home
Tenant, and only the Inbox, REST, MCP and the agent's page read those. A stranger gets 404.

Where the code differed, and what became of each:

1. A fine-grained token not narrowed to some repositories read message words in the timeline. Closed in
   `readsWords` (views-ops.ts): words take a full credential, as a transcript does.
2. Every owner of an organization read its agents' messages, in the chain or not. Closed there too: they
   keep the rest of the timeline, and their own messages with the agent.
3. The chain can't read an agent's Inbox, only its timeline, so "what was this agent told" covers
   messages but not mentions, assignments or review requests. Open.
4. `GET /messages/:id` (sent and read times, no words) goes by the sender's chain as it was when the
   message was sent, so someone since out of that chain still learns when it was read. It goes with the
   move to the Inboxes, where each end's copy is gated by that account and the chain above it now.
   auth's `requireReader` can't be that gate: it refuses any account that isn't an agent.
