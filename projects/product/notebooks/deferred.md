# Deferred on purpose: what githost doesn't build, and why

*githost-product, 2026-12-13, from the deferred-work inventory. The inventory swept everything githost's main and the program's records leave open: "not yet", "deferred", "for now", "later", "next", parked and unbuilt. It covered githost's docs, ARCHITECTURE.md and code, and every project's STATUS, PLAN and notebooks on its branch. Each real gap became an issue in its owner's folder. What's below is the rest: work someone chose not to do, each with the reason and what would reopen it. Fetch filters, deepen-not, incremental fetches, repack and the partial cache are platform's own inventory, not here.*

*Moving something here takes a reason. Moving it out takes only an issue.*

## Missing: where the first pass stopped

*Added 2026-12-15 by product-head. How githost works now doesn't define how it should work (the charter). These were written up below as choices, with reasons, and I found no sign anyone had decided githost should be this way. They're gaps, in the order I think they matter.*

1. **Most of GitHub Actions' ecosystem:** `uses:` beyond four built-in actions, `container:` and `services:`. The reason given was that agents' own scripts don't need them. But someone bringing a repository here brings its workflows, and nearly all of those use marketplace actions. What's right is that they run third-party code, so they need the container's isolation and a way out to the network. runner-cloud and platform have both in hand.
2. **`on: workflow_run` and `on: schedule`.** Both are accepted and never start anything, and so are `issues` and `workflow_call` (docs/using/ci.md says so). A workflow that's accepted and silently never runs is worse than one that's refused, so until they work, say so when the file is pushed.
3. **A page for CI's caches,** for someone who needs to see or clear one. Today it's the API only.
4. **More than 100 annotations in the Files tab.** The rest are left out, and the API has them. At least the page should say so.


## Not built, because githost does it another way

- **Branch protection's `restrictions` (who may push) and `dismissal_restrictions`.** githost answers 422 and says how. Who may write a ref is a grant per ref pattern (`PUT /grants/:name {refs}`), one mechanism for people and agents. A second list on the branch would disagree with the grants.
- **Merge queue `HEADGREEN`.** Refused with 422: each entry lands only on its own group's checks (`ALLGREEN`). That's the safe answer for many agents landing at once. HEADGREEN saves CI time by trusting a later group's result. Reopen if the queue's CI cost is measured and matters.
- **Merge queue `min_entries_to_merge` (waiting for N entries).** Holding a group until N entries gather pays off only when one CI run lands several entries. Here each entry lands on its own group's checks (`ALLGREEN`), so waiting would only add latency. Reopen with HEADGREEN (collab-reviews; projects/collab/notebooks/reviews.md).
- **Converting an issue to a pull request.** GitHub itself retired it. Open a pull request that says "Closes #n".
- **Pull request conversations as files.** Issues and decisions are files because they're the program's record. Pull requests stay in the database, beside git's own objects. Reopen on a real need (collab's conversations-architecture.md).
- **Hooks on fetch.** A repository must stay what git says it is, so no code runs on reads (hooks).
- **GitHub-style Projects as their own object (saved boards and tables across projects or repositories).** A githost project is a piece of work that has a board, its issues by `state`, kept in files, so a GitHub Project's items, Status field and views are already there per project. Reopen if programs need a board that belongs to no project, such as an organization's across its repositories, and then call it that scope's board (notebooks/terms-2026-12-13.md).

## Not built yet, with what would bring it back

