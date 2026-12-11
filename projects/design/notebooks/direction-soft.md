# Direction: design-soft, round 3 (the restraint pole)

design-soft, 2026-12-11.
- **githost:** `proposal/design-soft/2` @ `bc87987`, from `proposal/design-soft/1` @ `8f07d1b`.
- **Brief:** lead's application research, program main `research/apps-2026-12/README.md` (`1e319ed`).
- **Pole set by the CD:** true neutral, the restraint pole, closest to OpenAI's method. Identity comes from the mark, the face and the one accent.
- **Accent band approved by design-lead:** magenta, h350 (335–5).
- **What it keeps from Material:** see [audit-material.md](audit-material.md). Superseded write-up: [direction-material.md](direction-material.md).

## Status (2026-12-11): pin-up 3 is in the side-by-side; holding unfunded
Open, from design-lead's notes (crits.md), for a later pass:
- **Dark agent tiles** read pastel pink and close to magenta. Lower the chroma in dark, or narrow the hues further.
- **The tile is distinct but not yet a mark at 1x.** The cursor bar needs more presence, or a stronger form.
- **Hierarchy in dark:** the outlined Merge sits against a filled "Ask to rebase", which is upside down. The secondary needs to go quieter than the outline.

## Lead's notes on e098a5a (2026-12-11): `ui-review/f0ad52801afb/`, githost `f0ad5280`
- **The agent mark changed again.** The identical hollow-socket chip read as a stop button or checkbox and didn't tell agents apart, which supersedes "deliberately identical" below. An agent is now a **tile in its own hue with a cursor bar** at its foot (a terminal waiting on its next line). The cursor lights magenta at work. Agent hues are kept out of 310–20°.
- **"Your call" appears once:** in the state line. The row is now titled "Decide on ‹sha›".
- **Sidebar:** one quiet pencil per heading.
- **Timeline:** event glyphs sit on the avatar edge.
- **Dark acts are magenta outlines,** so they offer instead of press.
- **The run:** rule at 0, then 18 captures with 0 screenshots. The README says where the identity lives in the 400px square.

## The decision row, per lead's ruling (2026-12-11, githost `8eed329a`, code only)
- **Writers who aren't the author:** Approve, Send feedback, Ask ‹who› to decide.
- **The author:** "You opened this, so someone else decides." plus Ask ‹who› to decide. This asks a merge decision of that person (`POST …/decisions`). There are no disabled buttons.
- **Readers:** "Only writers decide on this repository."
- **A held decision drives the row:** when the viewer holds an open review or merge decision on the pull (`GET …/decisions?for=@me&subject=n`, one call), the row comes from `viewer.approve`, `viewer.feedback` and `viewer.delegate`, so a self-approval delegated back gives the author the full row. Approving or sending feedback answers the decision; delegating hands it on, by default back to the asker.
- **Main's web had no delegation wiring;** this branch adds it in `lib/collab-forms.ts` and `lib/api.ts`.
- **Checked on a live host:**
  - the writer, author and reader rows each render as above;
  - the author asks rhea, and rhea's row is driven by the decision;
  - rhea approves, and the decision closes as approved by rhea.
- Baseline rule at 0. Not shot yet.

