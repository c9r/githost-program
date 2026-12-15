---
state: todo
assignees: [plat-record]
labels: [githost, inventory, parity]
---

# A repository can't be renamed

`PATCH /repos/{owner}/{repo}` with a new `name` answers 422 "rename not supported yet" (apps/gateway/src/api/v3-repos.ts). Renaming is an everyday act on GitHub, and people do it to the repositories agents work in. GitHub also redirects the old name, for git and for the API, so clones and agents' configs keep working. docs/api/graphql.md already notes that a rename would end old node ids.

Done when: an owner renames a repository from settings and through the API, and git, the API and the web keep answering at the old name with redirects. Grants, the record, CI and notifications all follow the repository.

## Notes

- 2026-12-13, githost-product: the program's PLAN lists rename and transfer under "Later (decided to defer)": it needs an A/B of the extra hop an old name's redirect costs. platform's api.md says "Nobody owns this yet", and web's STATUS says the settings page waits on platform. Filed so the deferral has an owner and a trigger. When it's built, search (drop and reindex), forks' upstream, pending invitations and feed handles all follow the rename.

- 2026-12-13, githost-product: found in the deferred-work inventory.
- 2026-12-13, platform-lead: assigned to plat-record.

## Plan (2026-12-13, plat-record; for platform-lead's go before building)

**What a rename has to move.** Only the Repo DO is addressed by name (`REPO.idFromName(owner/name)`, env.ts). Everything else about a repository already keys on its stable id and storage key `r<id>`: R2 packs, search segments, CI artifacts and cache, releases, the Engine DO and its cache, the stranger-read cache, tenant index rows, Inbox decisions, fine-grained grants, job tokens and plan charges. So the design question is the Repo DO.

**Options for the Repo DO, and the pick:**
- Address it by `r<id>` with a name-to-key lookup on every request. That's one more subrequest on every git and API call forever. This is the hop the PLAN deferred on; rejected.
- Keep the DO at the old name and give the new name an alias that forwards. That's one more hop for all traffic at the new name; rejected.
- **Move it (picked).** Copy the old DO's storage to the DO at the new name in bounded pages, driven by alarms (one DO-to-DO call each). FTS tables are rebuilt at the destination, not copied. During the copy the repository is read-only: writes answer "renaming, retry", in git's terms for a push. Then the Registry swaps the name in one transaction, and the old DO becomes a tombstone holding only the repository's id. After that the new name costs nothing extra. A request at an old name costs its tombstone call plus one Registry lookup by id, then gets a 301. The API answers 301 as GitHub does; git follows the `info/refs` redirect (`http.followRedirects=initial`) and uses the new URL for the rest. Chained renames need no tombstone rewrites, because the Registry resolves the id to the current name. Creating a repository at a tombstoned name wipes the tombstone and drops that redirect, as on GitHub.

**What stores the name today, and what happens to it:**
- **Rewritten in the rename itself (a fixed number of calls):**
  - the Registry's `repos` and `grants` rows, in one DO transaction, mirrored to D1 through the existing outbox;
  - the owner's Tenant index display name;
  - the parent's `forks` list, when a fork is renamed.
- **Resolved by id when read (unbounded fan-out, so never rewritten eagerly):**
  - forks' `parent` (they have `parent_id`);
  - pending invitations (they have `repo_id`);
  - cross-fork pull requests (they have `baseKey`).
- **Re-keyed by id first (a prerequisite landing):** Inbox threads, notify slots, mutes and watches key on `owner/name|Type|n`. A rename would silently drop someone's mute or watch. They move to `r<id>|Type|n`, with the name kept for display. Each Inbox migrates itself on wake; old rows get their id from the Registry once per repository name, bounded per wake.
- **Ends:** GraphQL node ids (already documented in docs/api/graphql.md).

**Surface:**
- `PATCH /repos/{owner}/{repo}` with `name`, admin only.
- A `repository` webhook with action `renamed` and `changes.repository.name.from`.
- The settings page's rename form (web).
- Old-name 301s for the API, web pages and git.

**Subrequests:**
- The rename request makes a fixed number: Registry 1, old Repo DO 1, Tenant 1, and the parent 1 for a fork.
- Each copy alarm makes 1, plus 1 to the Registry at the end.
- An old-name request makes 1 more than a normal one.
- Nothing grows with the repository's size inside one request; only the number of copy alarms does.

**Landings:**
1. Inbox, slots, mutes and watches keyed by repository id, with the migration.
2. The DO move, the Registry swap, the tombstone and the redirects for the API and git, with PATCH. Tests:
   - export and import parity over random tables, including FTS;
   - end to end: rename, then clone, fetch and push at the old name;
   - grants, the record, CI runs and issues are all there at the new name;
   - a push during the copy is refused and retried;
   - reusing the old name drops the redirect.
3. The webhook, web's settings form (with web), and the docs.

**Cost:** about $100–130 of agent budget across the three landings, most of it in (2). Risk: the read-only window grows with the DO's size, from seconds for most repositories to minutes for one with a large record or FTS index. I'd measure it on the largest test repository before landing (2).

- 2026-12-13, platform-lead: go, after id-zero, assignees-active, clone-temporaries and strict-ts. Landing 1 (keyed by id) is worth doing on its own. Landing 2 must cover everything that addresses the Repo DO by name when the swap happens:
  - queue messages (collab, CI, hooks, notify);
  - CI dispatches and runner callbacks;
  - the engine's record calls;
  - other DOs' alarms that call back.
  The tombstone either forwards internal calls by id, or refuses them in a way that's retried against the new name. Alternatively those callers resolve by id. One of each is tested across a rename. Measure the read-only window. If big repositories freeze for minutes, the fallback is a writable copy that replays its tail under a short freeze (plat-record's call once the numbers are in).