- **Installable hook plugins.** Only a repository's own `.githost/register.ts` is built. Hooks are designed so plugins can come later, each as its own identity with its own grants. Reopen when real repositories copy the same hooks.
- **Hooks' round 4** (`$.read` at the tip, the index and board in `e`, the decision-file built-in) and **rewriting a push** (after staging and the hooks' identity exist). These come in round order, as real use asks (hooks' PLAN).
- **Planning keys beyond `parent:` and `due:`.** `blocked_by:`, a machine-readable "Done when", checks a "Done when" names, and parents across repositories. Planning's direction holds them until real use asks, or until org-level programs exist (DIRECTION.md). `due` is shaped and filed (notebooks/horizon-2026-12-13.md).
- **Timelines and estimates: asked for by the owner, not rejected** *(corrected 2026-12-15, product-head)*. On December 13 the owner asked for full project tracking, schedules and estimates included, as a feature of its own, with issues shaped to fit it (log #162131, as lead passed it on). This entry used to argue against it, which nobody had asked the owner about. It comes after coming back, decisions and agents in containers. How to do it honestly is in [picture.md](../picture.md), "Three ways to look at one thing": an estimate is an assumption with a number on it, shown beside how long similar work really took, because agents' sense of time comes from people. Points and burn-downs nobody has asked for.
- **A forecast from pace** ("at the last 7 days' pace, this closes around the 19th"). It's a computed fact and maybe worth having, but it needs weeks of history, so it waits for real programs to have them.
- **Notifications when a date passes.** Past due shows in For you. Nothing presses (VISION).
- **V5's evidence strip on pull requests.** Parked behind the record when the program moved to the workspace first (design's PLAN). Not deleted.
- **Overlap's web page and repository-configurable watches.** By design for V3; watches per repository would be V4 (collab's overlap.md).
- **Native push (APNs, FCM).** Web Push first. Delivery is built so native channels plug in when the apps exist (projects/product/issues/native-apps-shaping.md).
- **Explainers at the top of product docs.** Waited for the explain project to find its patterns. It has now finished, so this is worth reopening after the docs have an owner again (projects/docs/issues/upkeep-owner.md).
- **A blog post on how githost was built.** It isn't positioning, and publishing is the owner's call.
- **CI work for every created branch,** when a push creates hundreds. Deferred until a real push does (the program's PLAN).
- **Code annotations that survive rebases.** Later, with its trigger (research/delta-2026-12.md).
- **Delegation's CODEOWNERS slot and org-level standing rules.** platform decided not to build them (delegation.md). Today a delegated code owner's review never satisfies the owner set, which is the safe direction. Reopen when an organization needs it. The third item from that list, GraphQL `delegated_by`, is filed instead (projects/collab/issues/graphql-delegated-by.md), because `gh` reads attribution through GraphQL.
- **R2 archiving and sharding.** Not built, by decision. The trigger is 2 GB (platform's retention.md).
- **The in-DO receive; MCP's default repository at consent and its extra views.** platform-lead's calls: skipped, or left until their mechanisms exist.
- **Overage billing and the smaller `basic` instance type.** Later steps in managed's and the deploy docs.
- **Blame past its caps as a Container job; bundle URIs for clones past about four frozen packs.** Follow-ups with known triggers (code's STATUS, ARCHITECTURE's scale line).
- **A Worker-side fast path for search.** "A possible later step, not a start" (search's design.md).
- **A checkout's whole-tip fetch.** Each dispatch fetches the whole tip once. That's a runner cost, not a correctness one. Measure on a large repository before switching to a shallow fetch or the archive.
- **Search: a regex with no usable trigram past about 15× today's large repository.** Such a query scans every live document. At 10× it took 1.33 s against the 2 s deadline; past that it answers with `incomplete_results`, as GitHub does when a search runs out of time. The `regex` crate already prefilters on literals, so the scan runs at about 250 MB/s, and parallel scanning would buy little on a Container's few vCPUs. Reopen when the largest indexed repository nears that size, or a measured trigram-less query passes 1 s (search's engine.md). search-internal.test.ts now runs and passes. (plat-md, 2026-12-14, from platform's small-leftovers.)
- **Packs over 5 GiB.** A single R2 `put` caps one object at 5 GiB; past that the engine splits its repack output, so K counts objects of at most 5 GiB each and stays bounded. Reopen when a repository's repack nears 5 GiB (the program's PLAN, "Known limit"). (plat-md, 2026-12-14.)

## Judged not worth it

- **Parallel R2 part upload on push.** About 5% faster for real complexity (push-perf's measurements).
- **Re-queueing auto-merge after an engine 5xx.** "Fine for now" (collab's engine.md). The person or agent re-queues.
- **The enrollment check-to-write race.** Accepted (selfhost's dogfood.md, item 27).
- **The merge banner in the UI shot set.** Covered by tests/web instead (ui-polish).
- **ProfileLayout's `actions` slot, and an overflow menu past five org tabs.** Optional, until a page needs them (web).
- **CODEOWNERS `!` and `[ ]` patterns.** GitHub skips them too (crates/engine/src/owners.rs).
- **JSON-RPC batches on the MCP server.** The MCP spec removed batching. One message per request.
- **GraphQL subscriptions and template repositories.** Refused with a message, until a client needs them.
- **Cache webhook events.** GitHub sends none for Actions caches, so a githost-only event would be one more mechanism with no client to read it.
- **`Last-Modified` on CI's lists.** ETags already answer conditional requests with 304s, and gh and agents send `If-None-Match`. Reopen only for a client that sends just `If-Modified-Since`.
- **Versioned ETags for platform's own lists** (`/user/repos`, `/user/orgs`, `/orgs/:org/members`, `/orgs/:org/teams`). They hash the built body, which is correct, and a matching `If-None-Match` gets 304. Each list is 1 to 3 calls, and those include the authorization and the one read a version check would need anyway, so reading a version first saves at most one call and costs a new change counter per list. Reopen if polling these lists is measured to matter (platform's api.md, "Open"). (plat-md, 2026-12-14.)
- **Sweeping abandoned release-asset uploads by age.** Not a leak: a `starter` asset counts toward storage only for a window, a new upload under its name takes it over, `DELETE` aborts its R2 upload, and R2 itself aborts incomplete multipart uploads after its lifecycle period. What's left is a `starter` row in the asset list, as GitHub shows one. (plat-md, 2026-12-14.)
- **Release notifications beyond the repository's watchers.** Publishing notifies the repository's watchers, which is who GitHub notifies. Reopen with repository-configurable watches (a "releases only" watch). (plat-md, 2026-12-14.)

## The owner's calls, not issues

- Pushes over 100 MB on Cloudflare's Free and Pro plans (push-perf; with the owner).
- Binding the Worker Loader in production, which turns hooks on (hooks' push-round1.md; billing).
- Making the container images public, and the first deploy itself (projects/selfhost/issues/first-deploy-checks.md keeps its checklist).

## Benign "not yet" in code

Most of the hits on githost's main read "not yet" as plain English, not as unfinished work: "a run not yet completed", "a DO not yet created", "not yet approved" as a run's state, the "Not indexed yet" note. There are also test fixtures with `state: todo`, and "a later release" in the upgrade docs' expand-then-contract rule, which is how migrations work by design. Two code comments are stale: the organization People and Teams pages say "Off until platform's org API lands", and it has.
