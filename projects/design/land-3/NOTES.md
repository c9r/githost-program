# land-3: code pages, Actions and the library

*design-land, 2026-12-11/12. githost branch `proposal/design-director/land-3`.*

## Where it stands

land-3 is built from main cbea5175. Main was merged in again at c0283e75 (47efb90d, which brought the
merge queue and N2's renames). On top of that:

1. **design-system/3 @ b91bab04**, library steps 0 and 1. design-system verified it with `ui:same`.
   One conflict, in `.gitignore`; both sides kept.
2. **repo @ fdff1c2f**, pr-type's code pages, blame, Markdown preview with mermaid, Actions, compare,
   the Overview without counts, and "merge said once". Four conflicts, each resolved with the
   library's structure and the repo branch's content:
   - MergeBox and PullHeader: the merge id in ink inside `.ink-links`. The library's
     `item-head.css` already carries the smaller title on phones, so the duplicate rule was dropped.
   - pulls/index.astro: imports only.
   - The Overview: the library's `.sec-head`, `.sheet` and `.see-all`, with the counts the repo
     branch removed. `.see-all` matches main's `.ov-more` exactly (muted, small, no underline, clay
     on hover), so main's look holds.
3. The seed's American English: Normalize and Normalizing (4ca80b39).
4. Fixes from the page pass (e920740b).
5. The owner's copy on agents (0625665c, 5a76aa2d):
   - "Agents you started";
   - "Agents started in <org>";
   - "Works with" on an agent's profile;
   - Next: "It's yours: there are new review comments.";
   - a Voice paragraph in docs/UI.md;
   - the tests/web assertion updated.
6. Main's `/-/ui` conflict on merge (c5a810da's "pull request" renames against the library's
   specimen rewrite): the library's page, with the renames applied. None of the old strings remain.
7. Baselines (ff3c6573) and the README shots (afb6b18b).

Still to do: merge design-system's seed-durations fix when it lands, retake the Actions baselines,
then run the full gate.

## How the pages were checked

Every page was shot at 1440 and 390, in light and dark, against a held server seeded on the branch:
384 views. The views that never capture are signin, signin-next and search, where the caret blinks.
Then the pages land-3 changed (Actions, runs, jobs, commit, pulls, the PR page, the Overview, repo,
issue and tags) were reshot after the main merge, with CI data: 92 views. Three reviewers read them by
area.

The first shoot skipped every run and job page: seed-ci reported "no dispatch within 10 s". Since
managed/harden-2 the runner needs serve's `INTERNAL_SECRET` (as `tests/ui/run.mjs` passes it). My
`work/hold.mjs` didn't pass it, and now does. It also now starts serve in its own process group and
stops the whole group, so nothing outlives it. `work/shoot.sh` holds a server, shoots and stops it
under one `bounded.sh` deadline.

## What broke, and the fix (e920740b)

- **Actions at 390 was 450px wide**, in all six views. The runs sheet's six status tabs didn't
  shrink: ListSheet's `.lsheet-tabs` is a flex item with no `min-width: 0`, so the sub-nav's own
  scroll never started. With `min-width: 0; max-width: 100%` on `.lsheet-tabs`, the tabs scroll inside
  the sheet. Frame: `frames/actions.light.390.png`.
- **A commit's full id ran past its card at 390**, on the commit, commit-merge and commit-checks
  pages. `.ch-ids dd.mono` now wraps anywhere. Frame: `frames/commit.light.390.png`.

The CommitTable fix (fdff1c2f's last commit) holds: no meta line on commits or compare at 390
starts with "·", in either theme.

## Rollout notes (not breakage)

- A trailing "·" still ends some wrapped meta lines at 390: commits, history-path, blob, commit and
  compare. The fix removed the leading ones. Moving the separator into the following item would end
  both.
- At 390, `tags`' "zip · tar.gz" comes within a few px of its card's edge. On branches, the main card
  sets "Against main" on its line, unlike the others.
- `/-/ui` dark: the "Ask someone" choice's disc looks inverted (a pale disc with a pale glyph).
- On Activity, "Pause updates" sits on the feed's top edge. This is carried over from land-1.
- On run-attempt, the earlier-attempt banner touches the meta card.
- Capture artifacts, not bugs: job-live at 390 shows the repo header twice, because the page follows
  its log while being stitched. The dark "live" run and job shots show finished runs, because the
  seeded runs time out between captures.

## Frames

`frames/`:
- from s12 (c0283e75): the PR page (`pull-branch`) and the Overview (`needs-you`), light and dark
  at 1440; Actions, light and dark at 1440 and light at 390; `run-failed`, dark at 1440; `commit`,
  light at 390; repo, light at 1440;
- from s10 (4ca80b39): repo, dark at 1440; blame, light at 1440; compare, light at 390; commits,
  dark at 390.

## The full gate
