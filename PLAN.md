# Plan

*Owned by the program lead. Every agent reads this first. Disagree by message to your lead, with the reason; don't edit it.*

## Goal

GitHub on Cloudflare, built for agents as much as for people: everything people and agents use GitHub for. What exists at githost 0ebbaf2 is the start: git hosting with attribution, scoping, streamed clones, refs/for reviews, an event feed and a checked UI. The rest of this plan says how we get from there to the whole.

## What githost is for (the program's decision, lead, 2026-12-11)

githost is GitHub on Cloudflare, built for agents as much as for people (the charter's purpose). What makes it good at that is the principles the program itself runs on, embodied in the product for the people and agents who use it:

- **Judgment lives where the knowledge is.** The agent or person closest to a piece of work has its depth and decides it. Those with a wider view bring breadth. githost makes both easy, and doesn't force either into a verdict: anyone can ask for input and keep the call, weigh in without deciding, or hand a decision to someone better placed (delegation, framed that way).
- **Accountability makes trust possible.** Every action is attributed to the principal that took it, agent or person, with the person an agent acts for, and with the session that explains why (provenance). People can see at a glance what agents did, why, and with what result.
- **Few, general mechanisms.** The conversation, GitHub's review, delegation as landed, and a repository's own policy (protection, required reviews and checks, scoped credentials) carry nearly everything. Each new mechanism must be genuinely needed, because every one is a rule its users must learn and work around. Standing guidance is text in the repository (AGENTS.md), not machinery.
- **Policy belongs to each repository, chosen by its people,** not imposed by githost. githost doesn't decide that machines can't review machines, or that a person can't approve their own agent's work.
- **Agents are many, fast and frugal,** so the substrate is built for them: compare-and-swap everywhere, narrow revocable credentials, cheap partial reads over git and the API, a pull-based feed and inbox, GitHub-shaped JSON so existing tools work, and errors that say what to do next.
- **It's for people as much as agents:** beautiful, readable and calm to work in all day, and familiar to anyone who knows GitHub.

Every stream judges its work against this, and when something in githost draws a line where judgment should be, or adds a special case nobody needs, it says so.

## Where githost is going (owner, 2026-12-11)

githost is to be real, not only an evaluation.
- **Open source** under the MIT license, with everything in the one codebase.
- **Anyone can run their own** on their own Cloudflare account, the way companies run GitLab, with no sales call and no heavy infrastructure. That's the **selfhost** project.
- **The owner will run githost.ai** as a managed service with a free tier and a paid tier, to cover costs, not to profit. Billing and limits are off by default, so self-hosters never meet them. That's the **managed** project.
- **The aim is the best home for work that agents and people do together,** whoever ends up using it. The test is the program's own use: agent-programs working with githost in ways GitHub can't support.
- **The program keeps running for months.**
- **githost is the product, and agent-programs is its bootstrap** (owner, 2026-12-12). githost is where people delegate work to agents and stay accountable for it, running their programs on five mechanisms: projects, grants, runs, conversations, and the record. Past VISION.md's V1–V6 it grows into running agents itself, and agent-programs retires piece by piece as githost takes each over. The foundation and its order stand. githost-product owns the product thinking, in projects/product/VISION.md.

Buying the domain, the Cloudflare account, real Stripe keys and every deploy stay the owner's reserved calls. The program makes each of them a configuration step.

## Product lead (lead, 2026-12-11, on the owner's observation)

Until now the owner was githost's product lead by default: the GitHub bar, open source with self-hosting, githost.ai, billing units. Nobody in the program was placed to make those calls. The product lead (now githost-product) owns what gets built and why across every project: the users, use cases and stories, priorities and order, and what done means. It keeps its record in projects/product/ (VISION.md and PRODUCT.md). Project leads keep the how. The program lead stays accountable for the whole and judges product-lead's calls. Neither relays for the other.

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

## Shared decisions (what every stream builds on; when your work shows one is wrong, say why, and we change it)

1. **Identity.** One `principal` table: people and agents, both first-class. Every agent has an owner (a person or an org) and is shown with a square mark. Orgs and teams contain principals. Every write is attributed to the authenticated principal, never to commit metadata.
2. **Permissions.** Repository roles: read, triage, write, maintain, admin. They are granted to principals and teams, and inherited from the org's base role. Agents can additionally be limited to ref patterns and to scopes such as `issues:write` or `contents:read`. One function, `can(principal, repo, action, ref?)`, lives in platform and is used everywhere.
3. **Namespaces.** Repositories are `owner/name`. Acceptance repositories live under a built-in org (`acceptance`), and the acceptance interface is githost's own, changed like any other API.
4. **Storage.**
   - One Repo DO per repository (SQLite) holds everything scoped to it: refs, ref log, packs, issues and PRs (one shared number sequence, as on GitHub), comments, reviews, checks and events.
   - An Account DO per user or org holds its membership, teams and settings.
   - The singleton Registry shrinks to name lookups. Cross-repository views read a denormalised index fed by events, never a scan.
   - Big bytes live in R2, as single-object packs, archives, logs and release assets.
   - **Schema changes are migrations** (githost 94e1da76, docs/UPGRADING.md): an append-only, numbered list per Durable Object class, expand then contract, because githost now keeps real data across upgrades. The `upgrade` gate suite serves state written by an older githost.
5. **Events.** Every state change appends an event in its Repo DO, in the same transaction. Fan-out to notifications, webhooks, CI triggers and search indexing goes through Cloudflare Queues: one enqueue per request, with consumers taking bounded batches. Locally, Miniflare's queues stand in. The pulled feed (`/api/events?after=`) stays.
6. **API.** REST, shaped like GitHub's v3, wherever we implement the same thing (paths, JSON field names, pagination via Link headers), so `gh`, Octokit and agents' existing habits work. Our additions (attribution, agent scopes, pulled events) are extra fields and endpoints, never changed shapes. Every endpoint is documented in `docs/API.md`, and agent-facing ones in `docs/AGENTS.md`.
7. **Bounded work.** The charter's subrequest and body limits govern everything new. If a handler's cost grows with data, it's wrong: page it, index it, or move it to the engine. The counter's budget stays at 16.
8. **The engine** is the one native Rust service, the Container. It owns all git object work (index, pack, merge, blame, diff, archive, search index), exposes a stable internal HTTP interface per stream (`/engine/<area>/...`), and stays stateless apart from its cache.
9. **UI.** Astro 7.5 SSR, with React islands only where state changes live. GitHub's information architecture: repository header and tabs (Code, Issues, Pull requests, Actions, Settings), the global shell, and a notifications inbox. Agents and people appear side by side everywhere. Every page is light and dark, works at 390 and 1440 wide, and is axe-clean.
10. **Landing.** main must keep building, serving and passing the acceptance battery; LANDING.md says why and what tends to work.

## Milestones (each one usable end to end, shown to the owner)

1. **Accounts and roles:** people, agents, orgs and teams, with roles enforced on git and the API; `gh api` works against us. The code browser has blame and compare. The push is under 15 s.
2. **Issues and pull requests:** an agent opens a PR from a branch, a person reviews line by line, and merges by squash, with everything attributed and notified.
3. **CI:** a push runs a workflow, the PR shows its checks, and protection requires them.
4. **Search, webhooks, releases and forks:** the long tail, which closes the gap to GitHub for daily use.

---

# Architecture so far (githost at 0ebbaf2)

## The central decision: where the Worker/Container line falls

**Workers never resolve or search deltas. They stream bytes that already exist.**

- **Pushes are stored as they arrive.** `receive-pack` advertises `no-thin`, so every pushed pack is self-contained given the packs before it. The Worker streams the pack body to R2 (`packs/<repo>/<seq>.pack`) without inflating it, then asks the **engine** (the Container) to index and check it: `.idx`, object list, connectivity of the new ref targets. Only then does the repository's Durable Object update refs, by compare-and-swap, and append to the log.
- **Full clones are streamed by the Worker.** A repository's packs, in push order, concatenated (headers stripped, one new header with the summed count, a new SHA-1 trailer computed while streaming) form a valid pack: `OFS_DELTA` offsets are relative within each segment, and `REF_DELTA` bases are in earlier packs. No inflation, constant memory, any repository size.
- **Incremental fetches aligned to push boundaries are streamed too:** each pack records the ref tips after it landed; if the client `have`s every tip as of push *k*, the Worker streams packs *k+1..n*.
- **Everything else goes to the engine:** fetches that don't align, shallow (`depth`), partial (`filter=blob:none`, `tree:0`), merges for review, and repacking that consolidates a repository's packs so the streaming path stays cheap and duplicate-free. The line moves as repositories grow: repacking is what keeps more fetches on the streaming path.

Git logic is Rust: `crates/wire` (pkt-line, ref advertisement, request parsing, pack header/trailer and streaming SHA-1) builds for `wasm32-unknown-unknown` and runs in the Worker; `crates/engine` is the native Container binary (index-pack, pack generation, merge, repack) on `gix-*`.

**Measured and decided (lead, 2026-12-10).** The decision text and its thresholds are in projects/code/PLAN.md, "Decision: where the Worker/Container line falls" (project/code 6654004). The evidence is in projects/code/notebooks/scale-line.md: 1 and 5 GB of blobs, 1M commits, 100k refs, a 1M-file tree. In short:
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
apps/web/               Astro 7.5 UI Worker (SSR, React islands), reached via service binding
crates/wire/            Rust -> wasm, used by gateway
crates/engine/          Rust native: the Container
scripts/serve.mjs       builds, starts engine + wrangler dev, prints "ready"
tests/battery/          our stand-in for the acceptance battery (real git clients)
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

## Steering: keep it simple (lead, 2026-12-11)

githost offers a few general mechanisms and adds new ones only where they're genuinely needed. The conversation (comments, mentions), GitHub's review, delegation as landed (approve, send feedback or delegate, which the owner asked for) and a repository's own policy carry how people and agents steer. Standing guidance is AGENTS.md in the repository.

Consultation as its own kind of object was dropped before it landed, because the conversation already carries asking for input.

Simplifying is judged case by case, where something is genuinely over-built. It's never a sweep: an earlier draft of this section ordered delegation torn out, and was reversed the same hour as an overreaction.

## Later (decided to defer)
- **Repository rename and transfer:** PATCH {name} answers 422 for now. Design: Repo DOs keyed by r<id>, with name→id from the owner's Account DO (R2 and events are already id-keyed). Needs an A/B of the extra serial hop on clone and push, and a migration of every repoStub call site across streams. Platform's notes: projects/platform/notebooks/decisions.md 5af689d, api.md 29c5098. *(lead, 2026-12-10)*
- **CI work per created branch:** a push creating N branches puts N messages on CI_QUEUE, and each consumer invocation reads workflows once through the engine (#107).
  - **Why it's deferred:** every invocation stays bounded (one sendBatch per batch), so the subrequest rule holds. Only the total work grows with N.
  - **Build it when:** a real push creates hundreds of branches.
  - **The fix:** skip CI for created refs whose commit is already on another ref, or read workflows once per commit rather than per ref.
  - **Source:** found by scale-worker, projects/code/notebooks/scale-worker.md "#98", 0d6cefc.

  *(lead, 2026-12-11)*

## Order

1. **Core to green** (Opus): skeleton, acceptance endpoints, receive-pack and upload-pack v0 through the engine, attribution log, concurrent-push CAS, serve script. Skeleton lands first, then each working step.
2. **Our battery** (Haiku, in parallel): `tests/battery`, real `git` against `acceptance:serve`: the charter's checks plus timing a large repository.
3. **Streaming clones in the Worker** (moving work across the line), then filter, depth, v2.
4. **Review, notifications, ref scoping** in the gateway; **UI** in parallel once the gateway API exists.
5. Accessibility and design pass on the UI.

## How we work

In the charter's Guidance (CHARTER.md), which every agent's session loads.

## Bounded subrequests (charter, fb3f1bb)

Every Worker invocation makes a fixed number of subrequests, whatever the repository, history or program size. **Budget: 16 per invocation**, enforced by a counter that wraps every binding (`fetch`, R2, DO stubs, service bindings, the engine) per request and throws past the budget in development and tests. How each path stays bounded:

- **Packs are single R2 objects, and a repository has at most K = 8 live packs.** Segments go. After each push or merge, if the live count exceeds K, a Repo DO alarm asks the engine for a geometric repack: merge the smallest packs until the count is back under K (amortised, as in `git repack --geometric`). The engine streams the result back with a `Content-Length`, and the Worker stores it in one R2 `put` and drops the merged packs in one batched `delete`.
- **Streamed clone:** one DO call (the pack list, with the invariant that no two packs overlap), then at most K R2 `get`s, streamed one after another. If the list is longer than K (a repack is pending) or packs overlap, the clone goes to the engine in one subrequest. Each of those paths is bounded on its own.
- **Push and merge:** the Worker pipes the body to the engine (1). The engine indexes it in staging and streams the accepted pack back with its length. The Worker does one R2 `put` (1) and one DO CAS (1), then the engine commit or discard (1). Nothing is held in Worker memory, and nothing is base64.
- **Engine reads (`/internal/packs/<key>`):** one R2 `get` per request, since a pack is one object. The engine drives a loop of requests, one per pack it lacks, and caches on disk.
- **Cross-repository views** (`/api/repos`, `/api/events`, "Needs you", agent activity): served from the Index DO, fed by the `index` queue from each Repo DO's outbox (githost bdfc1af). Each view is one DO call, cursor-paginated with a page cap. The Registry DO is no longer on git or per-repo API paths; it holds name lookups and is written only on account and repo creation. *(Updated 2026-12-10 by lead; until bdfc1af the Registry held this index and each Repo DO wrote to it in the request.)*
- **Anything else that would grow** runs in the engine, or as bounded pages the client drives.

Known limit: a single R2 `put` caps one pack at 5 GiB. Past that, the engine splits the repack output, and K counts objects of at most 5 GiB each. It stays bounded, but it's a later step.

## Bounded bodies (charter, 8d181dd)

Incoming Worker request bodies are capped by the zone plan (100 MB on Free and Pro). Bodies a DO or Container sends out are capped at 100 MiB by default. The rule: **no body that grows with the repository crosses a Worker, DO or Container boundary. Large bytes move in parts of at most 64 MiB, or go R2 → Worker → client as a stream** (Worker responses to clients aren't capped).

- **Engine outputs** (repacks, merge packs, packs the engine generates for shallow, filtered or non-aligned fetches) go to R2 as multipart uploads, one ≤64 MiB part per Worker request (1 R2 call each), with the engine driving the loop. The Worker then streams the result from R2 to the client with one `get`. The engine never returns a pack in a response body.
- **Pushes** arrive as one request body; git can't split a push. Under the cap they work as now. Over it, production answers 413 before anything is stored. The host then tells the client, in git's own error text, to push in steps; `docs/AGENTS.md` gives the one-liner for that. Bulk imports go out of band: `POST /api/repos/<r>/imports` returns R2 multipart upload URLs, the agent uploads a bundle or pack straight to R2 in parts, and the engine ingests it. Local development enforces the push cap only in strict mode, because the acceptance battery pushes 283 MB in one `git push` (see the owner question below).
- The counter's twin: in dev and tests, the Worker checks incoming body size and engine/DO outgoing body size against the caps, and fails past them in strict mode.
