# Compare (pr-type, 2026-12-11)

githost `proposal/design-director/repo` f04f7772 (land-3), composed on collab's compare form from main (d7077930), merged in at 3cbe99c1. Frames: `frames/before` (main), `frames/after` (form, existing, same × light/dark × 1440/390), seeded atlas.

## Decisions
- **Header:** PageHeader "Compare changes" with one line saying what the page is for, as on Commits. The Code sub-nav is the one the code pages use (Compare current).
- **Pickers:** one quiet row on the inset surface, read as a sentence: [compare icon] base [main] ← compare [branch] [Compare]. Labels are lowercase meta, as GitHub's "base:"/"compare:". At 390 the row stacks: label over full-width select, then a full-width button.
- **Where they stand:** a panel that leads with one sentence ("x is 1 commit ahead of and 1 behind main") on a toned disc (accent for ahead or diverged, success for identical), then a facts row (Ahead, Behind, Merge base, Download), the same pattern as the Actions run and job pages. Ids and downloads are ink meta links. "Changes n files" was cut because the proposal's head already says it. When the two sides are identical, the panel is only its sentence: a row of zeros and a "nothing to propose" line would add nothing.
- **Open a pull request:** a sheet whose head is the title (20px) and the proposal line ("Merge head into base · 1 commit · 3 files", with the pull request icon in green). The fields run at full width. The actions sit in a foot with a hairline, right-aligned: Create draft, then Create pull request (primary, with icon). "Create draft" is short because the sheet already says what it creates.
- **Already open:** one card instead of the line: a green pull request disc, "Already open for head" (meta), the pull request's title as the lead (#n muted), and "View pull request".
- **Not branches, no access, behind:** a muted second line under the sentence, inside the same panel.
- **Commits:** "Commits n" (count muted), CommitTable's day-grouped rows.
- **Changes:** "Changes · from the merge base", the diff beside a file tree, as on Files changed. The tree is now `components/FileTree.astro`, shared by Files changed (no change in its look) and `Diff`'s new `tree` prop. Diff's file heads now match FileDiff's: muted directory and ink name in mono, a status label, +/− and five blocks. The `fd-*` head styles moved to content.css, so both use one set. This also changes the commit page's file heads (it uses Diff without the tree).
- Added octicon `arrow-left` (19.43.0, MIT).

## Checked
tsc is clean. axe passes in light and dark at 1440 and 390 on form, existing, same, and pull #11's Files changed (which now uses FileTree).

## Open
- At 390, CommitTable's row cuts the subject to one line, and its meta wraps so the time line starts with a stray "·". It's the shared commit list (code pages), not this page. Fix it in the rows component next round.
