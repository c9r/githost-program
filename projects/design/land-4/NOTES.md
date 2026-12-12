# land-4: the branch picker, Clone ▾, phones, and the rollout fixes

*design-land, 2026-12-11/12. githost branch `proposal/design-director/land-4`, from 1715866e.*

## Where it stands

**a920067a: full gate:quick, all 14 suites green** (`work/gate5.log`, 1290 s). That includes ui, on
baselines retaken on this branch. Main was merged twice: 0c61b0a8 (CI L15), then 9b2ca179
(design-system's seed-ci-2, the canceled run's Took held at 21 s). Since then main has moved on
to a30d5ae8 (H6 invitations, notifications baselines retaken on main). Before landing: merge it,
retake the notifications baselines on the merge, and rerun what it reaches (tsc, web, ui).

## What changed, by the item it answers

Lead's items:

1. **BranchPicker** (`components/BranchPicker.astro`, `styles/components/branch-picker.css`, a
   /-/ui specimen). It's one button with the current branch or tag, and opens a list of branches
   and tags. Each is a link, so choosing one navigates. The list sits on a native `<details>` (a
   Menu), so it works without JavaScript and scrolls. With JavaScript, a filter field narrows it,
   and Enter takes the first match. It's used on the Overview and on commits, and Switch is gone.
2. **Counts only in About.** The Overview's toolbar now has plain Branches and Tags links.
3. **"Canceled · didn't start"** replaces "0 s". It applies to a run, job or check canceled with no
   start or under a second (`took()` in lib/format.ts): on the Actions list, run page, job page,
   job cards and ChecksSummary.
4. **Blame's Pushed by strip** reads "planner for ines · 9 lines". The share bar shows only for two
   or more pushers. Then the owner's note: the label, name, "for ines" and count share one text
   baseline, and the mark centers on the line.
5. **Tabs and sub-navs on phones.**
   - UnderlineNav snaps to tab starts. Layout's script brings the current tab into view from the
     first tab start it still fits from; before, it centered the tab.
   - The faded edge is clear for its last 1rem. A last tab (Files changed) can't be start-aligned,
     so that edge fades rather than showing a word's tail.
   - Below 640px, a SubNav of five or more segments wraps, as separate segments. Four or fewer
     share one row.
   - Settings' nav, which scrolled, wraps the same way. It wasn't asked for, but it's the same kind
     of nav, and the retake showed it cutting "Agents" at 390.
6. **Diffs soft-wrap below 640px.** This covers diff rows (with a +/- cell) and hunk headers only.
   The line numbers and marker stay, and a continuation line hangs 2ch in. File and blame views keep
   scrolling: the first version caught blame too, and the reshoot showed it.

Owner's notes, via lead:
- **The phone header** has no rule between the mark and the section's name, and the gap is closed
  to the brand's own.
- **Dropdown chevrons**:
  - every `<select>` has `appearance: none` and our chevron, a token-colored triangle 12px in from
    the right edge, with 36px of padding;
  - under forced colors it's native again;
  - `.has-caret` triggers have a 16px caret, 12px in and 8px from the label;
  - a "Select and MenuTrigger" specimen in /-/ui.
- **Clone ▾ off the navbar** (`components/CloneMenu.astro`). It holds the HTTPS URL with copy, the
  credentials hint and tar.gz · zip, at the right end of the toolbar on the Overview and the tree
  view. It's out of RepoHeader entirely, and About no longer repeats the URL. On phones the picker
  and Clone share the first line.

My land-3 rollout notes:
- **The trailing "·" at 390.** Each separator now belongs to the item after it and sits in the gap.
  It's clipped when that item starts a line (`overflow-x: clip`), so no line starts or ends with one.
  This applies to CommitWho (commits, history, blob, commit, compare) and to ListRow meta lines
  (Actions, pull requests, issues, as `<span class="sep">`).
