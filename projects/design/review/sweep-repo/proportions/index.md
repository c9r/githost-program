# Proportions and the file page: before and after

design-system, 2026-12-13. Before is githost main before this batch; after is the batch as it
landed (SHA below). Each image is a full page taken with the gate's screencast capture by
scripts/ui-shots.ts.

**Landed:** githost main SHA_PENDING.

The rule (docs/contributing/ui.md, "Widths"): a box takes its column's width; the reading measure
belongs to the prose inside it; an outline sits inside the box; nothing reserves a track it
doesn't fill.

| Page | Frames |
|---|---|
| A document with its outline: the owner's fault | [before and after, night 2000](pair.doc-outline.dark.2000.png) · after: [night 2000](doc-outline.dark.2000.png) · [day 1440](doc-outline.light.1440.png) · [night 390](doc-outline.dark.390.png) |
| A file (code) | [before, night 2000](before.blob.dark.2000.png) · after: [night 2000](blob.dark.2000.png) · [night 390](blob.dark.390.png) |
| Blame | after: [day 1440](blame.light.1440.png) |
| A decision (was capped at 44rem under full-width bars) | [before, night 2000](before.decision.dark.2000.png) · after: [night 2000](decision.dark.2000.png) |
| Settings (the sheets stopped 200px short) | after: [night 2000](settings-profile.dark.2000.png) |
| New repository (form and notes stopped 176px short) | after: [night 2000](new-repo.dark.2000.png) |

## What changed

- **The file page** uses RefBar like its folder: the branch picker, the path with the file's name
  as its h1, and Watch at the end of one line. Below it is one box: the latest commit with History,
  then a toolbar (Preview / Code / Blame, the size, Raw), then the file. The old page had no
  picker, a mono path, and the views and actions floating above the card. Blame is the same.
- **Document** fills its box. The prose (paragraphs, lists, headings, quotes) keeps `--measure`;
  tables, code and pictures may use the full width; the outline sits inside the box at its right.
- **Pages capped narrower than their column** now take it: the decision page, the settings
  column and /new's form. The profile's stats strip, which widthRule also caught, was fixed on
  main by its own owner while this batch was in flight.
- **Gate:** `widthRule` (tests/ui/rule.ts, wired in both test:ui paths). It flags a sheet whose row
  (the sheet plus what's beside it, at any level up to the page) stops more than 96px short of
  the page column. Not flagged: a narrow page, dialogs and menus, controls, a sheet inside a
  sheet, and a card centered on its own. The sign-in sheet passes because it fills its own
  centered column, not by exemption. Checked by putting the old geometry back in the page (a
  760px card plus an outline): it flags a 240px strip at 2000 and 1440. Across every page in the
  shot list at 2000 and 1440 it now flags nothing.
- **Tab strips at 390:** the fade under the scroll chevrons is clear for 2.5rem, past the button,
  so no sliver of a cut tab shows beside it (sweep-collab's report).
