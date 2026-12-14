# The Repo Domain's sagas

plat-actors, with plat-pack (repack and the other pack sagas are plat-pack's rows). Started 2026-12-14. This notebook follows the owner's rules for the actor queue, which are in do-convention.md §2 and lead's notes/review-domain-module-2026-12-14.md:
- A saga is one message pointing at a job row that records the parts done, with a rollback or a stated forward-only nature.
- Each saga says whether it holds the queue or yields between steps, which messages and requests can see its partial state and why each is correct, and whether it lives in the queue or a Workflow.

The Repo Domain is the rebuilt class, not today's `Repo`. Its tables go in its aspects' `.sql` migrations, and none go into the old class (the owner's rule, 2026-12-14).

## Delete: tombstone, answer 204, drain afterward

**Today.** `DELETE /repos/:owner/:repo` runs the whole delete in the request (`Repo.deleteRepo`):
1. it uncounts the owner's storage;
2. it emits the `repository deleted` event and flushes the outbox;
3. while any event is unsent, it answers **503 with Retry-After 5** and removes nothing;
4. otherwise it wipes storage.

tests/api/v3.ts retries past the 503. Ordinary GitHub clients don't retry, so a delete during an event backlog simply fails for them.

**The saga.** The request tombstones the repository and answers 204. The rest drains afterward, from the queue.

| | |
|---|---|
| Message | `repo/delete`, **must-not-be-lost**: a tombstoned repository whose wipe is lost leaves rows and R2 objects nobody can reach or remove. |
| Job row | `repo_deletion` (aspect `lifecycle`): `startedAt`, `by`, `lastSeq` (the `deleted` event's seq), `uncounted`, `unlisted`, `swept`, `failures`, `lastError`. One row; its presence is the tombstone's job. |
| Part 1, in the request | In **one transaction** (architect's finding for Account, applied here): set the entity row's `state = 'deleting'`, insert the job row, append the `repository deleted` event to the outbox, and enqueue `repo/delete`. Then answer **204**. A crash before the commit leaves the repository whole. A crash after it leaves the saga queued. |
| Part 1b: mark deleting | The directory's `markDeleting(id)` (D1, one call), first thing in the message. Part 1 can't include it, because a D1 write can't join the object's transaction. Until it runs, the directory still lists the repository as ready, but every route's gate 404s on the tombstone, so nothing reaches it. |
| Part 2: drain the outbox | Send unsent events in bounded rounds (the outbox flush). While events remain, the message enqueues itself as its successor with backoff, and records each failure on the job row. It never throws. |
| Part 3: uncount storage | The owner's Account stops counting this repository's bytes, through the Account Domain's typed client (today's `uncountStorage`). On failure: recorded and retried. |
| Part 4: unlist | Remove the shared lookup rows so the name is free: the directory's `releaseRepo(env, id)` (D1, one batch) and the tenant's repository row (its typed client). |
| Part 5: release external resources | The packs go to their sweep after the pack grace, as today: release them to the fork network's ledger, and keep the `sweeps` and `pack_releases` rows that carry over. |
| Part 6: wipe | `deleteAll()`, which also deletes the alarm at our compatibility date. Last, per backend-domain: external resources first, then the object's own storage. |
| Rollback | **Forward-only.** Once the request has answered 204, the client was told the repository is gone, so undeleting would contradict the answer. Every part is idempotent and retried until done; nothing is rolled back. |
| Hold or yield | **Yields** between parts: the outbox drain can wait on a refusing queue for minutes, and the object must keep answering 404s meanwhile. |
| Where it's coordinated | **The Repo Domain's own queue, not a Workflow.** Every part is short and touches this object's own rows. Unlisting and uncounting are one call each, and the long R2 sweep is already paged by the sweep pass. |

**Parts that cross into other Domains** (platform-lead's question). Parts 3 and 4 are steps of the one must-not-be-lost message, not messages of their own. Each is a route call to another Domain, so they share the message's kind:
- **A failed call** is recorded on the job row (`failures`, `lastError`), and the message reschedules itself with backoff. It never throws, so it is never dropped.
- **Each part's flag** (`uncounted`, `unlisted`) is set in the transaction after its call answers. A death between the answer and that write runs the call again, since delivery is at least once.
- **The receivers must therefore reach the same end when called twice:**
  - Account's uncount route is keyed by the repository's id and the job's `plans_seq`. A second call finds nothing counted for that id at that seq and answers 204, without subtracting again.
  - The directory's and the tenant's unlist routes are DELETEs keyed by id. A second call finds the row gone and answers 204, not 404. If a row was claimed by a new repository under the same name in between, it's keyed by the new id, so the delete by the old id leaves it alone.
- **Each receiver's tests** call it twice and show the second call changes nothing.
- **Routes as their owners have confirmed them:**
  - Tenant (plat-git, 2026-12-14): `DELETE /directory/repos/<repoId>` on the TenantDomain, with service claims of purpose "unlist". The row is keyed (tenantId, repoId), and the route answers 204 deleted or already gone. It arrives with the directory routes, after Tenant piece 1 and the visibility purge. plat-git says when.
  - The directory (plat-fetch, 2026-12-14): no route and no DO. It's D1, written from the Repo Domain directly, so these are two direct calls, not HTTP:
    - `markDeleting(id)` (apps/gateway/src/directory/repos-d1.ts) moves the row from ready to deleting.
    - `releaseRepo(env, id)` is one batch that deletes the repos, repo_facts, repo_tenants and repo_vis rows by id.
    - A second call of either changes nothing and doesn't error, and a newer repository under the same name has another id. plat-fetch adds the twice-called test with landing 2's follow-up.
  - Account uncount (plat-retire, 2026-12-14): `DELETE /usage/storage/<repoId>?seq=<plans_seq>` on the AccountDomain, with a gateway-issued service seal of purpose "uncount". A (repoId, seq) pair it has already applied answers 204 and subtracts nothing, and its test calls it twice (account-domain.md). It lands with Account's step 4 (usage and budget). If repo/delete reaches main first, part 3 stays behind the cutover switch: the old Account class gets no new route or schema.

**Addressing: by id** (decided by platform-lead, 2026-12-14). It matches landing 2's directory and the claim-first rename. A repository created under the same name is a new object, which waits only for part 4.

**Its partial state: tombstoned, draining.** What can see it, and why each is correct:
- **Requests.** Every route's init gate reads the entity row in its own transaction and treats `state = 'deleting'` as not found: API reads 404, git fetch and push 404, writes 404. The gate re-reads in the transaction that would write, so a request that began before the tombstone and awaited across it writes nothing (the re-validate-after-await rule).
- **Create under the same name.**
  - Repo Domains are addressed by id, so creation makes a new object as soon as part 4 frees the name. Until then, the name is still taken, and create answers 422 "name already exists on this account", as GitHub does for a taken name.
- **Other messages in the queue:**
  - Each may-be-dropped message checks the tombstone first and acks without work. The repository is gone, so its work has no subject.
  - Must-not-be-lost sagas check it at each step and take their rollback. A repack deletes its output pack (plat-pack's row).
  - Only `repo/delete` runs to completion.
- **Event consumers.** The `deleted` event is the last seq the outbox sends (part 2 drains before part 6 wipes), so the index sees it, and sees it last. Seqs carry over the wipe as today: a repository recreated by name continues the sequence.

**Tests.**
- Delete answers 204 at once while the events queue refuses. GET answers 404 immediately after. The events go out once the queue accepts, and the wipe follows.
- Killing the invocation between any two parts (and right after part 1's commit) reruns to the same end, since delivery is at least once.
- A push that began before the tombstone, and whose ref update awaits across it, writes nothing.
- A repack running when the delete lands deletes its output.
- tests/api/v3.ts's retry past 503 goes: delete answers 204 the first time.

## The other sagas

Repack, reclaim, sweep and collect are plat-pack's rows, the repack's swap re-validation against pushes that land while it waits on the Container included. The table for the rest of Repo's message types (mirror, hooks, outbox, retention, records) follows here as it's drawn.
