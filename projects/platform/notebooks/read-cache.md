# Read caches kept by the owning DO: which read paths get one

plat-record, 2026-12-15, for platform-lead (from lead and the owner). **Decided** (platform-lead,
2026-12-15): all three open points accepted; folded into system-design.md, "Read caches kept by the owning DO".

## The owner's point, and what KV can and can't do

Every read path that doesn't need strict sequential consistency, and isn't bounded some other way,
gets a KV read cache. The DO that owns the data keeps it current. Reads spread across the edge
instead of funneling through one DO or Container. The DO stays the single writer and the source of
truth. Reads that can't be stale go to the DO: a ref update's compare-and-swap, a permission check at
write time.

What KV is (Cloudflare's docs, read 2026-12-15):
- **Eventually consistent:** a write can take "up to 60 seconds or more" to show in other
  locations. A reader can't shorten that below `cacheTtl`, whose minimum is 30 s (reduced from 60 s
  in January 2026). A missing key is cached the same way.
- **No purge:** a delete propagates as slowly as a write.
- **1 write per second per key.** Unlimited across keys.
- **A bulk `get` of many keys is one subrequest.**
- Values up to 25 MiB.

So KV suits **content**: what a page or an answer shows. It doesn't suit **authority**: whether this
reader may see it now. A revocation or a repository made private has to take effect on the next
request (system-design.md, "A seal says who; never what they may do"), and KV can't promise that
within a minute. The design below keeps the two apart everywhere.

## The shape

### 1. Every cached read passes a gate first, and the gate is never KV

A KV value is never a capability. A request reads KV only after its gate has said this reader may
see this repository (or account) now.
- **The gate for a private repository, or for any agent,** is the Repo DO's access read: its own
  rows, plus the Tenant's `/reach/role`, which carries the agent's grant and its version. That's
  one small indexed read, and nothing heavier. The DO no longer assembles the page, calls the
  engine or renders. The funnel that's left per private repository is one row read per request.
  Agents always take this gate, even on public repositories, because their grant (repos, refs,
  paths) and its version are checked there.
- **The gate for a public repository, for a person or a stranger,** is visibility alone. Reading it
  at the DO would funnel a hot repository's whole audience through one object, which platform-lead
  already rejected for the stranger page cache (edge-cache.md, option B).
  - Proposal: a **visibility beacon**. A tiny `GET /-/vis/<repoId>` on web's cached entrypoint,
    served through Workers Caching, tagged `repo:<repoId>`, and purged by the same Instant Purge
    that edge-cache.md's decision A adds to every visibility-changing route. It costs 1
    subrequest, and a repository made private stops answering "public" everywhere within the
    purge's seconds, not KV's minute.
  - Limits: it rests on the same production-only guarantee as decision A, since Workers Caching
    doesn't run locally. It has the same 5 s TTL backstop, and its miss reads the DO.
  - If the beacon is refused, the fallback is the DO gate for everyone, and KV still removes the
    DO's assembly work.
- **Not proposed:** caching a member's or collaborator's reach anywhere, even purgeably. That would
  turn the immediate revocation of a removed member into a window. Changing that rule is the claims
  section's owner's call, and nothing here needs it.

### 2. What KV holds: two kinds of value

- **Content-addressed (immutable):** anything computed from objects named by oid. Examples: a tree,
  a blob, a commit and its diff, blame, a compare, rendered markdown.
  - Keyed by repository, oid, the request's parameters and the producer's version.
  - Never stale, so there's nothing to keep current. Whoever computes the value writes it through
    on a miss (RepoService, after the engine answers).
  - This is the big win: it takes code reads off the engine Container, the most expensive funnel.
- **Views (mutable):** a DO's own projections, published by that DO on its own events. Examples:
  header facts, ref lists, first pages of lists, threads, the record, run summaries.
  - Each value carries the DO's `seq` at publication.
  - Each key is rewritten at most once a second: the DO marks dirty views in the event's
    transaction, and an actor message publishes them.
  - The message is must-not-be-lost, because a lost one would leave a view stale indefinitely. It
    puts ≤ 8 keys per invocation and pages the rest through the queue, so the subrequests are fixed.
  - Each put has an `expirationTtl` (1 h), so a view nobody republishes heals by falling back to
    the DO.

### 3. Read-your-writes

A writer must see their own write, and an agent that pushes and then reads expects to. The fronts'
`x-githost-bookmark` already carries the DO's position after a write. A view read from KV whose `seq`
is behind the request's bookmark for that DO is ignored, and the read goes to the DO. Everyone else
may see a view up to KV's minute old.

