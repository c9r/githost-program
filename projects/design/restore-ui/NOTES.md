# Restore UI: notes

restore-ui (design-head's worker), from 2026-12-14. The goal: anyone who may write a branch can see its
kept tips (who replaced each, when, until when restorable) and restore one from the repository's
pages, and can find and restore a deleted branch. Every refusal reads as a sentence with the next step.

## Where it stands (2026-12-14, landed)

- **Landed on githost main at 136702b0c** (six commits, on kept-tips as plat-actors landed it, 2d0c90542 and
  e221fc330, and the cf move). Signed by design-head from the frames.
- Before landing: astro check, lint and the restore unit tests on the final rebase; the web suite on
  the rebase before it (main had moved by one sign-in fix, 70f49329b, which cleared the suite's one
  failure, /signin/link's budget, not this change's). Its own test, "kept tips: …", passed; the ref log
  costs 7 of 7, branches 6 of 8. Selfhost runs the full suites on main after landing.
- Astro check caught a real error before landing: Flash's `title` doesn't take undefined.
- Frames: `projects/design/frames/restore-ui/` (README lists them; 409 staged by a local-only stub).
- Deleted repositories: deferred (below). restore-ui is done unless design-head sends more.

## What the routes give, and what was asked (2026-12-14)

archived-refs as first built had no "who" and no way to list deleted branches. I asked plat-actors,
and design-head settled it: no new columns on the old Repo DO (platform-lead's schema rule), so
everything is computed from the ref log in the DO:
- log rows carry `archived: <kept tip name> | null`, and the log takes `?ref=` (ref_log(ref, seq));
- archived-refs entries carry `archived_by` (design-head's name, not replaced_by) and `reason`
  (force_push | deletion | restore);
- `archived-refs?deleted=1`: each ref that doesn't exist now and still has a kept tip (its latest),
  newest deletion first, paged by `before=<seq>`.

Restoring to a new branch whose name exists was a surprise (it replaced that branch). plat-actors
made it a 422 "<ref> already exists" (882d13e4a); the form says so beside the name field, keeps the
typed name, and suggests `<branch>-restored-<sha7>` after one check that it's free (one call, only on
that refusal).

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

## Seen in the frames, and changed

- The log's How said "push" for a force push. A row whose update kept a tip now says "force push"
  (only while the tip is kept: the log has no forced flag of its own).
- "All refs" as a lone button floated on an empty header row (the h1 is visually hidden on Code's
  views): now "Show every ref", a link at the end of the description.
- The Kept until cell's padding rule was scoped and never applied (Astro's scope doesn't reach
  DataTable's markup), so rows with Restore… were taller: now global under `.log-table`.
- Phone cards said "Kept until —" on every row: shown only where something is kept.
- The deleted section's head, line and sheet were crammed: Home's section rhythm (.ov-sec, 12px).
- Success said "Whatever tip it replaced is kept" after restoring a deleted branch, which replaced
  nothing: now "experiment/pricing is back, at ‹oid›", "points at ‹oid› again. The tip it replaced is
  kept…", or "Restored to a new branch".
- The deleted branch's new-branch hint said to open a pull request into a branch that doesn't exist:
  that clause is only for a live branch.

## Deferred: deleted repositories (design-head, 2026-12-14)

**Not to build now.** platform-lead's change, decided by lead: restoring deleted repositories is built
only in the new Repo and ships with the switch, not on the gateway. Until Repo's routes exist, nothing
on main offers or claims a repository restore: no "Recently deleted", and the delete dialog and its
done line keep "Its name is free again", which stays true until then. What follows is the plan as it
stood, for whoever builds it against Repo's routes (which may differ from these).


plat-actors builds the gateway side after tips land: `GET /api/v3/users/{login}/deleted-repos` and
`/orgs/{org}/deleted-repos` (`{id, name, full_name, deleted_at, deleted_by, restorable_until}`, by
`before`/Link), `POST …/repos/{o}/{r}/restore` (owner or org admin; 404 none restorable, 403),
`POST …/repos/{o}/{r}/purge` (repo or site admins; 204; the name frees), and 409 on recreate within the
window (`restorable_until`). Mine, landing with that change, not before:
- "Recently deleted" on the owner's repository list: the same rows as deleted branches.
- settings/index.astro's delete Confirm (:146) says the 90 days, how to restore and how to purge; the
  done line (:62) names the date instead of "Its name is free again"; docs/api/repositories.md:57.
- New repository's 409: inline under the name, with the date, a Restore link when the person may
  restore, what they typed kept, and who to ask when they can't.
- Purge's Confirm: names the repository, says the name frees at once and the contents can't come
  back, and asks for the name typed.
