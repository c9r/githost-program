# transcript-guard: no transcript outside its chain

The owner's rule (requirements.md, "Every mechanism" and §7): an agent's session transcript, or any
part of it, is read only by the agent itself, its person owner and its chain. Not signed out, not a
stranger, not a site administrator, and never because a repository is public. A refusal reads like a
session that doesn't exist.

## Where it stands (2026-12-17)

Branch `platform/transcript-guard-1` on githost, sent to platform-head for review. It hasn't landed yet.

- Fixes are in and pushed. Verified: tsc is clean in auth, api and mcp; auth's transcript,
  transcript-leaks and session tests pass (129).
- Still to run: githostd's `a_turn_that_failed_or_waits_is_told_from_one_that_answered`, mcp's
  tools and bounds tests, then `tests/system/transcript-private.test.ts` on serve:system, plus the
  walk. All of these are queued for machine turns.
- Next: once it's green and on main, send runner-lead and agent-life the SHA and the test's path.
  agent-life runs the test on every transcript landing (agreed).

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
