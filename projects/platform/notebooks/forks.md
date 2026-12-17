# Forks: the port's design (plat-actors, 2026-12-15)

platform-lead gave me the forks port on 2026-12-15:
- creation, the network, borrowed packs;
- fork reads by the head-grant design;
- the pull page's diff and files.

It blocks the switch. This is the design, written before building. It ports the gateway's `forks/` and `pulls/forks.ts` behavior, which is summarized below with file references into `apps/gateway/src`.

## What the gateway does

**Creation.** `POST /repos/:o/:r/forks` takes `{organization?, name?, default_branch_only?}` and costs ≤ 11 subrequests (`forks/routes.ts:92-202`).
- **Who may fork:** forking needs read on the parent. The target is the caller's own namespace, or an org they own.
- **Name:** the parent's name, or `<repo>-<login>` when forking into the same owner. A taken name is a 422.
- **Visibility:** the owner's policy, default private. It doesn't follow the parent's.
- **The parent's `forkSnapshot`, in one transaction:**
  - gives the parent a network id on first use;
  - records the fork in its `forks` table;
  - emits `fork`;
  - returns its refs (heads and tags, or HEAD only) and its live pack list.
- **Then** the ledger borrows the packs, and the new repo's `initFork` copies the pack rows and refs and schedules a repack.

**Objects.** Nothing is copied in R2.
- A fork's `packs` table lists the parent's keys.
- A ledger, a DO per network (`@network/<uuid>`), holds `(key, holder)` rows.
- A fork's own pushes write under its own prefix.
- Collection hands due keys to the ledger. The ledger deletes from R2 only keys no one else holds, ≤ 1000 a call.
- Deleting a parent releases its holdings through the ledger, so forks keep the packs they borrowed.

**Listing.** `GET /repos/:o/:r/forks` reads the parent's direct forks only: newest first, `per_page` ≤ 100, paged by offset. No call walks the network.

**Cross-repository pulls.**
- **Opening** (≤ 9 calls): the fork's branch objects are adopted into the base, as a pack the engine writes under the base's prefix. A fork in another network is a 422.
- **The fork's push:** it carries ≤ 100 linked pulls. A consumer syncs 3 per invocation and re-queues the rest, adopting again each time.
- So every read of the pull (diff, files, mergeability, merge, `refs/pull/<n>/head`) ran on the base alone.
- `maintainer_can_modify` is always false. Suggestions on a fork head are refused.

## What githost does instead, and why

