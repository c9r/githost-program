# UI review checklist

Held to the best tools people use for code review and operations (Linear, GitHub's newer
review UI, Vercel's dashboard): calm, dense where people scan, unmistakable where people
decide. Every screenshot set in `ui-review/<sha>/` is reviewed against this list, in **light
and dark**, at **1440** and **390** wide. A finding names the page, the theme and width, what's
wrong, and what it should be.

## 1. The job of each page, in five seconds

- [ ] Within five seconds of looking, it's clear what the page is for and what, if anything, the
      person must do. The one primary action on the page is visually the strongest element after
      the title.
- [ ] "Needs you" answers, top to bottom: what can I merge now, what's waiting on my verdict,
      what's blocked, what did agents do since I last looked. Nothing above those competes.
- [ ] No page shows two things that look equally important when they aren't.

## 2. Hierarchy

- [ ] One `h1` per page; the visual levels match the heading levels (h1 > h2 > h3 > body >
      meta) and no level is skipped.
- [ ] Titles of things (review titles, repo names, commit subjects) outrank metadata (ids,
      times, hashes); metadata is muted, never louder than content.
- [ ] Status (open / approved / rejected / merged, mergeable / conflicts) is readable at a
      glance and placed where the eye starts (near the title), not only in a side panel.
- [ ] Page header pattern is identical everywhere: breadcrumb → title (+ status) → one-line
      context → tabs.

## 3. Typography

- [ ] A small, consistent type scale (about 5 steps); no one-off sizes. Body ≥ 14 px; meta text
      ≥ 12 px; nothing smaller.
- [ ] Monospace only for code, hashes, refs, paths. Hashes are short (7–8) with the full value
      available.
- [ ] Line length of prose ≤ ~75 characters (review descriptions, comments).
- [ ] Numbers in tables are tabular and right-aligned; times are relative with absolute on hover
      and in `datetime`.
- [ ] Long names (repos, agents, branches, review titles, file paths) wrap or truncate
      deliberately, never overflow their container or push a table off-screen.

## 4. Spacing and alignment

- [ ] One spacing scale (4/8-based). Vertical rhythm between sections is constant across pages.
- [ ] Left edges align: page title, tabs, tables and panels start on one line.
- [ ] Table cells align on a baseline; badges, avatars and text sit on the same centre line.
- [ ] Side panels align their top with the main column's first block.
- [ ] No orphaned separators ("·" or "/" with nothing on one side); no double borders.

## 5. Colour and contrast, both themes

- [ ] Text ≥ 4.5:1, large text and UI components (borders of inputs, focus rings, badges'
      boundaries) ≥ 3:1, in light **and** dark (WCAG 2.2 1.4.3, 1.4.11).
- [ ] Colour is never the only cue: every state is also a word; additions/deletions also `+`/`−`.
- [ ] Dark mode is designed, not inverted: surfaces step up in lightness, shadows aren't relied
      on, saturated colours are desaturated, nothing glows.
- [ ] Status colours mean one thing each, everywhere: blue open, green approved / clean, red
      rejected / conflict, purple merged, amber pending / unchecked.
- [ ] Diff backgrounds are distinguishable from each other and from hover, in both themes.

## 6. Density where people scan

- [ ] Lists of reviews, commits, log entries and events fit ≥ 12 rows above the fold at 1440.
- [ ] Each row shows what is needed to decide whether to open it: title, who, state, size,
      age. Nothing that needs a click to compare rows.
- [ ] Row height constant; no row grows because of a badge wrapping.

## 7. Empty, loading and error states

- [ ] Every list has an empty state that says why it's empty and what makes it fill (with the
      exact command, when it's an agent action).
- [ ] 404 and 500 say what happened and offer a way on, in the normal frame.
- [ ] Form errors are shown next to the action, focused, announced (`role=alert`), and keep
      what was typed.
- [ ] Results of an action (approved, merged, commented) are shown where the action was taken
      and receive focus.
- [ ] Revoked identities, empty repositories, reviews with no description, commits with no
      pusher are all designed, not accidental.

## 8. Steering: approve, reject, comment to redirect, merge

- [ ] On a review, the decision controls are visible without scrolling at 1440, and reachable
      in one tab-stop sequence after the title at 390.
- [ ] Approve, reject and merge are distinct in colour **and** label; merge never looks like
      approve. Destructive or irreversible actions (merge, revoke) say what they will do.
- [ ] When an action is unavailable, the page says why in one sentence, in place of the button.
- [ ] "Comment" says it reaches the agent ("redirects the author"); a rejection asks for the
      reason.
- [ ] Conflicts say which files and offer "ask to rebase" in one click.
- [ ] From "Needs you", every decision is one click (approve, merge) or one click plus text
      (reject, comment).

## 9. Who did what, why, with what result

- [ ] Every change shows **pushed by** (verified by the host) beside **authored by** (claimed
      by the commit), and the difference is legible: verified looks verified.
- [ ] Agents and humans are distinguishable at a glance (mark shape + word), consistently.
- [ ] The ref log reads as a sentence: who, did what to which ref, from → to, how (push /
      merge / review), when.
- [ ] A review's timeline tells its story in order: opened, revisions, comments, verdicts,
      merge, with the actor on each.
- [ ] Merges show who merged and the resulting commit; rejections show the reason.

## 10. Responsive (390 wide)

- [ ] No horizontal page scroll. Tables either fit, collapse to stacked rows, or scroll inside
      their own frame with a visible affordance.
- [ ] Navigation fits or collapses predictably; the current section stays visible.
- [ ] Side panels move below the main content in a sensible order (on a review: status and
      decision come before the long diff).
- [ ] Touch targets ≥ 24×24 px (WCAG 2.5.8), ideally 44.
- [ ] Code and diffs scroll horizontally inside their frame; line numbers stay put.

## 11. Focus and keyboard

- [ ] Every interactive element shows a focus ring with ≥ 3:1 contrast against its
      background in both themes; nothing is hidden by sticky headers (2.4.11).
- [ ] Skip link works and lands on `main`.
- [ ] Tab order follows reading order; on a review: title → section links → conversation →
      comment form → decision. No traps; scrollable regions are focusable.
- [ ] Every action works without a mouse and without JavaScript (forms post).
- [ ] After an action, focus moves to its result.
- [ ] `aria-current` on the current nav item, tab, filter and breadcrumb.

## 12. Consistency and craft

- [ ] One button style per role (primary, secondary, merge, danger, link) across the app.
- [ ] Same component for the same thing everywhere (identity, ref, hash, time, badge).
- [ ] Copy is plain, short and specific; no jargon a reviewer wouldn't use; sentence case.
- [ ] American English (the owner's rule, program PLAN.md). Flag British spellings in UI copy as an item for the page's owner: colour, behaviour, organisation, cancelled, centre, grey, licence (noun). To check, run `git grep -inE '\b(colour|behaviour|organis|cancelled|centre|grey|licence)' -- apps/web/src`.
- [ ] Favicon, page titles (`<thing> · githost`), and the footer are deliberate.

## 13. States (every critique has a "States" section)

Look at the 2x crops in `states/` (`ui-shots --shoot` makes them, and `--states` makes only them). Each target is shown at rest, hover, keyboard focus and active (mouse held down), in light and dark, on a sheet per target. Check each against the system's reference for its role, at the zoom where the defect would show:

- [ ] **Selected** (header sections, bell on its page, UnderlineNav, SubNav, settings nav). The mark matches the reference, UnderlineNav's current tab: a flat bar of `--border-current`, ends square to the edge. It doesn't curl into rounded corners, taper, or change colour from one nav to the next. Look at its ends at 4x, on every selected sheet, not only on the ones a change touched. (Missed until 2026-12-10: the header's inset shadow curled. See ui-review/7ed2818f1d91.)
- [ ] **Selected survives interaction.** Hovering, focusing or pressing the current item keeps its mark. A hover rule must not override the current rule: watch rule order at equal specificity.
- [ ] **Hover** is visible on every interactive target (bg-hover or the grey bar), is distinct from selected, and doesn't move layout (no size or weight change that shifts neighbours).
- [ ] **Focus** shows the ring outside the element at ≥ 3:1 in both themes, unclipped by the crop's parent (overflow) or by a neighbour, and doesn't hide the selected mark.
- [ ] **Active** gives feedback (pressed tint) or at least doesn't look broken. Buttons don't jump.
- [ ] **Menus:** items' hover, focus and active match the menu reference. The open panel's edge and shadow read in dark.
- [ ] **Rows:** the hover tint spans the whole row and the focus ring sits on the link, in both themes.
- [ ] **Diff the crops against the last set** (`magick compare -metric AE` per file). Any non-zero diff outside the change's intent is a regression until explained (seeded SHAs and times excepted).
- [ ] **Forced colours:** selected marks are borders or outlines, not backgrounds or shadows, which forced-colours mode drops.
