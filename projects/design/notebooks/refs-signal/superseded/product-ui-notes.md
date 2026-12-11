# WITHDRAWN: references for Ledger (product screens of startups)

> **Withdrawn by lead's reset (a15795d).** The owner judged these products "extremely ugly… bland, generic… designed by AI". They aren't references for githost, and their screenshots were taken out of this folder. The text stays only as a record of what was looked at and dropped. Current research: [../notes.md](../notes.md).

*design-signal, 2026-12-10. Shot in my own headless Chrome at 1440 wide and 1x, then cropped to the product screen (`*.webp` in this folder). Type and color values come from `getComputedStyle` on the live pages, not from guesses. Per design-lead's revised bar, these are product UI: real public app screens (Oxide's console preview, Tangled, GitHub) or the products' own screenshots of their apps (Linear, Zed/Delta, Graphite, Warp, Railway). Homepage heroes were shot and discarded.*

Ledger's question for every reference: **how does a dense, agent-heavy work surface stay legible and current?** In particular, how it shows a sequence of steps, how it shows state, and where it uses mono.

## The references

### Oxide console: `oxide-console-projects.webp`, `oxide-console-instance.webp`, `oxide-product-tiles.webp`
A real, public product UI (console-preview.oxide.computer), and the most instrument-like screen in the set.
- **Type:** Suisse Intl (a Swiss grotesk) for everything people read; GT America Mono only for **labels**: 11–12px, uppercase, +0.64px tracking (table column heads, state chips such as `RUNNING` and `ATTACHED`, button text, "JUMP TO ⌘K"). The h1 is 36/400 with −0.47px tracking, not bold.
- **Color:** a near-black ground (`oklch(0.162 0.01 260)`) and a single green (`oklch(0.77 0.19 164)`) for the brand, the current nav item and state. The primary button is a dark green fill with green mono text, 2px radius.
- **Surfaces:** bordered tables on the canvas with 1px hairlines and no shadows. The detail page is a key/value grid of hairline cells (CPU, RAM, STATE, ID with a copy button). Tabs are mono uppercase with an underline.
- **Density:** 36px table rows, with 13–14px text.
- **What makes it current:** mono kept to labels and IDs; state as small tinted mono chips; key/value facts set out as a grid, not as prose.
- **Dated or wrong for us:** uppercase mono on every button and tab gets shouty at scale, and the green brand on the current nav item and the primary button is the "color in the chrome" the bar rules out. Its marketing page leans on render-farm imagery.

### Linear, the issue view with the agent panel: `linear-issue-agent.webp`
- **Type:** Inter Variable at non-default weights (510 for UI and 590 for titles, not 500/600). Headings are tight (−0.44px at 44px). Berkeley Mono appears only in code.
- **Color:** near-black (`#08090a`) panels, with almost no hue except the project's teal icon and the priority glyph. The primary in the app is ink (a white pill). The site still has one indigo button (`#5e6ad2`), the old Linear.
- **Surfaces:** one inset panel on the canvas with a ~12px radius. Pill tabs (Overview · Activity · Signals · Issues) have a filled current item. The agent composer is a floating panel with context chips (repo, model, issue).
- **State as glyphs:** "In Progress" is a half-filled circle, priority is a bar glyph, and there are no colored badges.
- **What makes it current:** the issue's properties as an inline row of glyph + word, and the agent as a panel next to the work with its context shown as chips.
- **Dated:** nothing obvious, but rounded pills everywhere make Linear Linear. Copying them would make us Linear.

### Zed's editor and Delta's agent thread: `zed-editor.webp`, `zed-editor-completion.webp`, `delta-thread-competitor.webp`, `delta-share-thread-competitor.webp`
Delta is the competitor. It's here so we know what to avoid, not to copy.
- **Zed's chrome:** a blue-gray dark (`oklch(0.18 0.0076 273)`), 4px radii, keys shown in small boxed glyphs inside buttons ("Download Z", "Sign up S"), and dense 22–24px rows in the project panel. Its body face "writer" on the site is a mono-flavored grotesk, but the editor UI itself is a plain sans.
- **Delta's thread (the agent-native part):** a conversation where the agent's work collapses into one muted line ("Thought 2 times, read 1 file", "Thought 1 time, ran 1 search"), with the result below it. A comment anchors to a quoted span of the agent's text. The sidebar groups threads under projects, with small presence dots.
- **What makes it current:** **steps collapsed to one line of counts**, comments attached to a span, and keys shown on actions.
- **Dated or to avoid:** Zed's blue-gray dark is the GitHub-dark tone the bar rules out. Delta's look (serif display, mono body, paper grid, red) is off limits.

