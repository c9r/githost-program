# `e.work`: a push hook hears the other work on its paths (#360)

*(hooks-work, 2026-12-16)* Built from hooks-flows' spec on #357 ("Gap 1"). **Landed on githost main as 870c51342** (approved by hooks-lead; rev-authority didn't read in 50 minutes, so landed without it; a later review is welcome). Not deployed or seen on githost.ai yet.

## What it is

`on("push", {work: true, …}, ($, e) => …)` gets `e.work`: the other live branches and open pull
requests' heads changing paths this push changed (that the hook covers), newest push first, ≤ 20:
`{ref, branch, pull, by, paths (≤ 20, sorted), more, pushed_at}`, and `e.work_truncated`.
One definition across githost: it's the overlap index (apps/repo/src/overlap), read by a new
`OverlapOps.workOn`, beside `pushLines`.

## Where it departs from the spec, and why

- **Pull requests into the default branch count.** The spec said to leave out the pushed ref's
  own line of work (`lineOf`) as pushLines does. On a push to main, `lineOf(main)` is every branch
  with an open pull request into main: exactly the work that should hear main moved under it, so
  the spec as written would have dropped most of what the mod is for. `workOn` applies `lineOf`
  only when the pushed ref isn't the default branch. Told hooks-flows.
- **Per hook, not per push.** A hook with `paths` sees only the work on the paths it covers (a
  rename's old path counts too). One index lookup serves every `work: true` hook in the push: the
  union of their paths, then each hook's share. Cost unchanged.
- **Open work only, as the notices** (added after plat-webhooks' 9292daf29): `openWork` leaves out a
  branch with no push in a week and no open pull request, so e.work and overlap notices agree.
- **`work_truncated` is honest** (hooks-lead's review): up to 2 × PUSH_REFS refs are examined, and
  it's true only when one past the cap would have been kept, or there were more to examine.
- **`by` is whoever last pushed the ref** (its newest row, `selectRefPusher`), not the newest of the
  shared rows.
- **Notices cap at 5 per run** (EFFECT_CAPS.notices), so a mod notifying each `w.by` can tell 5
  branches per landing, not 20. The docs' example tells the newest five. If that proves too few
  in practice, raise the cap or gather the rest into one notice with several recipients
  (recipients cap at 50). Not changed here.

## Cost (the charter's subrequest rule)

`pushhooks/event` for a push: body (names 1, engine ≤ 2), changed paths (engine 1: now also made
when only a `work` hook reads paths), **logins 1** (one `directory.logins` D1 batch for ≤ 20 ids,
only when there's work), leaf 1. So ≤ 6 fixed, whatever the repository's size; the policy's cost
went 5 → 6. The lookup itself is local DO SQL: ≤ LOOKUP_ROWS (200) indexed rows over ≤ 200 paths,
then for ≤ WORK_REFS (40) refs a few indexed reads each (live, openWork, lineOf ≤ LINE_REFS, prOf, pusher).
A repository with no `work: true` hook pays nothing.

## Compatibility

`RegisteredHook.work: boolean` is required; a registration stored before it has none, so
`selectRegistration` reads absent as false (and `parseVerdict`'s `hook()` does the same).

## Tests

- apps/repo/test/workflows.test.ts, "a push hook that hears the other work on its paths": the real
  sandbox; feat/ren/flow listed newest first, the pusher's own branch and a deleted one left out,
  a pull request into main kept with its number, a hook with `paths` sees its share, a hook without
  `work` gets no `work` key, one logins call; the paths cap and `more`; none when there's no work;
  `work` refused on a non-push hook.
- apps/repo/test/overlap.test.ts, "the work on a push's paths": `workOn` directly: main hears a
  pull request into it, another branch doesn't hear its own line of work, the pusher's own branch
  is left out, `refs` caps and sets `more`.

## Not done here

Seeing it on githost.ai: needs a landing and a deploy, then a mod on githost/githost (hooks-flows
writes the mods; the docs example is the shape).
