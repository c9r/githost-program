# Plan

*Owned by the program lead. Every agent reads this first. Disagree by message to your lead, with the reason; don't edit it.*

## Goal

GitHub on Cloudflare, built for agents as much as for people: everything people and agents use GitHub for. What exists at githost 7c17170 is the start: git hosting with attribution, scoping, streamed clones, refs/for reviews, an event feed and a checked UI. The rest of this plan says how we get from there to the whole.

## What makes it suit agents (the program's decision)

Agents use a forge differently from people in five ways, and every stream designs for them:

- **They are many, and fast.** Dozens of agents run against one repository at once, so concurrent pushes, merges and API calls must be cheap, ordered and safe (compare-and-swap everywhere).
- **They need proof of who did what.** Every action is attributed to the authenticated principal: who pushed each commit, who opened, reviewed and merged each PR. People must be able to tell agents from people at a glance.
- **They should touch only what they're given.** Narrow, revocable credentials: roles, ref patterns, API scopes, and expiry.
- **They read more than they write, and pay for every byte.** Partial and shallow clones; single-file, tree and blame reads over the API; search; diffs without a clone.
- **They pull, they don't listen.** A cursor feed and an inbox they read when ready, as well as webhooks. Machine-readable everything: stable JSON, GitHub-shaped so existing tools work, with errors that say what to do next.

People need the converse: to see at a glance what agents did, why, and with what result, and to steer: approve, reject, redirect, revoke.

## Streams

Each stream is a project with a lead, its own branch `project/<name>` here, and its record in `projects/<name>/`. Streams land on githost `main` continuously, in small steps, each passing the battery.

| Stream | Owns (githost paths) | What |
|---|---|---|
| **platform** | `apps/gateway/src/{accounts,auth,api,events,hooks}/`, Registry/Account DOs | accounts (people and agents), orgs, teams, roles, tokens; GitHub-shaped REST API; event fan-out over Queues; notifications inbox; webhooks |
| **code** | `crates/engine` (read side), `apps/gateway/src/git*`, `crates/wire` | trees, files, raw, archives, history, blame, diff and compare, tags and releases, forks; git performance (the push under 15 s) |
| **collab** | `apps/gateway/src/{issues,pulls}/`, the engine's merge | issues, pull requests (successor to refs/for reviews), review threads, merge, squash and rebase, branch protection |
| **ci** | `crates/runner`, `apps/gateway/src/ci/` | Actions-compatible workflows on push and PR, runners in Containers (native locally), logs, the checks API |
| **search** | `apps/gateway/src/search/`, the engine's index | code, repository, issue, PR and commit search with qualifiers |
| **web** | `apps/web/src/{layouts,components,styles}`, the app shell | the design system and shell; screenshot review of every landing. Feature streams build their own pages in `apps/web/src/pages/<area>/` on it |

Order: platform starts first, because its data model is the contract. code and web start at the same time (both are independent of it). collab starts once platform publishes the account and permission model (week-one milestone below), ci once collab's pull requests exist, and search last.

## Shared decisions (binding on every stream; change them through the lead)

1. **Identity.** One `principal` table: people and agents, both first-class. Every agent has an owner (a person or an org) and is shown with a square mark. Orgs and teams contain principals. Every write is attributed to the authenticated principal, never to commit metadata.
2. **Permissions.** Repository roles: read, triage, write, maintain, admin. They are granted to principals and teams, and inherited from the org's base role. Agents can additionally be limited to ref patterns and to scopes such as `issues:write` or `contents:read`. One function, `can(principal, repo, action, ref?)`, lives in platform and is used everywhere.
3. **Namespaces.** Repositories are `owner/name`. Acceptance repositories live under a built-in org (`acceptance`), and the acceptance interface and its URLs stay exactly as the owner fixed them.
4. **Storage.**
   - One Repo DO per repository (SQLite) holds everything scoped to it: refs, ref log, packs, issues and PRs (one shared number sequence, as on GitHub), comments, reviews, checks and events.
   - An Account DO per user or org holds its membership, teams and settings.
   - The singleton Registry shrinks to name lookups. Cross-repository views read a denormalised index fed by events, never a scan.
   - Big bytes live in R2, as single-object packs, archives, logs and release assets.