### 4. A miss is never absence

A KV miss, or a view older than the bookmark, reads the DO (or the engine), and the read refills
the key. Mutable views have no negative entries: an absent key means "ask the DO".

### 5. Keys and their scope

Keys carry the `repoId` (or account id), never a name. So a rename, a transfer, or a new repository
taking an old name can't reach another repository's values. Content is never shared across
repositories by oid alone: a private repository's oid can't be read through a public one's key.

## The table

"Gate" is §1's. "Publishes" means the owning DO writes the view in its actor queue, debounced to
1 write per second per key.

| Read path (where it funnels today) | KV cache? | Why | Key, and what writes it | Revocation and private repositories |
|---|---|---|---|---|
| Repository header facts: name, description, visibility, default branch, open issue, pull and branch counts (Repo DO; on every repository page and `GET /repos/:o/:r`) | **Yes**, a view | Read on every page and API call. Display only; a minute stale is fine | `repo/<id>/header`. Repo DO publishes on settings, issue or pull open and close, and ref create or delete | Gate first. The value holds nothing the gate hasn't passed. `viewerCan` (write, admin) is the reader's authority, so it comes from the gate, never the view |
| Name resolution `owner/repo` → repoId (D1 `directory`) | **No** | Not a DO funnel: D1's read replication (Sessions API) spreads it. A stale name in KV would serve the wrong repository for a minute after a rename and reuse | stays D1 | n/a: holds no authority |
| Branch and tag lists, the ref picker, REST branches (Repo DO) | **Yes**, first page only | Hot on busy repositories. Display tolerates a minute. Deeper pages are rare | `repo/<id>/refs/{heads,tags}/p1` (first 100, by name). Repo DO publishes on ref update; a push burst is one write a second. Hidden refs (`refs/archive/*`, the merge queue's) never go in | Gate first. Narrows system-design's "refs are never in KV": a display copy, never read by git or by a write |
| git advertisement: `info/refs`, `ls-refs` for upload-pack and receive-pack (Repo DO) | **No** | Push needs current olds, or its CAS fails and every retry fails for up to a minute. Agents push and then ls-remote. The clone's fetch reads the DO for its plan and grant anyway, so caching the advertisement saves one small read at most | stays DO | n/a |
| git fetch plan and pack grant (Repo DO; bytes from engine and R2) | **No** | A grant is minted per request and is authority. The bytes already bypass the DO (system-design, "Bytes never pass through a DO") | stays DO | n/a |
| Trees, blobs, raw, blame, a commit and its diff, compare, log at an oid (engine Container via `/code/*`) | **Yes**, content-addressed | Immutable, so never stale. The engine Container is the costliest funnel. A ref resolves to an oid through the refs view, or at the DO when the bookmark says so | `code/<id>/<action>/<oid>[/<oid2>]/<sha256(params)>/<engineVersion>`. RepoService writes through on a miss. Values over 1 MiB are never stored (a blob streams from the engine) | Gate first, which applies an agent's grant to paths and refs before the read. A repository made private keeps its values, unreachable behind the gate |
| Rendered markdown: README, bodies, record files (KV `rendered`, today) | **Yes**, as built | Already content-hash keyed with the renderer's version | unchanged | Gate first, as today |
| Archives, zip and tar (engine; large) | **No** in KV | Too large. Keep them in R2 by oid, served with immutable headers | R2 `archives/<id>/<oid>.<fmt>` | Gate first |
| Issue and pull lists: open and closed first pages in the default sort (Repo DO; REST lists, list pages) | **Yes**, the default first pages | Most list reads are page 1 in the default sort. Filtered or searched lists vary too much to key | `repo/<id>/{issues,pulls}/{open,closed}/p1`. Repo DO publishes on open, close, edit, label and assign | Gate first. Filtered lists go to the DO |
| An issue or pull request with its timeline (Repo DO) | **Yes**, a view per thread | A popular thread is read far more than written. A comment storm is one write a second. The commenter reads their own comment through the bookmark | `repo/<id>/thread/<n>` (head, body, first 100 timeline items, counts). Repo DO publishes on every event of that thread | Gate first. Review state that depends on the reader (pending reviews, drafts) is never in the view; it comes from the DO |
| Pull request files and diff (engine) | **Yes**, content-addressed | Keyed by base and head oids, as for code | as code: `code/<id>/diff/<base>/<head>/…` | as code |
| Repository activity and the ref log, first page (Repo DO `/log`) | **Yes**, first page | Read with the repository page; changes with pushes | `repo/<id>/activity/p1`. Repo DO publishes on ref update | Gate first |
| The record: overview, project pages, boards, decisions (Repo DO record aspect) | **Yes**, a view per project page | Recomputed only by a record pass, which already batches pushes, so the write rate is low by construction | `repo/<id>/record/<sha256(project path)>`. The record pass publishes the pages its diff touched, ≤ 8 per message, paging the rest | Gate first. "For you" is per reader and comes from the reader's Inbox, never the view |
| CI: runs list, a run's and a job's summary (Repo DO); logs (R2) | **Yes** for the list's first page and finished runs; live runs from the DO | Status changes are frequent while a run is live, and finished runs never change. Logs are already in R2 | `repo/<id>/runs/p1`, debounced; `repo/<id>/run/<runId>`, written once when the run finishes. Live logs stream from R2 as today | Gate first. A job's secrets are never in a view |
| Releases and the tags page (Repo DO) | **Yes** | Read far more than written | `repo/<id>/releases/p1`, `repo/<id>/release/<tag sha256>`. Repo DO publishes on release events | Gate first. A draft release is never in the view |
| Profiles of people, organizations and agents (AccountDomain) | **Yes**, the public profile | Every page names people. The Account changes rarely | `account/<id>/profile` (login, name, avatar URL, bio, public counts). AccountDomain publishes on a profile change | Public fields only, so it needs no gate. A hidden email, private memberships and an agent's grant or budget never go in. A deleted account publishes a tombstone, and a miss reads the Account |
| Organization members and teams (Tenant DO) | **Public members only** | Private membership is authority-adjacent and per reader | `tenant/<id>/members/public/p1`. Tenant publishes on membership change | A member list that includes private members reads the Tenant, which checks the reader is a member |
| Directory lookups: logins ↔ ids, names by ids (D1 `directory`) | **No** | Not a DO funnel; D1 read replication | stays D1 | n/a |
| Repository listings: a user's or org's repositories (D1 `directory` and `facts`) | **No** | Filtered per reader (private repositories the reader reaches), so a shared key can't hold it. D1 replicas spread it | stays D1 | the reader's reach is read per request, as today |
| Search (D1 `facts`, FTS) | **No** in KV | Keys are queries, an unbounded space with low reuse. A stranger's search page can ride Workers Caching later if it shows up hot | stays D1 | results are filtered per reader, as today |
| Inbox, notifications, Home's "for you", watching (InboxDomain, one per principal) | **No** | Private to one reader, and already sharded per principal, so it funnels nothing across readers | stays DO | n/a |
| Settings, access and collaborators, branch protection, tokens, billing, runners, invitations | **No** | Authority data, read by admins rarely, and must be current | stays DO | n/a |
| Permission and reach (`/reach/role`, `viewerCan`, the grant version) | **No, never** | Authority (system-design's rule) | stays DO | it is the gate |
| Agents' pages, sessions, transcripts (AccountDomain; R2) | **No** for status; transcripts as they are | Status is live and visible only to the owner and the agent's chain. Transcripts are already in R2 | stays as is | read per request by the Account |
| MCP tools and REST v3 | as their rows above | mcp and api call the same typed clients, so they take the same views behind the same gate | the same keys | the same gate |
| Images, avatars, critter art; docs; OG images | as built | Already KV `assets`, static assets or Workers Caching | unchanged | public by nature |

## What it costs, and what checks it

- **A page's subrequests stay fixed:** the gate (1), one bulk KV `get` of all its views and content
  (1), and only on a miss, the DO or the engine. A miss refills at most the keys the page asked for.
- **A publish message makes ≤ 8 KV puts** and pages the rest through the queue. Each route and
  message declares its bound, as every route does today.
- **KV writes** are billed per write. Debouncing at 1 per second per key bounds a busy repository
  to a few writes per second in total, under the per-key limit by construction.
- **Locally,** Miniflare's KV is strongly consistent, so the tests can't catch staleness. Each view's
  test asserts three things: the publisher writes on its events; a reader whose bookmark is ahead
  goes to the DO; a gate refusal returns before any KV read. The visibility beacon's purge is
  checked at the binding boundary, as for edge-cache.md's decision A.

## Open, for platform-lead

1. **The visibility beacon (§1).** It is what lets a hot public repository's readers skip the DO.
   Without it, KV removes the DO's work, but not its one access read per request.
2. **Narrow "refs are never in KV"** to "never read by git or by a write" for the refs view.
3. **Where the publisher lives:** one `publish` aspect per Domain (Repo, Account, Tenant) that the
   other aspects mark, rather than each aspect writing KV itself, so the debounce and the bound are
   in one place.