- **Tags**: downloads are labeled "Download" on phone cards.
- **/-/ui dark, "Ask someone"**: when checked, the neutral disc's glyph takes the canvas color. It
  was pale on pale.
- **Activity**: room under the feed bar. The feed list's `margin: 0` had overridden `.stack`'s.
- **Run page**: room between an earlier-attempt banner and the summary card.

Also:
- The Actions filter now says "Canceled". The wire value stays `cancelled`.
- tests/web looks for the picker and Clone in their new places. "2 branches" is gone; About's
  clone field is gone.
- docs/UI.md has the new components, the dropdown rule, the separator pattern, the phone behavior
  and "didn't start".

## How it was checked

- **s14** (75e13e01): 15 pages × 1440/390 × light/dark. I reviewed the crops myself. Problems found:
  - the PR tabs' left fragment;
  - blame wrapping;
  - "Cancelled";
  - the Actions list's trailing dots.
- **s15** (adc7128f): reshoot of pull-files, actions, pulls, issues, blame and /-/ui. All four were
  fixed, except the PR tab edge, which needed the clear fade.
- **Baselines**: retaken twice (bl15, bl16). 36 shots changed; they're the pages land-4 touches.
  The settings retake showed the settings nav, fixed before bl16.
- **Not done**: the README shots weren't retaken. The README has no repo-page shot, and the
  Overview and PR shots change only in the header at 390.

## Frames

`frames/`:
- from s14: repo light 390; blame light 1440; compare dark 390; tags dark 390;
  run-attempt light 1440; activity light 1440;
- from s15: actions light 390; pull-files light 390; blame light 390;
- baselines (a920067a, the gate's own shooter): repo dark 1440 (`code.dark.1440`, the diagram drawn); settings light 390; /-/ui light 1440; pull dark 390.

## The diagram in s14's dark frame

s14's repo.dark.1440 showed the README's mermaid as source. The baseline the gate took on a920067a
(`code.dark.1440`) shows it drawn, and the gate's ui matched against it, so it draws in dark. s14's
first shots came from a cold server. There, the shooter's aria-busy wait (15 s) ran out before the
mermaid chunk loaded, and the wait swallowed its timeout and shot anyway. Now (1b9f71cd) the wait is
30 s, and running out fails the capture instead of shooting the half-drawn page. The frame is the
baseline.

## Lead's look (approved, three changes before landing)

1. **The dark frame's commit reads 00000000.** It's the UI gate masking ids, not the page: the
   shooter's normalize writes every commit id as zeros (tests/ui/shoot.mjs:41, :51), so baselines
   don't change with the seed's shas. The s14 frames come from my shooter, which doesn't mask, and
   show the real id (9ce34668).
2. **The code toolbar keeps the branch picker and Clone ▾ only** (d7a948dc). The sub-nav right
   above it has Branches and Tags.
3. **Diagrams on phones keep their natural size** (d7a948dc). Below 640px a mermaid figure keeps
   the SVG at mermaid's own width and scrolls sideways. When it overflows, it becomes focusable
   (`tabindex="0"`, region "Diagram, scrollable"). Desktop is unchanged when the diagram fits.

Then main was merged (4a90751e, H6 invitations). Next: the needs-you and notifications baselines
retaken on the merge, then tsc, web and ui.

## Landed

**46dcaec6** (bf9e56f7..46dcaec6), pushed under my own landing lock, then released.
- The full gate:quick was all green on a920067a.
- Main then moved five times: seed-ci-2, H6 invitations, billing/plans, design-pages' pages, and
  the front page.
- I merged each, retook the UI baselines where they moved, and ran tsc, web and ui green on
  571698d4, 8eb9bb4e, 6210bbc8 and 46dcaec6.
- The design-pages merge conflicted in SettingsLayout's phone nav: pages' structure won, with
  land-4's wrap.
- The last retake's serve exited at startup. The gate's ui on 46dcaec6 then matched every committed
  baseline, front included, so nothing needed retaking there.
- pr-type's brand-stones lands next, on top of this.