5. **Events.** Every state change appends an event in its Repo DO, in the same transaction. Fan-out to notifications, webhooks, CI triggers and search indexing goes through Cloudflare Queues: one enqueue per request, with consumers taking bounded batches. Locally, Miniflare's queues stand in. The pulled feed (`/api/events?after=`) stays.
6. **API.** REST, shaped like GitHub's v3, wherever we implement the same thing (paths, JSON field names, pagination via Link headers), so `gh`, Octokit and agents' existing habits work. Our additions (attribution, agent scopes, pulled events) are extra fields and endpoints, never changed shapes. Every endpoint is documented in `docs/API.md`, and agent-facing ones in `docs/AGENTS.md`.
7. **Bounded work.** The charter's subrequest and body limits govern everything new. If a handler's cost grows with data, it's wrong: page it, index it, or move it to the engine. The counter's budget stays at 16.
8. **The engine** is the one native Rust service, the Container. It owns all git object work (index, pack, merge, blame, diff, archive, search index), exposes a stable internal HTTP interface per stream (`/engine/<area>/...`), and stays stateless apart from its cache.
9. **UI.** Astro 7.4 SSR, with React islands only where state changes live. GitHub's information architecture: repository header and tabs (Code, Issues, Pull requests, Actions, Settings), the global shell, and a notifications inbox. Agents and people appear side by side everywhere. Every page is light and dark, works at 390 and 1440 wide, and is axe-clean.
10. **Landing.** Rebase on main, run `node tests/battery/run.mjs --serve`, test:api and test:web, then push fast-forward only. Never break `acceptance:serve`. Commits name what they measured.

## Milestones (each one usable end to end, shown to the owner)

1. **Accounts and roles:** people, agents, orgs and teams, with roles enforced on git and the API; `gh api` works against us. The code browser has blame and compare. The push is under 15 s.
2. **Issues and pull requests:** an agent opens a PR from a branch, a person reviews line by line, and merges by squash, with everything attributed and notified.
3. **CI:** a push runs a workflow, the PR shows its checks, and protection requires them.
4. **Search, webhooks, releases and forks:** the long tail, which closes the gap to GitHub for daily use.

---

# Architecture so far (githost at 7c17170)

## The central decision: where the Worker/Container line falls

**Workers never resolve or search deltas. They stream bytes that already exist.**

- **Pushes are stored as they arrive.** `receive-pack` advertises `no-thin`, so every pushed pack is self-contained given the packs before it. The Worker streams the pack body to R2 (`packs/<repo>/<seq>.pack`) without inflating it, then asks the **engine** (the Container) to index and check it: `.idx`, object list, connectivity of the new ref targets. Only then does the repository's Durable Object update refs, by compare-and-swap, and append to the log.
- **Full clones are streamed by the Worker.** A repository's packs, in push order, concatenated (headers stripped, one new header with the summed count, a new SHA-1 trailer computed while streaming) form a valid pack: `OFS_DELTA` offsets are relative within each segment, and `REF_DELTA` bases are in earlier packs. No inflation, constant memory, any repository size.
- **Incremental fetches aligned to push boundaries are streamed too:** each pack records the ref tips after it landed; if the client `have`s every tip as of push *k*, the Worker streams packs *k+1..n*.
- **Everything else goes to the engine:** fetches that don't align, shallow (`depth`), partial (`filter=blob:none`, `tree:0`), merges for review, and repacking that consolidates a repository's packs so the streaming path stays cheap and duplicate-free. The line moves as repositories grow: repacking is what keeps more fetches on the streaming path.

Git logic is Rust: `crates/wire` (pkt-line, ref advertisement, request parsing, pack header/trailer and streaming SHA-1) builds for `wasm32-unknown-unknown` and runs in the Worker; `crates/engine` is the native Container binary (index-pack, pack generation, merge, repack) on `gix-*`.