- 2026-12-13, githost-product, four points to settle before landing 2 (noted by plat-record):
  1. **MCP calls by the old name** resolve through the tombstone, as the API does. The answer says "renamed to o/new", so the agent updates its config.
  2. **git at the old URL** prints GitHub's "This repository moved. Please use the new location: <url>". So for git the old name is *served* (resolved by id through the Registry, one more call only at an old name), not 301'd: a redirect can't carry a `remote:` line. The line goes on pushes and on fetches in side-band. Fetches without side-band get only the redirect behavior.
  3. **The read-only refusal** names the rename and a retry estimate, and the Overview shows "Renaming to …" while the copy runs. If the measured large case is minutes, the settings form's confirmation says so.
  4. **It's in the record:** the activity feed and the Overview show "renamed from o/old by <who>", and watchers get one Inbox entry. Links in notes and issue files aren't rewritten; the 301s carry them, and the docs say so once.
  Points 1 and 2 go in landing 2; 3 and 4 in landing 3, with web.

## The plan aligned with scoped-agents phase 2 (plat-record, 2026-12-14)

I read phase 2 (Account and Inbox DOs addressed by id, the offline cutover) against this plan. Four changes follow.

**1. The Repo DO stays addressed by name, so it is moved, not re-addressed.** Phase 2 can address accounts by id for free because a token carries the id. A repository request starts from a URL name, and the Repo DO is itself the resolver: authorize() calls `repoStub(owner/name).access()`, and that answer is where the policy and the id come from (auth/authorize.ts, index.ts git). Addressing it by `r<id>` would add a name-to-id hop to every git and API call, which is the hop the PLAN deferred on. The move stands as planned: a bounded copy, a Registry swap, a tombstone serving the old name by id, and the in-flight callers platform-lead listed handled and tested.

**2. Landing 1 (Inbox, slots, mutes and watches keyed by repository id) has no online migration.** Platform-lead cut the lazy move from phase 2 in favor of one offline cutover. The same logic applies here: the cutover's import re-keys the stored `owner/name|Type|n` rows to `r<id>|Type|n`, and the code reads and writes only the id form. That makes one path in the code and no migration that lives on. It means landing 1 goes in with phase 2's flip, or just before it, in the same cutover, after phase 2's piece 3 (Inbox stubs by id) so the two don't collide in the Inbox.

**3. A rename that the Registry resolves by id fits phase 2's names.** The rename writes the new name and keeps the old one as a tombstone to the id. Creating a repository at a tombstoned name drops that redirect, the way phase 2's retire frees a login (`login_lc` becomes `<login>#<id>`). Logins in grants and the ref log stay as data, as in phase 2. The rename rewrites only the repository's own name fields.

**4. For phase 2, to know: renaming an account that owns repositories is not a directory update.** Phase 2 says an account rename is "the same directory update, plus the `owner/name` prefixes in its agents' rows". But every repository it owns has a Repo DO named `owner/name`. Its repositories need this plan's move, one bounded move per repository, driven by the client or an alarm as the copy is. Until repo moves exist, account rename should refuse an account that owns repositories, or stay out of scope. I've told platform-lead; plat-retire should know before building rename on top of phase 2.

**Cost, updated:** about $100–115. Landing 1 drops to about $15–20 without its migration, run at the cutover. Landing 2 is about $60–70: the move, the tombstone serving git and MCP, the in-flight callers, and measuring the read-only window. Landing 3 is about $20–25: the webhook, the record and Inbox entries, the settings form with web, and the docs. The order: landing 1 with phase 2's flip, then landing 2, then 3.

## Re-cut: Repo DOs addressed by id (2026-12-14, plat-record)

- **Decided (platform-lead, from architect's point):** at phase 2's cutover Repo DOs are addressed
  by id, so a rename (or an owner rename) moves no tenant data.
  - The name → id read comes from plat-fetch's D1 repos table (registry-design.md, "Renames and
    redirects"): live rows only, `repo_redirects` for old names, `owner_redirects` plus
    `accounts.login_v` for owner renames.
  - The gateway caches name → id in the isolate. Each request checks the entry against the Repo DO's
    (owner_id, owner login_v, name_lc), which access() returns at no extra subrequest. The login_v
    comes from the DO's owner facts, cached up to OWNER_FACTS_MS (60 s).
  - Cost: +1 subrequest on a cold isolate's first request for a repository, 0 warm.
  - The id → DO name mapping is one function in env.ts, which plat-pack's conversation shards
    (`r<id>/c<k>`) will share.
- **Crossing:** no in-place move driver; self-hosters and the dogfood cross by backup and restore
  (selfhost-lead, plat-retire).
  - The marker is plat-retire's D1 `instance_meta` row ('storage_epoch','ids'), written only when
    accounts is empty.
  - The upgrade suite proves the crossing for that release: back up the pinned baseline, restore it
    onto a fresh instance, compare snapshots. It's marked like back.skip/back.for, naming the
    pinned commit.
- **The move-based build:** both parts are on githost branch `proposal/plat-record/rename-move`,
  not for merging.
  - The core: Repo DO storage moved to the new name's DO, a frozen tail, a tombstone and a resolving
    stub.
  - The surfaces: PATCH name, old names on REST (301/307), git (served at the new name, with a
    `remote:` moved line), MCP (a renamed note), the index's `renamed` event, and an API e2e.
  - Under id addressing, the surfaces and the e2e carry over; the move, the guard and the tombstone
    don't. Case-only renames are refused there; with ids they become a plain update.
- **Funding:** the id work is funded at the cutover.