**No adopting into the base on every push** (platform-lead's call). Copying doubles storage and needs its own collection. The pull already exposes its head commits to the base's readers, as GitHub's `refs/pull/<n>/head` does. So the base reads the head where it lives.

**Fork reads: the base borrows the head's packs for one call.** The engine serves from a grant's `keys` (the live pack list), not from its read prefixes. So naming the head's prefix isn't enough: the base has to know the head's keys.
1. The base Repo DO asks the head's Repo DO, `POST /packs/lend` under `S(repo, "packs.lend")`, with `{baseRepoId, pull}`. That's 1 subrequest.
   - The head checks that the base is in its network: the same network id, kept by both.
   - It answers its live keys and read prefixes. That's bounded by its pack count, which repack keeps small.
2. The base mints its own code grant. Its scope is the union: its own keys and prefixes, then the head's.
3. The base calls its own EngineDomain, as today.

This gives diff, files and mergeability one more subrequest than a same-repository pull, and only for a cross-repository head. The pull page's code reads take the same path: `codeGrant` grows a `pull` argument.

**Merge** is the one place objects must land in the base: after it, the base's history references the head's commits.
- The engine's merge under the union grant writes a pack under the base's prefix.
- That pack must also carry the head's objects the base doesn't have: those reachable from the head and not from the base.
- That's an engine change, so it needs plat-pack. The work is bounded by the pull's own objects.
- Until it lands, merging a cross-repository pull is a 422 with that sentence.

**Synchronize.** The head repository's push already runs `MergeQueueOps.pushedHead` for its own open pulls.
- A fork's push reads its `outgoing_pulls` rows for the pushed branch, ≤ 100 (MAX_TRACKING).
- It queues a must-not-be-lost `pulls/sync-outgoing` message that tells each base, ≤ 3 per step. That's one call each, under `S(repo, "pulls.synchronized")`, and the rest go to the next step.
- Each base runs headMoved, the outdate step and the dispatch for that pull.
- No objects move.

**The ledger** stays as the gateway's: a Network DO per network id, holding pack holders. Its load per invocation is bounded:
- a borrow is ≤ the parent's live pack count;
- a release is ≤ 1000 keys;
- nothing walks the network.

It's written at fork creation, at collection of borrowed keys, and at deletion, never on a push.

plat-limits2's choke-points row 10, "fork-network ledger", sent to me on 2026-12-15 because the table isn't pushed yet:
- The ledger is shared across owners and tenants. Its load grows with forks × repacks in one network: background work, and only that network's own.
- Verdict: fine for now.
- What the port keeps from it:
  - **Off the read and push paths.** Fork reads borrow the head's key list from the head's Repo DO (`packs/lend`), never from the ledger.
  - **One bounded call per batch.** A fork's collection sends its due keys in one release of ≤ 1000, never a call per pack.
  - **Room to shard by pack key later.** Every ledger call names its keys, and none asks "every pack of the network". So `pack_holders` can split across objects by a hash of the key without changing a caller.

If a big network makes it hot, the first fix is batching releases per holder with a delay, then sharding.

**Refs at creation.** The gateway copied every head and tag in one call, which grows with the parent's ref count. Here:
- the snapshot carries HEAD, the default branch, and the first 1000 refs;
- a `forks/copy-refs` message on the new repo's queue pages the rest from the parent, 1000 a step, one call each.

`default_branch_only` copies one.

**Listing** reads the parent's `forks` rows by keyset (created_at, repo id), never by offset.

**Deletion.**
- A deleted fork's pulls on its base are marked `headGone` (`markHeadGone` exists). That runs by the same outgoing rows, ≤ 5 a step, then queued.
- A deleted parent's borrowed packs go through the ledger. That's the purge saga's note in `packs-actor.ts`.

**Visibility** (plat-actors, 2026-12-15, answering platform-lead: can a private fork open a pull into a public base?). Not any more.
- **The problem:** a loan shows the borrower's readers every object in the lender's packs, not only the head's commits. That includes other branches' objects, readable by id. With an owner-chosen visibility (the gateway's rule, and the port's first cut, default private), a private fork's pull into a public base made the fork's packs readable at the base. And REST already said a fork "keeps its parent's visibility", while the service made it private.
- **The rule, as on GitHub:** a fork has its parent's visibility. `POST /forks` takes none; the parent's snapshot answers its own. A fork's visibility can't be edited (422), since a fork shows its parent's borrowed packs to whoever reads it.
- **The backstop, at the one place objects cross:** `forks/lend` takes the borrower's visibility. It refuses (422) a borrower more widely read than the lender (private < internal < public). A parent's visibility can still change after its forks are made, so the rule alone doesn't hold forever:
  - a private root made public, with an open pull from its private fork: the pull's reads refuse;
  - a public root made private: its public fork can't merge-upstream from it.
  GitHub splits the network in those cases. Here, the network stays, and the loans that would widen readers are refused.
- **Still open:** a fork made before the change keeps whatever visibility it was made with. There are no deployed forks, so there's nothing to migrate.

## Order of work

1. `forks.md` (this) reviewed by platform-lead.
2. **Creation:**
   - RepoService `POST /forks`;
   - parent snapshot, network id and `forks` rows;
   - Network DO borrow;
   - the new DO's `initFork`;
   - `forks/copy-refs`;
   - listing.
3. **Fork reads:** `packs/lend` and the union grant in `codeGrant` and merge/compute. The pull page's diff, files and mergeability work for a fork head.
4. **Synchronize and `headGone`:** the outgoing rows and the head-push fan-out.
5. **Merge** of a cross-repository pull, after plat-pack's engine change.
6. **Collection and deletion** through the ledger.

**Web:** main's web draws no forks, so there's no web gap (platform-lead and plat-web, 2026-12-15). Forks block the switch through the API and git only.

## Checklist (platform-lead asked for it to track the port)

Repo side (plat-actors, githost `project/platform`):
- [x] RepoService `POST /forks` with its typed client and fixtures; parent snapshot, network id, `forks` rows, Network DO borrow, `initFork` (proposal/plat-actors/forks-1, 2026-12-15).
- [x] `forks/copy-refs` paging past the first 1000 refs (the default branch is always in the first page).
- [x] Listing by keyset (public forks and the caller's own).
- [x] A networked purge releases through the ledger and deletes only unborrowed packs.
- [x] `forks/lend` and the union grant: diff, files and mergeability for a fork head (forks-2, merged).
- [x] Merge of a cross-repository pull with the engine's `carry` (forks-2, merged); merge/compute asks mergeability with `carry` too, so a pull too large to carry shows before anyone merges it (forks-5).
- [x] Synchronize fan-out (forks-3, merged).
- [x] merge-upstream, fast-forward (forks-4, merged). A diverged branch is a 409 until the merge commit lands (next, platform-lead asked for it, for GitHub parity).
- [x] A fork has its parent's visibility and keeps it; a loan never widens who reads (forks-6).
- [x] merge-upstream on a diverged branch makes a merge commit (forks-7).
- [x] Step 6 (forks-8): a fork's purge releases its borrowed keys, one owner's a step, and deletes the orphans its release frees under their owner's prefix; deletion queues `forks/head-gone`, and each base marks those pulls head-gone, which then lend nothing; repack plans own-prefix packs only.
- [x] Reclaim in a network: plat-pack took rule 1 (/72: a rewrite picks only own-prefix packs) and built rule 2 (/71: packs/collect releases through the ledger first).
- [x] A base pull keeps its head past the fork's purge (head-gone-1, merged): forks/head-gone sends each base the deleted repository's packs (but the base's own), the base lists them for good, and the ledger records its borrow. One base a step, 2 subrequests; a deleted repository past 1,000 packs sends none.
- [ ] Acceptance's admin forking.

rest and api side (plat-fetch, told 2026-12-15), landing with the Repo side:
- [ ] `POST /repos/:o/:r/forks`
- [ ] `GET /repos/:o/:r/forks`
- [ ] cross-repository pulls: `head` as `owner:branch`, `head_repo`
- [ ] `POST /repos/:o/:r/merge-upstream`
- [ ] git fetch and clone of a fork (the union grant, inside Repo)

## Creation as built (plat-actors, 2026-12-15)

- **Network id**: the root repository's id. The ledger is `NetworkDomain` `n<id>`, repo's alone; no other Worker binds it, so it has no explicit construction step.
- **Ledger rows**: `pack_borrows (key, holder)` holds borrowers only. The owner (from the key's `r<id>/` prefix) holds its own packs implicitly until it releases them. An owner's release of a still-borrowed key makes it a `pack_orphans` row, and the key becomes deletable at its last borrow's release. A borrower's release of a key whose owner never released it leaves it the owner's.
- **Purge**: the purge was the only place that deleted packs from R2, so it's the one place that had to change before forks exist. A networked repository's purge pages its prefix by cursor, releases each page, and deletes what the ledger answers. That's 3 subrequests a step.
- **Repack**: a fork's repack plan still treats borrowed packs as its own inputs, which would copy the parent's objects into the fork's prefix on its first repack. That costs storage, not correctness. Step 6 should plan over own-prefix packs only.
- **Race**: between the parent's snapshot and the ledger's borrow, a purge can't delete a lent key. A purging parent isn't live, so it refuses the snapshot, and the purge waits PURGE_GRACE_MS after it begins. When garbage collection lands, it needs the same grace.

## Reclaim in a network (plat-actors, 2026-12-15, proposed to plat-pack)

plat-pack's reclaim skips networked repositories, on the reasoning that forks' refs aren't among its roots. The proposal needs no roots from the ledger:
1. **A rewrite picks only own-prefix packs.** A borrowed pack is its owner's to rewrite, as with repack (forks-8).
2. **A networked repository's garbage leaves R2 only through `release`.** A rewrite's input becomes garbage but stays in R2; today only the purge deletes, and it releases first. A garbage deleter for a networked repository deletes only what the ledger answers: one call per page, never per fork.

A fork that reaches an object only through its parent's old pack still lists that pack, so the ledger keeps it. The cost is storage, as on GitHub, where a network keeps whatever any fork reaches. To converge later, a fork's reclaim can rewrite its borrowed packs into its own prefix and release them.

## commit-push-ref (plat-actors, 2026-12-15)

A commit page reads "pushed by ada to main". Never a wrong ref: none where it isn't certain.
- **Port** (push-ref-1, push-ref-2, merged): commit_pushes gains `ref` (refs migration 0009), set by the first write. A push that moves one ref gives all its commits that ref; one that moves several names each update's own tip (default branch, then branches, then tags), and the rest are null. Merges record the base ref; merge-upstream, the fork's branch. `pushedBy.ref` is `string | null`.
- **Main** (push-ref-main-2, merged): read-only, because main's gateway Repo DO takes no new columns. A commit's ref is its recording push's single ref (the push's ref_log rows share a time and an agent; none other among the 21 before its row), else the target of the pull it landed as (reviews.merged_oid), else null.
- **Next:** plat-pack's `carriedBy` on the receive answer, one walk over the pack's own commits, names the rest of a multi-ref push's commits in the port.

**Known cost, left as is** (platform-lead, 2026-12-15): a pull merged after its head fork was deleted reads the head from packs the base now lists, so borrowedFor answers [] for it. merge-path still sends `carry`, so the merge pack copies head objects the base already holds. That's storage only; the result is correct.

## The fork review: rev-git F1–F4 (plat-actors, 2026-12-15)

rev-git found that reads through a fork didn't check who was reading. The guards main had (it authorizes merge-upstream's caller on the parent, and M1 checks a pull author's read on every sync) had been dropped in the port. The fixes:

- **F1** (forks-reader-1, merged at 911bbfe97). `forks/lend` takes a `reader` and lends only while can(contents:read) lets them read the lender. It answers 403 `unreadable` otherwise. The reader is:
  - merge-upstream's caller;
  - a pull's author, for its reads and merges (borrowedFor);
  - the opener, for POST /pulls.

  Head-following is M1: `forks/synchronized` queues `forks/follow`. That step asks the head's new `POST /forks/readers` which authors read it now. A public head answers everyone; the owner and the owner's agents always read; for the rest, the Tenant's `/reach/roles` answers (≤ 2 calls). Only those authors' pulls move.

  Why the author and not the viewer: the author offered the head's commits to the base's readers by opening the pull, as on GitHub. A viewer check would refuse a base reader who can't read a private fork.

  Limit: can() keeps a Tenant role for 60 s, so a just-removed reader's loan can last a minute. `/forks/readers` isn't cached.

  Limit (rev-git, on proposal/plat-pack/140, 2026-12-16): the code read cache keys an answer by its params, not its grant (code-cache.ts). A commit read once through its pull, with the head's packs lent, is served from the cache to any reader of the base for up to a day, with or without `?pull=`, and after the author has lost the fork too. Failures aren't cached, so a borrowed read never meets a cached 404. Those readers could read the commit through the pull at that moment anyway, so it stands; but a loan is not a hard boundary for what was read under it.
- **F2** (forks-review-2). A deleted head gives its packs to bases only if it's public. A private head's pulls are only marked, and they lose their heads at its purge.

  The real fix is main's adopt-only: copy into the base only what a pull's head reaches beyond it. It landed later the same day (forks-adopt-1):
  - EngineDomain now has `POST /adopt`, which forwards to the native engine's adopt.
  - `forks/head-gone` carries `lent`. A private head's packs are held in the ledger for the base but never listed there.
  - `forks/adopt` then adopts each unmerged pull's head, one pull a step, and at the end releases the head's packs and deletes those no one else holds.
  - Untested end to end: engine-domain.test needs the native engine, which only cargo builds.
- **F3** (forks-review-2). `GET /forks/refs` takes the fork's visibility. It refuses (403) a fork more widely read than the parent is now, and the copy then stops.
- **F4** (forks-review-2). merge-upstream now checks what a push of its result would:
  - a path-limited writer, or the hooks rule on the default branch, gets the engine's paths dry run, as pull merges do;
  - a branch with linear history takes no merge commit (409).

  Gap: a fast-forward that brings in the parent's own merge commits isn't checked for linearity.

Also from that review round, rev-authority's C1 (job-live-1): can() gives a job's claims write only while main's `jobLive` holds. The job must be its run's current attempt, and neither the job nor the run completed.

### Later the same round (plat-actors, 2026-12-15)

- **Org creation** (org-create-1, merged): only the org account itself or an org owner may create or fork into an org, as on main (`members_can_create_repositories` false). Members and the org's own agents are refused.
- **merge-upstream on a diverged branch** makes a merge commit, as GitHub's API does, where main answers 409. platform-lead agreed. The merge commit gets the checks a push of it would, so it brings nothing a push couldn't. The departure is written in forks-upstream.ts's header.
- **The hooks rule in merge-upstream** (#5): F4's paths check covers it, and it's tested for a non-admin writer whose sync would bring in `.githost/register.ts`.

### rev-git's parity pass on forks and git (plat-actors, 2026-12-15)

**Live on main, fixed first.** main's legacy `PATCH /api/repos/:name {"visibility":"public"}` could make a fork of a private repository public, which published the parent's history. The v3 route had the guard (hardening M1); the legacy one never got it.
- The rule now lives in the gateway's `Repo.setVisibility`, so no route can skip it. Its source is the new `forks/visibility.ts` (`mayGoPublic`).
- Merged on main at 5d710ff08 and flagged for deploy.
- Finding forks already made public in production went to selfhost.
- The system never had this hole: a fork's visibility can't change at all.

**Push parity** (push-parity-1, merged at bc5723a8c):
- **G-git-44.** A push holds the hooks rule. Start records `hooksRule`, the refs where the writer may not change the hooks: the default branch, for a non-admin with no grant naming `.githost/`.
  - Commit refuses a change to `.githost/register.ts` there. It reads the engine's `hooks.githost`, which the engine reports whether or not hooks run, together with the branch's changed paths.
  - It fails closed only when `.githost/` changed and the paths are unknown or truncated.
  - Imports hold the same rule.
- **G-git-33.** can() refuses every write to `refs/archive/*`. The server's own writes don't go through can().
- **G-git-41.** A force push past a rule is an admin's alone, where admins aren't enforced, as on GitHub. A PR bypass no longer allows it. Main refuses everyone; rev-git recorded this as declined, with the reason.

**Forks:**
- **G-fork-18/28** (fork-caller-1). A loan read for the caller carries the caller's own principal claims (`caller`). The lender decides with them (`canAsCaller`), so token, grant version and chain hold.
  - The claims are parsed with lib's `parsePrincipalClaims`, the seal's own parser.
  - A pull's author checked later isn't the caller, and stays `canFor`.
- **G-fork-23** (fork-upstream-carry-1). A non-public fork's merge-upstream borrows the parent's keys for the call only. The engine's merge carries what the branch reaches into the merge's own pack, as a fork pull's merge does.
  - A public fork keeps listing the parent's packs: its parent is public too.
  - Limit: a private fork far behind its parent can hit the engine class's object limit, which is a 422 before any write.

**Still open:**
- G-git-45/46: push hooks don't run. The port is planned as three proposals: (1) registration; (2) judging pushes and merges, which also closes rev-authority's A-473; (3) pushed reactions.
- G-fork-32/38: a pull becomes unreadable after its head is gone. Main kept it readable from what it had adopted.
- G-fork-29/35: the head's commit id is taken as given, and a retried follow can move a pull back to an older head.

## A fork's pull request outlives its author's access (G-132): the plan (plat-actors, 2026-12-15)

Read from the code at githost fdfc7f657; nothing built or run yet.

**The objects aren't in the base.** Each read of a fork's pull borrows the head's packs
(`borrowedFor`, forks/lend), and the head lends only while the pull's author can read it. Three ways
the pull goes, each a 422 or a missing commit on its diff, mergeability and merge:
1. The author loses the head repository (removed from a private fork, or an agent whose grant moved on).
2. The head repository becomes less widely read than the base: the loan is refused on visibility.
3. The fork's branch is deleted, its kept tip expires and reclaim collects it. The author still reads
   the fork. `headPushed` tells the base nothing of a deletion.

**The change: the base adopts the head, as main did.** When a pull opens from a fork, and when it
follows a push there, a background step stores in the base what the head reaches beyond it. The
pull records which head it holds. `borrowedFor` borrows only until that's the current head.
- The pieces exist: the engine's `/adopt`, `forks-adopt.ts` (today only for a deleted private
  head), and pull heads are already reclaim roots.
- The step borrows as the author, under the same checks as a read today, so no check is loosened. If
  access goes before it runs, the pull is as it is now.
- A later push by someone the author can't follow still moves nothing (M1 stands).

**It reverses "No adopting into the base on every push"** (above). That was for doubled storage and
the collection it would need. An adopt stores only what the base lacks, and reclaim now collects it.
Each read also makes one subrequest fewer. What it costs: an engine call and a small pack for each
push to a fork's branch with an open pull, then its repack.

**Considered and left:** adopting only when access is lost. The base isn't told of that, so the
first read after it would need a loan the author is no longer allowed, and case 3 would stay.

**To prove with real git:** open from a private fork, remove the author, then read, fetch
`refs/pull/<n>/head` and merge. Again after a push; and after deleting the branch and reclaiming.

**Agreed by platform-lead (2026-12-15), with two things to hold:**
- **The fork's push never waits on the copy or fails by it.** The copy is the base's own queued step,
  after the follow has moved the pull. If it fails, the pull keeps its new head, still borrowed, and
  the step retries. The pull's record says which head the base holds.
- **Many pushes don't leave a pack each.** At most one copy is queued per pull, and it takes the head
  as it is when it runs, so a burst is one or two copies. It names the head already held among what
  the base has, so a fast-forward stores only the new commits. Repack merges the small packs, and
  what a force push leaves behind is reclaim's. Test it: 20 pushes in a row, then count the packs
  after the repack; and a force push, then the old head's objects gone after reclaim.

rev-git is checking the access reasoning before this is built.

**From plat-pack's reading of the engine (2026-12-15):**
- **`have` names the held head only when the base has stored it**, never one it only borrowed: the new
  pack would leave out objects the base doesn't hold. The engine drops a `have` the fork lacks, so a
  force push is safe.
- **The held head is a reclaim root of its own** (`ROOTS` in pulls-sql.ts), beside `head_oid`, until the
  transaction that lists the new pack replaces it. Otherwise a reclaim between a force push and its
  copy collects what the new pack leaves out. Test that order: adopt, push, reclaim, adopt, fsck.
- **A cold engine's `/adopt` downloads every pack of the fork and of the base whole.** plat-pack is
  moving it to ranged reads. Until that's in, a cold copy costs far more than "a small pack".

**From rev-git's check of the access reasoning (2026-12-15): it holds; build it.** The base stores only
a tip the fork itself answered while the author could read it, and the copy walks from that head alone.
- **A choice, written down:** if a private base is later made public, its pulls' heads become public
  with it, where today the fork would refuse the loan. Accepted: they're the base's content by then.
- **Older heads.** `pushedPaths` reads `before` and `after`, and a burst's `before` may never have been
  copied. So the loan is skipped only when every commit being read is held, and a refused loan falls
  back to what's held. The plan's "borrows only until that's the current head" was wrong.
- **Size.** Whoever can fork a public repository could fill the base owner's storage with one large head:
  `hold()` reserves 0 bytes. Past a limit, or when the payer's plan refuses, the head stays borrowed
  and the step ends without retrying for ever. The engine should stop at the limit before it uploads;
  the number is still to choose.
- **Tests to add:** a force push with reclaim between the follow and the copy; a burst with a comment on
  a line only the middle push changed; an author removed between the follow and the copy (the pull
  keeps its new head, nothing is stored, the held head still reads).

**`/adopt`'s new fields (plat-pack, 2026-12-15; being written):** the request takes `maxBytes?: number`; the
answer has `tooLarge: boolean`. Check `tooLarge` first: it comes with `objects: 0`, as "nothing new"
does, and must not be recorded as held. The grant names the base's own live packs as well as `from`:
the engine trusts a `have` only when those packs hold it, so a wrong one costs size, never objects.

**platform-lead agrees with both (2026-12-15):** the visibility choice, and leaving a head past the limit
borrowed. One addition: the pull request says when its head isn't copied, so its author knows the
fork still has to stay. So the pull's record keeps why there's no copy (too large, or no room in the
owner's plan), apart from "not copied yet", which needs no notice; REST, MCP and the page give it.

### Where it stands (plat-actors, 2026-12-15): written, paused for one container per job

On githost `wip/plat-actors/g-132`, from `wip/platform-lead/next-3` with plat-pack's `wip/plat-pack/adopt`
under it. Type checks pass in repo, mcp, api, git, rest and github-shapes. **No test has passed yet**, and
nothing has run with real git or a real engine.

- **The record** is a table of the forks aspect, `fork_pull_heads` (migration forks/0003), not columns on
  pulls: the last head stored, its bytes so far, why the present one isn't stored, and when its one
  queued copy is due.
- **The step** is `forks/copy-head` (`forks-copy.ts`), asked for when a pull opens, follows or reopens. The
  deleted private fork's adoption now goes through the same `storeHead`.
- **The limit I chose: 100 MB for all of one pull's copies.** It bounds what a stranger's pull can cost
  the base's owner. It counts every copy, so a pull force-pushed many times reaches it sooner than
  what it keeps; I accepted that.
- **`refs/pull/<n>/head` of a fork's pull** is now advertised once its head is stored. Before, it never was.
- **A merge** carries a fork's objects only when the head isn't stored, and records it stored after.

**Left:** run `apps/repo/test/forks-copy.test.ts` and `forks.test.ts`; write `tests/system/fork-pulls.test.ts`
(private fork, author removed, then read, fetch and merge; the fork's branch deleted; 20 pushes, then
count packs); look at the pull page with the "Only in the fork" row; move parity row G-132 to `same`;
then rev-git's reading. Reclaim can't be driven on the system serve, so that order is a unit test of the
roots.