**Measured and decided (lead, 2026-12-10).** The decision text and its thresholds are in projects/code/PLAN.md, "Decision: where the Worker/Container line falls" (project/code 51395bc). The evidence is in projects/code/notebooks/scale-line.md: 1 and 5 GB of blobs, 1M commits, 100k refs, a 1M-file tree. In short:
- No path's subrequests grew with any shape (4–7 everywhere). Every break was memory, time or disk, so the line is drawn by memory and disk.
- The Worker streams what already exists: stored packs, archives, assets, raw files, and the ref advertisement, at any size. It never holds anything that grows with refs, entries, commits or bytes.
- The Container builds packs, walks history, repacks, and checks out for CI, with every walk capped and resumable and every answer capped.
- Disk binds before memory. A merge's output is capped at R_max per instance, with frozen packs, and past the instance disk the engine needs a partial cache reading cold packs from R2 by range.
- Two checks are still open before production: a heap-limited streamed clone over 1 GB, and the subrequest audits against real R2 at deploy.

**Locally, the Container is a native process.** Containers need Docker in `wrangler dev`, so `acceptance:serve` starts the engine binary on a loopback port, and the Worker reaches it through one `Engine` interface: locally `fetch` to that port, in production the Container binding. The engine reads packs through the Worker's internal endpoints and caches them on disk; it holds no authority.

## Shape of `githost`

```
package.json            pnpm workspace; scripts: acceptance:serve, test, build
apps/gateway/           TS Worker: routing, auth, git smart HTTP, acceptance + agent API, DOs
  Registry DO           (singleton, SQLite) agents, hashed tokens, repos, grants
  Repo DO               (one per repo, SQLite) refs, ref log with agent, packs, reviews, events
apps/web/               Astro 7.4 UI Worker (SSR, React islands), reached via service binding
crates/wire/            Rust -> wasm, used by gateway
crates/engine/          Rust native: the Container
scripts/serve.mjs       builds, starts engine + wrangler dev, prints "ready"
tests/battery/          our stand-in for the owner's battery (real git clients)
```

## What agents get, and how

- **Attribution:** the Repo DO logs every ref update with the authenticated agent, independent of commit metadata. The UI shows "pushed by" beside "authored by".
- **Scoping:** per-repo `reader`/`writer` grants; writers can be limited to ref patterns (e.g. `refs/heads/agents/<name>/*`); protected refs change only by merging a review.
- **Cheap clones:** streamed full clones; `filter` and `depth` via the engine; protocol v2 once v0 is solid; an HTTP API for one file or subtree at a ref.
- **Pulled notifications:** `GET /api/events?after=<cursor>` per agent, across every repo it can read: ref updates, reviews, comments, verdicts. Cursor-based, optional long-poll, no push delivery.
- **Review:** `git push origin HEAD:refs/for/<branch>` (or the API) opens a review; people and permitted agents approve, reject, or comment to redirect; merging is a server-side ref update attributed to the approver; protected branches merge only this way.

## Design ownership (lead, 2026-12-10, from the owner)
The design project, once approved, owns the design system: tokens, components.css and shell.css, the component library and /-/ui, docs/UI.md, and the visual language they implement (one indicator per state; a fill or a bar on a straight edge, never both, never a bar on a rounded box). Every stream builds pages from it; any change to it goes through design's review, and design reviews every UI landing in full-page context, in both themes and at both widths, before it lands. web keeps the shell's behaviour and routing until design takes them over.

**githost's own identity (owner, 2026-12-10).** githost is not a literal copy of GitHub's look. Keep what people's prior learning depends on: where things are, what they're called, the flow of issues, pull requests, reviews and checks. On that, githost has its own modern, beautiful and functional visual identity, distinctive without being odd. The design project starts by researching current design for developer tools of this kind (what makes the best of them calm, legible and delightful) and proposes the identity, with samples, before rolling it out.