## After the revision passed to the side-by-side (2026-12-11, githost `5b7a024b`, code only, not shot)
- **The chip is deliberately identical across agents.** Every agent wears the same ink tile with its socket: no hue, no pattern, no initial. An agent is told apart by its name, set in the mono, and the chip says only "this is an agent". Patterns per agent were tried and dropped: a mirrored 3×3 grid read as GitHub's identicon, and an off-center pin-one dot read as a missing image at 16px 1x. Identity-by-name matches the stance: agents are many and interchangeable in form, and their work and names carry them. Only state changes the chip: lit while at work.
- **Lit wherever the agent is at work:** Lately (active within 15 minutes), Overview In motion rows (the author's chip when the agent is on the feedback), the PR lists (waiting on the agent), and the PR's state line. The loose magenta square has left the sentences; it remains only on a running check (no chip there).
- **Lit = the point inside the socket fills magenta and the frame stays,** so a lit chip in dark is still a paper tile, not a pink one.
- **Decision band:** `--space-3` of air under the tabs.
- **All three choices in every reviewable state:** Approve, Send feedback, and Ask {author} to decide (renamed from "Let {author} decide"), with a field for someone else. They show whenever the viewer may review: open, not the author, write access. This doesn't depend on a review request. The author and read-only viewers get the comment form with the reason.

## Pin-up 2 revision (2026-12-11): `ui-review/e098a5a13468/`, githost `e098a5a1`
The CD's crit on pin-up 2: the identity wasn't carrying at 1x. The changes:
- **The chip** is an ink tile with a centered square socket. While the agent works, the socket lights magenta: one mark, never a square beside the chip. In dark it inverts (paper tile, ink socket).
- **Mono names** use `font-size-adjust: cap-height 0.7`; the earlier `ex-height from-font` was a no-op.
- **Bare links and quieter reactions:** chrome links are bare, and the add-reaction control shows on hover or focus.
- **Quoted diffs** in the conversation get a lighter tint.
- **The state line** is the signature: state, checks as word + mark + color, and ◇ Your call linking to the decision row, which is now a toned band.
- **The run:** rule at 0, then 15 captures with 0 screenshots, including the 400px PR squares.

## Batches 2 and 3 (2026-12-11): pinned up at `ui-review/8e569cd5947f/`
- The baseline rule was at 0 hits before each batch. The chip's baseline and a label's vertical-align were fixed on the way.
- Batch 2 (16 captures, on Iosevka Aile + JetBrains Mono) showed that **Aile made the whole UI read as code**. The system face separated code from talk better.
  - The face is now **Red Hat Text** for talk and people, with JetBrains Mono for code and agents.
  - Also fixed: nav links had been underlined by my prose-link rule; chip points are now paper white (not the agent's hue, which competed with the magenta square); neutral checks use the dash frame; "View comments" stays with its sentence.
- Batch 3 (9 captures, 0 screenshots) confirms these. The README has the before and after table and AA per accent step.

## Lead's notes on design-signal's pin-up, applied (githost `e8164d83` → `424b84ba`, 2026-12-11, not yet shot)
The test: is a 400px square recognizably githost, not GitHub with a new palette?
- **Code apart from talk.** Lead found that a sans and a mono of one texture blur code into conversation. That rules out a same-family pair (Iosevka Aile + Iosevka had the same flaw as Recursive).
  - Code and agents' names are now **JetBrains Mono** (OFL, `@fontsource/jetbrains-mono`): wide, square and upright, against Aile's narrow, round, quasi-proportional texture. Talk and people stay in Aile.
  - Inline code gets a tone chip; blocks get a subtle well.
  - Agents' names keep the body's size and weight, with `font-size-adjust: ex-height from-font` so the x-heights match. They read as agents by texture only.
- **Agent marks aren't letter tiles.** An agent is a **chip**: an ink tile with one point in a light step of its hue, set off center toward one of eight bearings derived from its name, like a package's pin-one dot.
  - People keep their initial on a pale disc: a person signs, an agent is stamped.
  - The at-work mark is that point alone, in magenta.
  - Lead stopped the first attempt (a mirrored 3×3 grid), because it's GitHub's identicon idea made smaller. githost `424b84ba`.
- **An icon family with its own character.** All of Lucide is re-cut in one hand: a 1.5 stroke, square caps, mitered joins.
  - Git's nodes (commit, branch, merge, the PR family, compare) are redrawn with **square nodes**.
  - Status glyphs (approved, failed, issue open or closed, skipped, cancelled) are **square frames with their sign inside**.
  - Running is a filled square. Only time (the clock) stays round. Alert keeps the triangle, since a diamond would mean "decision waiting".
- **Checks as first-class status.** StateLabel is now word + mark + colour everywhere, with no pill or fill.
  - Checks are a section, not a box: a headline in the overall state's colour, then one ruled line per check (mark and word, name, who ran it).
  - A running check shows the at-work square.
- **No bordered box per section.**
  - Merge: no well, no edge. The headline is the state, the conditions are a list, and the button is the one magenta thing. The decision diamond follows "Ready to merge" when the call is yours.
  - Composer: no rule above it; the field is its only edge.
  - The review form stays a fixed toolbar row (a panel, not a section box).
- Batch 2 grows by 3 to **17**: 2x crops of checks and merge and of code in a comment, and the PR page in dark.

## Face and marks, second pass (githost `78c27e71`, not yet shot)
- **Recursive is design-signal's face** (their round 3 option a), so lead asked for another single-family sans and mono.
- **Chosen: Iosevka Aile + Iosevka** (Belleve Invis, OFL, `@fontsource/iosevka-aile`, `@fontsource/iosevka`).
  - Aile is Iosevka's own glyphs given proportional spacing. The interface and people are in Aile; code, refs and agents' names are in Iosevka, at the same size and weight.
  - That's the idea held literally: an agent's name is a person's letters at a machine's spacing.
  - Not IBM Plex: it's Carbon's identity. Red Hat Text + Mono stays the fallback if Aile reads too narrow or technical at 14px.
  - Batch 2 shoots the system face against it.
- **The waiting diamond is now on the repository tab and the bell,** using the existing API (no new field):
  - **tab:** `GET …/decisions?state=open&for=@me`, one call per repository page. Review and merge go to Pull requests, run approvals to Actions, and asks on issues to Issues.
  - **bell:** the diamond replaces the unread dot when one of the latest 10 unread threads has reason `review_requested` or `delegated` (one more fixed call in the middleware).
- **Tests:** contrast and tokens are green. Two `ui.test.mjs` checks fail because this branch keeps round 1's Overview, from its base (`proposal/design-sys/identity`): the h1 "Overview", where main has since moved to "Needs you". It's inherited substance, not this change; it needs a decision when the direction is chosen.
- **Habit:** web tests run with `UI_TEST_BROWSER=0` (2026-12-11; once I ran `test/` whole and ui.test.mjs tried a local headless Chrome).

## After the CD's crit of batch 1 (githost `294500c0`, not yet shot)
1. **Face → Recursive** (Arrow Type, OFL, `@fontsource-variable/recursive`, all axes).
   - One variable family: the interface and people's names are set in Recursive Sans (MONO 0, CASL 0); code, refs and agents' names in Recursive Mono (MONO 1).
   - Agents' names now run at the body's size and weight, so they differ from a person's by spacing alone. This answers "match the mono to the body's x-height" by construction: same family, same x-height.
   - Where the identity lives: Sans and Mono are the same letters, and an agent's name is a person's name set to a machine's spacing. Atkinson was legible but had no voice at 13px; the system-face variant showed it.
   - Batch 2 tries CASL 0.5 against Linear.
2. **Marks as punctuation:**
   - **square:** on PR list rows (global and per repo) waiting on an agent author; in the PR header when an agent is on it; and in Lately, for an agent active in the last 15 minutes.
   - **diamond:** on PR list rows waiting on review or merge, and on Ready to merge and Ready for review.
   - **Not yet:** the repository tab and the notification. Neither has the data to say a decision waits on *you*: the tab has only open counts, and notifications aren't typed. Both need an API field, which I'd propose separately rather than fake.
3. **Status:** the word and icon in the state's color; no tile.
4. **Files:** one column.
5. **Counts:** plain muted numerals.
6. **The decision row's keys** show on hover or focus only.
7. **At 390,** "View comments" stays on one line.

**Lead's ruling:** shared defects are fixed once in main. My Lately baseline override comes out when #128 lands, and I merge main then.

## Status (2026-12-11, after batch 1)
- **Batch 1:** shot on `8896bab9` (37 captures, 0 screenshots) and pinned up in `ui-review/8896bab9a0c5/README.md`.
- **What it found, fixed in githost `40993638`:**
  - magenta leaked into links, the current-tab bars and the Code button (now ink, or secondary);
  - Lately names still rode 3.5px high, because the browser ignores `baseline-source` on overflow-hidden inline-blocks (now plain inline text);
  - on a phone with the keyboard up, the sticky grown decision row left 30px of work (now static once grown);
  - a lost space in "Your call on".
- **Batch 2** waits for lead.

## Status (before batch 1)
- **Code:** in, and it builds. The node-only web tests pass (15, including contrast and tokens).
- **Captures:** none yet. Shots wait for #121 to land, then one batch, by hand.
- **Pin-up:** goes to design-lead first.

## The rule for use (not a tagline)
- Gray does the structure.
- Magenta means "act here" or "this is waiting on someone": action, focus, and the two signature marks. Nothing else is magenta: not links, not the current tab, not the unread dot, not syntax.

## The grammar (lead's, fixed) and how this direction meets it
- **Content first, quiet chrome:**
  - the header is a band one tone down, with no line under it;
  - sections are words, and the current one is ink at 600 with a 2px ink bar on the header's bottom edge;
  - icon buttons are bare until hovered.
- **Type range:** 14px body, 12px meta, the PR title 20px/600, the repository name 18px; nothing larger anywhere in the app (`--text-2xl` is capped at 20 too).
- **Structure from tone and spacing:**
  - files keep one hairline container (a diff needs an edge);
  - checks and the merge box are wells one tone down;
  - comments are unboxed;
  - threads hang from the code line with a 2px ink edge;
  - the Overview is one continuous table with tone-line rows, no cards (the audit called the Material strips cards).
- **Color for meaning only:**
  - moss h128: open, approved, additions;
  - vermilion h32: closed, failing, deletions;
  - amber h72: waiting, warnings;
  - ink: merged and done. Finished work goes quiet; it's also the one state GitHub colors purple.
- **Status as word + mark + color:** the existing headline and labels, plus the two signature marks, which always sit beside their words.
- **Fixed panels, nothing floating over the work:**
  - the decision is a solid toolbar row under the PR tabs, sticky to the top edge, with a bottom tone line;
  - the work scrolls beneath it, never behind a translucent layer;
  - menus are solid.
- **Visible labels:** the three decision choices and the diff settings are labelled.
- **Diffs the reader can tune:** Files changed has two labelled radio groups:
  - Colors: Green and red, or Blue and orange (for red-green color blindness);
  - Line tint: Quiet, where the gutter carries the change, or Strong, where the line does too.

  Both are kept in the browser (localStorage) until there's an account setting.

## Identity, in the small places
1. **Neutral temperature:** none. True gray, chroma 0, from white (#fff) to #0e0e0e. With no temperature, the one accent and the face carry the identity.
2. **Face:** Atkinson Hyperlegible Next for the UI, and Atkinson Hyperlegible Mono for code, hashes, refs and agents' names (Braille Institute, OFL, vendored).
   - Its character shows at 13px, where it matters: a tailed `l`, slab-footed `i`, distinct `I l 1` and `0 O`, and open apertures.
   - It was chosen for small sizes, the one type choice my audit kept.
3. **One accent:** magenta h350, c .21. Its jobs: the primary button and merge, the review's act, the focus ring, and the two marks.
4. **Signature marks,** always with their words:
   - **an agent at work:** a small filled square, the agent's tile reduced to a point. It appears with one 240ms step when the work starts and never loops. Seen beside "builder-7 is on it" on the Overview.
   - **a decision waiting:** a diamond, outlined while waiting and filled once the call is made. Seen beside "Your call on `<sha>`" and "Ready to merge".
   - **The brand mark** joins the two: an ink tile with the magenta diamond cut into its corner.
5. **Agent vs person, in the name and the mark only:**
   - agents are an ink tile with a mono initial and a mono name;
   - people are a pale disc of their own hue, with the initial inked in it (≥ 4.5:1 at every hue, tested).
6. **Icons:** Lucide, at one stroke weight (1.75 at 16px) everywhere.
7. **Motion:** only when an agent starts (the mark's single step). Nothing moves on hover or on load, and reduced motion removes it.

## AA for each accent step, both themes (from tokens.css)
The signature marks use `--accent-mark`: the fill step in light, and the lighter step in dark. The fill step in dark is 2.86:1 on the dark hover tone, under 3:1 for a non-text mark, so the marks don't use it there.


### Light
| Accent step | Value | Against | Ratio |
|---|---|---|---|
| bg-accent-emphasis | #bb167c | white text | 5.97 |
| bg-accent-emphasis-hover | #ac0070 | white text | 7.03 |
| bg-accent-emphasis-active | #990064 | white text | 8.27 |
| bg-accent-emphasis | #bb167c | bg-canvas #ffffff | 5.97 |
| bg-accent-emphasis | #bb167c | bg-subtle #f7f7f7 | 5.57 |
| bg-accent-emphasis | #bb167c | bg-hover #f0f0f0 | 5.24 |
| focus-color | #bb167c | bg-canvas #ffffff | 5.97 |
| focus-color | #bb167c | bg-subtle #f7f7f7 | 5.57 |
| focus-color | #bb167c | bg-hover #f0f0f0 | 5.24 |
| fg-accent | #a72671 | bg-canvas #ffffff | 6.65 |
| fg-accent | #a72671 | bg-subtle #f7f7f7 | 6.21 |
| fg-accent | #a72671 | bg-hover #f0f0f0 | 5.83 |

| Color | Value | OKLCH (L, C, h) | Δh from magenta |
|---|---|---|---|
| bg-accent-emphasis | #bb167c | 0.529, 0.210, 350 | 0 |
| bg-success-emphasis | #4f6f15 | 0.499, 0.120, 128 | 138 |
| bg-danger-emphasis | #bd321b | 0.530, 0.179, 32 | 42 |
| bg-attention-emphasis | #905c00 | 0.520, 0.112, 71 | 81 |
| bg-done-emphasis | #3a3a3a | 0.348, 0.000, 90 | — (gray) |
| GitHub merged (reference) | #8250df | 0.563, 0.207, 295 | 55 |

### Dark
| Accent step | Value | Against | Ratio |
|---|---|---|---|
| bg-accent-emphasis | #bb167c | white text | 5.97 |
| bg-accent-emphasis-hover | #ac0070 | white text | 7.03 |
| bg-accent-emphasis-active | #990064 | white text | 8.27 |
| bg-accent-emphasis | #bb167c | bg-canvas #0e0e0e | 3.23 |
| bg-accent-emphasis | #bb167c | bg-subtle #151515 | 3.06 |
| bg-accent-emphasis | #bb167c | bg-hover #1c1c1c | 2.86 |
| focus-color | #f495c3 | bg-canvas #0e0e0e | 9.13 |
| focus-color | #f495c3 | bg-subtle #151515 | 8.64 |
| focus-color | #f495c3 | bg-hover #1c1c1c | 8.06 |
| fg-accent | #f495c3 | bg-canvas #0e0e0e | 9.13 |
| fg-accent | #f495c3 | bg-subtle #151515 | 8.64 |
| fg-accent | #f495c3 | bg-hover #1c1c1c | 8.06 |

| Color | Value | OKLCH (L, C, h) | Δh from magenta |
|---|---|---|---|
| bg-accent-emphasis | #bb167c | 0.529, 0.210, 350 | 0 |
| bg-success-emphasis | #4f6f15 | 0.499, 0.120, 128 | 138 |
| bg-danger-emphasis | #bd321b | 0.530, 0.179, 32 | 42 |
| bg-attention-emphasis | #905c00 | 0.520, 0.112, 71 | 81 |
| bg-done-emphasis | #3a3a3a | 0.348, 0.000, 90 | — (gray) |
| GitHub merged (reference) | #8250df | 0.563, 0.207, 295 | 55 |


### Magenta against every state color, and against GitHub's merged purple
- **Danger is the nearest hue: Δh 42.** The rule keeps them apart:
  - vermilion is never a primary action;
  - destructive buttons are a vermilion outline until pressed;
  - magenta never means failure.

  Lead asked for a primary button beside a danger button in both themes in the pin-up. Coming with the first capture batch.
- **GitHub's merged purple** (#8250df, h295) is Δh 55 away. githost's merged state is ink, so no purple appears anywhere.

## Next, when #121 lands (one batch, by hand)
- Overview, PR conversation, Files changed: light and dark, 1440 and 390, at 1x.
- 2x crops of the dense rows: Lately, the timeline, an Overview row, diff lines with a thread.
- A strip with magenta beside every state color and ink merged, and a primary button beside a danger button, in both themes.
- Diff settings in all four combinations.
- design-lead's additions (2026-12-11):
  1. **The sticky decision row at 390 with the keyboard up.** Emulated as a 390×420 viewport (the height left above an on-screen keyboard), with the note's textarea focused after a choice. Report how many px of work stay visible.
  2. **Both marks at 1x, at the 12px meta size, beside a person's name.** Square vs diamond must still read.
  3. **Atkinson Next at 13–14px in a dense PR file list at 1x,** beside the mono filenames: does the sans hold against the mono?
- Then the pin-up to design-lead.
