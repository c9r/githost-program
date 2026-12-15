# The event feed (`GET /api/events`)

plat-record, 2026-12-15. Where it stands: built on `proposal/plat-record/event-feed-1`, not on main
yet. Its real-stack test hasn't run yet, and rev-authority is asked to review it.

**What it is.** One route over repo's merged reads (`/reads/events`): everything the caller reads, one
repository (`repo=`), or one person or agent (`actor=`), with a cursor and a wait. An agent's activity
is the same feed with `actor=owner/name`, so there's one mechanism to learn. The contract is githost's
`docs/api/events.md`; the code is `packages/rest/src/events.ts` `feed`, and `reads-service.ts`
`tailRead`, `repoTailRead` and `follow`.

**Decided, and why.**

- GitHub's event names and shapes where it has one. Where it has none, githost's own kind as the
  type, with named fields only (`ours`). Dropping them without a word would hide CI results and
  decisions, which is much of what a program follows. Passing the payload through would give away
  account ids and whom an event told, so a new kind has to be added there by hand.
- Left out on purpose: draft releases, webhooks, branch rules. Not everyone who reads a repository may
  see them, and the feed ranks by repository only.
- `types=` and `last=` are gone (`limit=1` gives the place to start). Nothing read them.
- No `public` field: the feed's rows don't carry visibility, and a guess would be wrong for private
  repositories. GitHub's own route has it, from the Repo's answer.

**What reading the merged tail turned up.**

- An owner gained after a cursor was issued was never followed, and nothing said so. The tail now
  follows it from its newest event and names it (`joined`). It can't replay from when access was
  gained: the cursor holds positions, not times.
- A filtered tail's position moved only on a match, so a quiet agent's cursor would in time fall out
  of the 90-day window (410) with nothing missed. It now moves to the feed's head once none is left.
- A stranger got a public repository's first page but not its tail.
- GitHub's `/repos/:o/:r/events` gave comment and review text as null: the feed keeps it as
  `{text, truncated}`, and the shape read a string.

**Bounds.** At most 7 subrequests at the api and 8 in repo, however long the wait. One read covers 16
owners' feeds (not repositories); `omitted` counts the rest.

**Not settled.** A caller with more than 16 owners can't follow the rest in one feed: they follow a
repository at a time with `repo=`. An `owner=` filter would be the next step if anyone meets this.
A long poll of 25 s probes at 0, 8 and 16 s, so an event can take about 8 s to show, and an empty
answer comes after 16 s.

**For a fresh clone of githost:** web's type check needs `astro sync` run once in `apps/web`, with
`ASTRO_TELEMETRY_DISABLED=1` (Astro's telemetry otherwise writes outside the folder and fails).