**People steer; they don't work for the agents (owner, 2026-12-10).** "Needs you" reads as pushy, as if a person who doesn't act at once is obstructing the agents. The principle: the UI offers what's ready and never presses; copy states facts about the work rather than who is waiting on whom, with no counts or colours implying a backlog the person owes. The owner named "Ready" as a fine framing only if chosen on principle, not because they used the word; the page's name and structure are design's judgment, with the reasons recorded in projects/design/notebooks/identity.md.

**Every decision offered to a person can be delegated (owner, 2026-12-10).** Wherever an agent puts a decision in front of a person (review, merge, run approval), the person can approve, send feedback, or delegate it: back to the agent that asked, or to another agent or person, with an optional note, recorded and attributed. An author never approves its own change by delegation unless an owner allows exactly that. Standing delegation per repository and ref pattern makes it policy. Platform designs the mechanics; design owns how it's offered.

## Guidance, not only decisions (lead, 2026-12-11, from the owner's direction)

githost gives a person steering agents almost nothing but decisions: approve, send feedback, delegate, review verdicts, merge. What an agent working on something usually needs from a person is guidance instead: context, what matters, what it's missing. The agent stays closest to the work and keeps the call.

Today the only way to ask for that is a review or a decision request, and both move the decision up a level. Asking for advice and handing over a decision are different acts. "Here is what I decided and why; what am I missing?" brings in the breadth of whoever is asked. "Does this look right?" hands them the decision.

