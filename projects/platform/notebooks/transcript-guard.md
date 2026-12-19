# transcript-guard: no transcript outside its chain

The rule (requirements.md, "Every mechanism" and section 7): an agent's session transcript, or any part
of it, is read only by the agent itself, its person owner and its chain. A transcript holds everything
the agent saw, ran and was told, so no one else reads it: not someone signed out, a stranger or a site
administrator, and never because a repository is public. A refusal reads like a session that doesn't exist.

## Where it stands (2026-12-17, evening)

- **Fixes and test:** `platform/transcript-guard-1` (15421af0f7), in `platform/train-1`, which is landing.
- **The system test passed** twice on a running githost: locally (3,025 answers to 6 outsiders held no
  part of the transcript, and the chain still read it), and on GitHub against the train at 8c2e34fd40. No
  gate suite runs `tests/system`, so run it by name after changing anything that reads a transcript.
- **Follow-up:** `platform/transcript-guard-2`. The runner queue turns a failed turn's words into a cause
  itself, because a computer running an older githostd still sends the raw text. And an agent's messages
  in its timeline are read by the agent, its person owner and its chain alone.
- **Next:** give the system test a direct message's marker once messages move to the Inboxes (events-log).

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
   Migration transcript/0004 drops the columns, which is destructive, so the rollback floor moves
   after deploy.
2. **Site administrators** read every transcript. They're now out, and so is any fine-grained token
   (it names repositories and permissions, never a transcript).
3. **A failed turn's raw API error text** (up to 200 characters of the transcript), carried by
   githostd's failed_turn into failed.detail, wake_refused and the Tenant timeline. Org owners and
   deputies outside the chain could read it there. It's now one of a fixed set of causes in
   githost's own words.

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

- Rows githost.ai stored before the fix (`Session.wakeRefused`, `timeline_session.detail`) may hold a
  failed turn's raw text. Its readers are the agent's chain, its organization's owners and, in the
  session's own record, deputies; never the public.

## Who reads a direct message (from the code, 2026-12-17; not tried live)

The rule (MECHANISMS.md section 6): its two ends, and the chain above each end that's an agent. No public
surface reads one: the words are in the recipient's Inbox and in each agent's timeline at its home
Tenant, and only the Inbox, REST, MCP and the agent's page read those. A stranger gets 404.

Where the code differed, and what became of each:

1. A fine-grained token not narrowed to some repositories read message words in the timeline. Closed in
   transcript-guard-2 (`readsWords` in views-ops.ts): words take a full credential, as a transcript does.
2. Every owner of an organization read its agents' messages, in the chain or not. Closed there too: they
   keep the rest of the timeline, and their own messages with the agent.
3. The chain can't read an agent's Inbox, only its timeline, so "what was this agent told" covers
   messages but not mentions, assignments or review requests. Open.
4. `GET /messages/:id` (sent and read times, no words) goes by the sender's chain as it was when the
   message was sent, so someone since out of that chain still learns when it was read. It goes with the
   move to the Inboxes, where each end's copy is gated by that account and the chain above it now.
   auth's `requireReader` can't be that gate: it refuses any account that isn't an agent.
