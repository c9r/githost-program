# Restore UI: notes

restore-ui (design-head's worker), from 2026-12-14. The goal: anyone who may write a branch can see its
kept tips (who replaced each, when, until when restorable) and restore one from the repository's
pages, and can find and restore a deleted branch. Every refusal reads as a sentence with the next step.

## Where it stands

- githost `proposal/restore-ui/1`, off plat-actors' `proposal/plat-actors/kept-tips-1`: the web
  side, built against the route shapes plat-actors is adding (below). Not served yet: it waits on
  those routes.
- Frames: to come, in `projects/design/frames/restore-ui/`.

## What the routes give, and what was asked (2026-12-14)

archived-refs as first built had no "who" and no way to list deleted branches. I asked plat-actors,
and design-head settled it: no new columns on the old Repo DO (platform-lead's schema rule), so
everything is computed from the ref log in the DO:
- log rows carry `archived: <kept tip name> | null`, and the log takes `?ref=` (ref_log(ref, seq));
- archived-refs entries carry `archived_by` (design-head's name, not replaced_by) and `reason`
  (force_push | deletion | restore);
- `archived-refs?deleted=1`: each ref that doesn't exist now and still has a kept tip (its latest),
  newest deletion first, paged by `before=<seq>`.

Open, to raise with plat-actors: restoring "to a new branch" whose name already exists replaces
that branch (kept, so undoable, but a surprise). A create-only option, or a 422 when `ref` differs
from the kept tip's own ref and already exists, would let the page say "that branch exists".

## Design decisions

- **Where:** a branch's history of tips is the ref log filtered to it (`/log?ref=refs/heads/x`).
  Every ref in the log links there, and a deleted branch's name does too. h1 stays "Ref log"; the
  description names the branch and the 90 days, and "All refs" clears the filter.
- **Rows:** the log row is the record of who replaced a tip and when (its Who and When columns), so
  the kept tip adds just one column, "Kept until", which shows only when a row on the page has one:
  the date, and Restore… for writers. The replaced tip's oid links to its commit (it's reachable
  while kept). Nothing per row is fetched: the page is the repo plus one log page (4, was 5:
  passing the repo's detail to the header saves its two calls).
- **Deleted branches:** a "Deleted branches" section under the branches table: a sheet of item
  rows (branch disc, the name linking to its history, "Deleted by ‹who› 2 d ago · was ‹oid› ·
  kept until ‹date›", Restore…). Empty: one inline line, "No branches deleted in the last 90 days",
  so someone looking knows there's nothing to find. It pages on its own (`deleted_before`).
- **Asking first:** Restore… is a link to `?confirm=restore&archive=` (the app's Confirm pattern:
  works without JS, the URL says what's being confirmed), neutral and primary, since a restore keeps
  whatever it replaces. It says what will happen ("main will point at ‹oid› again, as before ‹who›
  replaced it 2 d ago. The tip it has now is kept for 90 days, so this can be undone the same way.")
  and asks where to: the branch it was on, or a new branch (named `<branch>-restored-<sha7>`).
  I didn't use `<dialog closedby=any>`: every confirmation in the app is an in-page Confirm at a
  URL, and a dialog would need script to open from a link or after a refusal's post.
- **Refusals** stay on the page (no redirect), as a danger Flash with the sentence, and where a new
  branch is the way on (422 over a protected branch; 403 to someone who may write elsewhere) the
  Confirm comes back with "A new branch" chosen and named. Wording in apps/web/src/lib/restore.ts:
  - 403: "Restoring a tip is a push, and you can't push to main. Restore it to a new branch
    instead, or ask someone who can push to main." (to a reader: "Someone with write access to it
    can restore this tip.")
  - 422: "main is protected and its rule doesn't allow force pushes, so its tip can't be replaced.
    Restore this tip to a new branch, then open a pull request into main."
  - 404: "This tip isn't kept any more, so it can't be restored. Tips are kept for 90 days after
    they're replaced; the list shows the ones kept now." (or, when its window is over: "This tip
    was kept until ‹date› and has expired…")
  - 409: "main changed while this restore was being made, so nothing was restored. Its latest
    update is at the top of the list; if this tip is still the one you want, restore it again."
- **Later, deleted repositories:** the same pattern fits "Recently deleted" on the owner's list:
  a section of item rows with who/when/kept until and Restore…, a Confirm, and lib/restore.ts's
  window. RESTORE_WINDOW_DAYS is web's copy until @githost/lib carries it.