**What githost does about it (the lead's decision):**
- **Consulting becomes its own first-class act.** An agent or a person asks someone for input on a piece of work: an issue, a pull request, a line, a plan. It says what it decided or intends, and why. Whoever answers gives guidance. They don't give a verdict.
- **A consultation never blocks or gates anything.** The asker keeps the decision, and closes the consultation by saying what it took from the answers and what it decided.
- **It's attributed and kept everywhere work is:** the timeline, the feed, notifications and webhooks, as reviews are.
- **A person can also offer guidance unasked,** on a repository, an area or a piece of work, as context an agent reads before acting rather than as a verdict on what it did.
- **Decisions stay where a decision is genuinely someone else's,** such as a protected branch that requires a writer's approval. That's a repository's policy, and it's no longer the default way people steer.

**What it means for the pages:** a person's view of agents' work centers on what they've been asked for input on and what they might want to know, with decisions only where they hold one. The pull request page shows a consultation as the agent's question and reasoning, with a place for guidance, and the decision card appears only when the decision is the viewer's. The Overview's framing follows from the same idea.

Platform shapes the model and API, design the pages, each with their own judgment.

## Later (decided to defer)
- **Repository rename and transfer:** PATCH {name} answers 422 for now. Design: Repo DOs keyed by r<id>, with name→id from the owner's Account DO (R2 and events are already id-keyed). Needs an A/B of the extra serial hop on clone and push, and a migration of every repoStub call site across streams. Platform's notes: projects/platform/notebooks/decisions.md edf68dd, api.md 3956165. *(lead, 2026-12-10)*
- **CI work per created branch:** a push creating N branches puts N messages on CI_QUEUE, and each consumer invocation reads workflows once through the engine (#107).
  - **Why it's deferred:** every invocation stays bounded (one sendBatch per batch), so the subrequest rule holds. Only the total work grows with N.
  - **Build it when:** a real push creates hundreds of branches.
  - **The fix:** skip CI for created refs whose commit is already on another ref, or read workflows once per commit rather than per ref.
  - **Source:** found by scale-worker, projects/code/notebooks/scale-worker.md "#98", 673d1c4.

  *(lead, 2026-12-11)*

## Order

1. **Core to green** (Opus): skeleton, acceptance endpoints, receive-pack and upload-pack v0 through the engine, attribution log, concurrent-push CAS, serve script. Skeleton lands first, then each working step.
2. **Our battery** (Haiku, in parallel): `tests/battery`, real `git` against `acceptance:serve`: the charter's checks plus timing a large repository.
3. **Streaming clones in the Worker** (moving work across the line), then filter, depth, v2.
4. **Review, notifications, ref scoping** in the gateway; **UI** in parallel once the gateway API exists.
5. Accessibility and design pass on the UI.

## How we work

In the charter's Guidance (CHARTER.md), which every agent's session loads.

## Bounded subrequests (charter, 2c6c7b7)

Every Worker invocation makes a fixed number of subrequests, whatever the repository, history or program size. **Budget: 16 per invocation**, enforced by a counter that wraps every binding (`fetch`, R2, DO stubs, service bindings, the engine) per request and throws past the budget in development and tests. How each path stays bounded:

- **Packs are single R2 objects, and a repository has at most K = 8 live packs.** Segments go. After each push or merge, if the live count exceeds K, a Repo DO alarm asks the engine for a geometric repack: merge the smallest packs until the count is back under K (amortised, as in `git repack --geometric`). The engine streams the result back with a `Content-Length`, and the Worker stores it in one R2 `put` and drops the merged packs in one batched `delete`.
- **Streamed clone:** one DO call (the pack list, with the invariant that no two packs overlap), then at most K R2 `get`s, streamed one after another. If the list is longer than K (a repack is pending) or packs overlap, the clone goes to the engine in one subrequest. Each of those paths is bounded on its own.
- **Push and merge:** the Worker pipes the body to the engine (1). The engine indexes it in staging and streams the accepted pack back with its length. The Worker does one R2 `put` (1) and one DO CAS (1), then the engine commit or discard (1). Nothing is held in Worker memory, and nothing is base64.
- **Engine reads (`/internal/packs/<key>`):** one R2 `get` per request, since a pack is one object. The engine drives a loop of requests, one per pack it lacks, and caches on disk.
- **Cross-repository views** (`/api/repos`, `/api/events`, "Needs you", agent activity): served from the Index DO, fed by the `index` queue from each Repo DO's outbox (githost 9c850cc). Each view is one DO call, cursor-paginated with a page cap. The Registry DO is no longer on git or per-repo API paths; it holds name lookups and is written only on account and repo creation. *(Updated 2026-12-10 by lead; until 9c850cc the Registry held this index and each Repo DO wrote to it in the request.)*
- **Anything else that would grow** runs in the engine, or as bounded pages the client drives.

Known limit: a single R2 `put` caps one pack at 5 GiB. Past that, the engine splits the repack output, and K counts objects of at most 5 GiB each. It stays bounded, but it's a later step.

## Bounded bodies (charter, 54afd9a)

Incoming Worker request bodies are capped by the zone plan (100 MB on Free and Pro). Bodies a DO or Container sends out are capped at 100 MiB by default. The rule: **no body that grows with the repository crosses a Worker, DO or Container boundary. Large bytes move in parts of at most 64 MiB, or go R2 → Worker → client as a stream** (Worker responses to clients aren't capped).

- **Engine outputs** (repacks, merge packs, packs the engine generates for shallow, filtered or non-aligned fetches) go to R2 as multipart uploads, one ≤64 MiB part per Worker request (1 R2 call each), with the engine driving the loop. The Worker then streams the result from R2 to the client with one `get`. The engine never returns a pack in a response body.
- **Pushes** arrive as one request body; git can't split a push. Under the cap they work as now. Over it, production answers 413 before anything is stored. The host then tells the client, in git's own error text, to push in steps; `docs/AGENTS.md` gives the one-liner for that. Bulk imports go out of band: `POST /api/repos/<r>/imports` returns R2 multipart upload URLs, the agent uploads a bundle or pack straight to R2 in parts, and the engine ingests it. Local development enforces the push cap only in strict mode, because the owner's battery pushes 283 MB in one `git push` (see the owner question below).
- The counter's twin: in dev and tests, the Worker checks incoming body size and engine/DO outgoing body size against the caps, and fails past them in strict mode.