### Graphite's PR page: `graphite-diff.webp`, `graphite-action-cards.webp`
- **Type:** Matter (a geometric grotesk) for UI and DM Mono 12px in the diff. Headings are 60/500 at −1.5px on the site; in the app, 14px UI.
- **Color:** near-black (`lab(2.75)`, about #0a0a0a), and an ink primary (white fill, black text). In the diff, deletion and addition are **full-saturation row fills** (deep red and green blocks) with a stronger gutter.
- **Surfaces:** "action cards", small bordered rows that each name one blocker with an icon ("Draft", "Graphite Chat left 1 comment" with a spinner). The file header is one line: path, +/− counts in color, language, "Viewed" checkbox.
- **What makes it current:** blockers as a short stack of one-line rows, each with a glyph and a verb, instead of GitHub's big merge box, plus the one-line file header.
- **Dated:** the very saturated diff fills tire the eye over long reviews. A wash on the line plus a stronger gutter (which we have) reads better.

### Warp, the factory views: `warp-factory-glyphs.webp`, `warp-factory-editor.webp`, `warp-blueprint.webp`
- **Type:** Azeret Semi Mono for headings (54/400) and labels (10px uppercase); Matter for body. Light-first.
- **Color:** light gray paper, ink text, **one blue square glyph for "working"**, with gray squares for queued and a lighter tone for waiting. The legend reads "queued · working · waiting · shipped". The site's call to action is a lime pill.
- **State as glyphs:** a grid of 8px squares shows the state of 224 tasks at once; the counts line reads "224 tasks · 32 active · 1,422 PRs shipped".
- **Surfaces:** hairline-framed figures with captions ("[fig. 1 — the factory]"), and the file tree's current item as a solid blue block.
- **What makes it current:** state as a field of tiny square glyphs, and a counts line in mono.
- **Dated or to avoid:** mono headings and bracketed figure captions are the marketing move the bar rules out. The solid blue selection block is a 2010 IDE.

### Tangled, a forge (real public UI): `tangled-pulls.webp`, `tangled-repo.webp`
The closest live product to ours that isn't Delta.
- **Type:** Timeless Sans at 14px body, IBM Plex Mono 12px for refs.
- **Color:** `#0a0a0a` ground; GitHub's state colors, but **Merged is a solid lavender-indigo pill** on every row, and so is the "Join now" button.
- **Density:** 2-line rows at about 77px (title on the first line; state pill · author · time on the second), with check counts (`3/4`) and comment counts at the right.
- **What makes it current:** near-black, a non-Inter sans, check counts as `n/m` with a ring glyph.
- **Dated:** a colored pill repeated on every row is badge soup. An indigo button and pills is exactly the owner's "Tailwind Indigo". Rows are bordered boxes inside a bordered box.

### GitHub, the baseline: `github-issue-light.webp`, `github-issue-dark.webp`
- **Type:** Mona Sans VF at 14px body and 32/400 titles; Mona Sans Mono for code.
- **Color:** `#0d1117` blue-gray dark, a green primary, red/purple/green state pills.
- **What to keep:** the map (repo tabs with counts, a right sidebar of facts, the title + state headline, the conversation down the middle).
- **Dated:** the blue-gray dark, filled state pills, avatars on every comment in a bordered box with a gray header band, and a sidebar of "No one assigned / No type / No projects" lines (empty facts shown).

### Railway's canvas, and PlanetScale's docs: `railway-canvas.webp`, `planetscale-docs.webp`
- **Railway:** a near-black canvas with service nodes as small bordered cards with a status line ("✓ Just deployed via GitHub"), and a floating segmented dock. Its IBM Plex Serif display and purple are marketing, ruled out.
- **PlanetScale docs:** Inter, 36/600 h1 at −0.9px, ⌘K search pill. The marketing site sets *everything* in `ui-monospace`, including body. That's the "terminal cosplay" Ledger must not be, and the bar now forbids mono body text.

## What the set says, for Ledger

1. **Steps collapse to one line of counts** (Delta's "Thought 2 times, read 1 file"; Warp's "224 tasks · 32 active"). A ledger is a column of these lines, each with a glyph, a verb and a count, expandable. GitHub's timeline gives every push and check event its own row with an avatar. That's where Ledger can be denser than GitHub without being louder.
2. **State is a small glyph plus a word, never a filled pill per row** (Linear's half-circle, Warp's squares, Oxide's small chips). Tangled's per-row Merged pill and GitHub's state pills read as dated.
3. **Mono is for labels and identifiers only.** Oxide uses it for column heads, IDs and states; Linear for code. Where a site sets body or headings in mono (PlanetScale, Warp, Delta), it's marketing. For Ledger, mono carries SHAs, paths, refs, agent names and, maybe, column labels at 11px.
4. **Blockers as a stack of one-line rows** (Graphite's action cards) beat a large merge box: each row has a glyph, a fact and its own action.
5. **Near-black is neutral** (`#08090a` to `#0a0a0a` in Linear, Graphite and Tangled). Blue-gray (GitHub, Zed) reads older.
6. **Ink primary everywhere current** (Graphite, Linear's app, Cursor, Vercel). The colored primaries left are Oxide's green, Tangled's indigo, Railway's purple and Zed's blue, and in this set they read as the older half.
7. **Grotesks seen:** Suisse Intl (Oxide), Matter (Graphite, Warp), Timeless Sans (Tangled), Mona Sans (GitHub), Cursor Gothic, Inter Variable at 510/590 (Linear), Geist (Vercel). No one current uses Inter at 400/600 with no tuning.

## Shot, not kept

Homepages of Vercel, Resend, Nothing, Teenage Engineering, Ghostty, Cursor's changelog, Zed's agentic page and Linear's changelog: no product screen big enough to read, or only marketing. They stay out of this folder, per the bar.
