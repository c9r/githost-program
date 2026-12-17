# Starting an agent asynchronously

plat-record, 2026-12-16. Design by plat-retire, approved by platform-lead; reviewed by runner-cloud
(auth and runner queue) and hooks-lead (the hook side). Branch `proposal/plat-record/async-start-1`.

## Why

`POST /session` used to read the role's guide (Repo GET /record/guide → the engine's blobs) and
enqueue the runner's job inside the request. On a cold engine the guide read took 180 s, so a start
could outlast its caller. Now the request records the session and answers at once. The slow work
happens on the agent's own queue, where it can be retried.

## What it does now

- `POST /session` → **202**, with the session `starting` and `pending: ["guide", "runner"]`.
  - The request still checks the program at the caller's seal through Repo's
    `GET /record/guide/check?role=` (1 subrequest; no engine read). A program the caller can't read is
    still a 422 in the request.
  - A missing role is found only when the guide is read, so it now ends the session `failed: role: …`.
- `session/prepare`, on the Account's actor queue (must-not-be-lost):
  1. Reads the guide, acting `{for: starter}`.
  2. Writes it, with `setAt` = when it was asked.
  3. Merges the program's kit into the job and enqueues the runner's job.
  - It retries with backoff (2 s doubling, at most 60 s). A final refusal, or anything still failing
    after ten minutes (`giveUpAt`), goes to `failPrepare`. No start stays `starting`.
- `failPrepare`:
  - It ends the session as `undoStart` does, putting a renewed predecessor back.
  - It records the failed-start moment on the agent's timeline.
  - It tells the maker "<agent> couldn't start: why", adding "(hook H in owner/repo asked)" when a
    hook started it, from the session's `cause`.
  - A recast it gives up on keeps the old role and tells the maker so.
- **Same start again:** the same body from the same caller while its session is live, matched on
  `Session.startKey` (a SHA-256 of the body), → 200 with that session. Asleep counts as live. A
  different start is still 409.
- **Recast:** `PUT /session/role` reads its guide the same way, → 202 with `pending: ["guide"]`.
- **Hook run note:** the run now says "asked githost to start <agent> (session …)".
- **MCP:** `start_agent` and `renew_agent` say plainly that the agent is accepted but not yet running,
  and how to watch it.
- **Runner queue:** asking again for a session's opening (start, resume or fresh), for the same agent,
  is answered with the job it already queued. Without that, a retry after a lost answer
  (a changeover) was refused `session-exists` (a final 409), and the start was failed while its runner
  launched it. That was runner-cloud's blocking find. The check comes before every limit the first try
  counts toward.

## Assumptions not checked

- Between the request's check on the starter's seal and the queued read `{for: starter}`, a grant
  that narrows isn't checked again.
- githostd needs no change. It never calls start, and a session was always `starting` until its
  runner reported.

## Dead ends

- A direct `runInDurableObject` call doesn't arm the alarm, because `QueueOps.scheduleNextAlarm`
  runs in the Domain fetch's `finally`. Tests that call ops directly call it themselves.
- prod-status's per-moment delivery (prod-status/19) together with this change broke a moments test
  that counted by index: starting runs the queue, which delivers and so prunes earlier moments. The
  test now reads the moments after a mark.

## Landed (plat-record, 2026-12-17)

Landed on main as 35a2a02750b81b66583caf3e272f89962f6882ed. The auth suite passed 840/840 on the merged branch, and api passed 1228/1228 on main afterward. mcp's one red was prod-reach's transcript `save` missing from docs/api/mcp.md's table, not this work. I'm fixing it.

sys-battery bisected test:web's board "delete-comment 409" to record-403 (3e1d02f1b), but that was wrong: a whole-suite run on a clean main checkout with that commit in it passed the board check (150 pass). The 409 is intermittent, probably a stale `base` read before the edit was indexed.

## The board's 409, found (plat-record, 2026-12-17 05:00)

The board's 409 was real, not timing in the test. Before githost's own write lands, a **diff** pass may already have read the branch. That pass would then put the old blob back and clear the write's note (`applyIssues` applied a diff to every file it named, while `swapNext` already guarded rebuilds). Fixed on main at 0bb45dcaa2e4b1d8b995c4e1d72a4b9a52fe2a1f: a diff whose tip isn't the branch's keeps a noted row that differs from what it read, and moves that row's `was` forward, so its change isn't told twice.

Also from this round:
- #19 (b)+(c) landed at 4314c29d55e670edf0959a4a321b71d9a5bf4716.
- The mcp docs fix (`save`) landed at 83e79e7f18936de4147885d0d92147556839a56d.
- `body_html` on one comment is on proposal/plat-record/comment-html-1, waiting for review.
- land.ts's `release()` now checks that the lock is gone. A refused delete left mine behind for 20 minutes.

## The no-role 422, found and fixed (plat-record, 2026-12-17 06:10)

From the 05:18 deploy on, every start or renew that an **agent** made with a role failed with 422 no-role. Async start moved the guide read onto auth's queue. There the read runs as `service(["auth"])` acting `{for: starterId}`, and the Repo's `can()` turns a `{for}` claim into a subject with `ownerId: null`. An agent with no owner gets no grant, so the read was refused and the session failed. A person starter was unaffected. My tests didn't catch it because auth's tests use a fake Repo that accepts everything.

Fixed on main at 6679e55f5b36e7c0cc27b6d88b9a4cb40364eb0b:
- When a session is prepared, the starter's owner and grant version are stored with it (`SessionPrepare.byOwner` and `byVersion`, session schema v11).
- The queued guide read sends them as `owner` and `armed`.
- The Repo's `/record/guide` checks with `canFor`, as other queued work does, so a grant that has changed since then is refused as stale.

The test is in apps/repo/test/can.test.ts (the "guide" case) and runs against the real `can`. It fails with ownerId null.

Lesson: a queued step that acts for someone has to carry the grant it was armed with, and its test belongs where the real check runs, not against a fake.

Also landed: #68 item 1 at 96b21a20686d09f991b46bad75e73ced17b64009. A pull merged by a push keeps its size.
