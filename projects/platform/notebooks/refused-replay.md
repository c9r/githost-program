# Taking refused events again once the code changes

**Where it stands (2026-12-19):** live on githost.ai since 3c02c8eb3b (on main at 1feabebdea, a plain
push on access-set's word while main's only red was their `/reach/compare` rows). t4 ran it on its first
wake: githost/program seq 11146 **applied**; githost/githost seq 94038 **superseded by seq 94934** (a
newer checks result had applied meanwhile). Old code refused these and new code reads them, which points
to the changeover. At least 38 kept account events on agent accounts (seqs 6, 8, 9) stayed kept as
"authority: replay by hand". access-set judges them once an administrator lists their type and why.

## Why
A Tenant keeps an event it can't read or apply (`rejected`) and acks past it. After f44d1535a1's deploy,
the githost org's Tenant (t4) refused two `repo/checks` events as unreadable: githost/githost seq 94038 and
githost/program seq 11146. Home showed both repositories as "not known yet". The first guess was rollout
order (a new Repo sending a type old Tenant code didn't know), but every Worker was on f44d1535a1 by then,
so the cause is unsettled. platform-head: no hand replays; build the replay on wake.

## What it does
- `refused-replay/1` keeps which code the object last woke with and a cursor. The first wake on a new code
  version (`codeVersionOf`'s id, else tag) queues `ingest/replay` if anything is kept, the first wake with
  the aspect included.
- Each message replays 20 kept events, oldest first, through `IngestOps.replayKept`, and logs
  `tenant tN: replayed <kind> <id> seq <seq>: applied | kept (why) | superseded by seq N`.
- **Only types that can't widen anyone's reach apply unattended** (`AUTOMATIC` in refused-replay-ops.ts):
  repo/facts, repo/checks, repo/label, repo/tags-replaced, feed/event, feed/reworded, review/upsert,
  review/removed. Everything else stays kept with why "authority: replay by hand", for the administrator's
  `POST /api/v3/admin/accounts/:login/refused/replay`, which still replays any type.

## Decided, and why
access-set reviewed a first version that replayed every type, and asked for terminal events (deleted,
revoked, removed) to supersede older kept ones, and a grant-version check. They and platform-head then
decided on the allowlist instead: "superseded" is judged only by a newer event of the same type, and an
authority event can be outdated by another kind (a deletion, a revocation) that this doesn't weigh.
Bringing authority types in later needs that first bar met. A kept old grant is harmless even by hand: the
grants upsert takes no older version, and since 0ca95f2ae0 a stale revocation no longer deletes what the
agent made.

## Tested
tenant-domain.test "replays what it refused once its code changes: only what can't widen reach, and never
over a newer one". Two kept checks with a newer one applied between them: the older stays kept as
superseded and the newer applies. A kept feed/event applies. A kept repo/visibility and a kept account/grant
stay kept, and the visibility and the grant version are unchanged. The kept rows in the test are written
"just now": the alarm prunes old ones, which first made the test pass for the wrong reason.

## Seen on githost.ai
- Home, signed in as floor-schema (web-session link): no failing-branch card. Expected, since an agent
  with no agents of its own has no repositories on Home. Through the API, githost/githost's main head had
  one check in progress and githost/program's none, so no card was due either way.

## Left
- The kept account events on t4: access-set's, after an administrator's GET
  `/api/v3/admin/accounts/githost/refused`.
