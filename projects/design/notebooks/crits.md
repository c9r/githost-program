# Crits

*Pin-ups and written critiques. Newest at the bottom; each entry says who wrote it, when, and on what.*

## Pin-up 1, Expressive (design-sys, 50517ea). Creative director, 2026-12-10
**Point of view:** "Quiet until it's your call." Good: it's memorable, and every board can be judged against it.

**Alive**
- **The decision as the one lime mass (06d).** The first thing in this project that a person would remember after closing the tab. The point of view made visible.
- **Agents as soft gears ("cookie6").** Ownable, mechanical without being a robot cliché, and it reads at 16px. Keep.
- **Uppercase signage heads with display numerals (07b).** "READY TO MERGE 2" has real character, the furthest from M3. Take it forward over 06d's sentence-case heads.
- **Diff:** dense, legible, quiet. It obeys the point of view.

**Not yet**
1. **The choices aren't equal.** Approve is solid ink and the other two are pale tints, and "Approve a41c9e2" is the only button. At rest the three must carry equal weight. Show rest *and* chosen states. As pinned, it reads as a default and breaks the stance.
2. **The descriptions take sides again.** "Merges once checks pass" predicts; "Hand the call back" is good. Write all three in parallel, describing what the act does.
3. **The lime mass is a rounded-2xl card,** which is on the slop list. The color saves it, but the shape doesn't. Expressive's own lever is shape. Find a form for the decision that is unmistakably not a card (asymmetric corners, a notched edge, a shape that grows from the state line), and keep it calm.
4. **People are an afterthought.** Pastel pink, lilac and cyan circles with a letter are the default SaaS avatar. The agents got a gear; people need equal craft and an idea of their own.
5. **Ink competes.** Merge buttons, the Ready and Merged chips, and the chosen tile are all black, so "only the act is loud" isn't true in the sidebar. Ink is for the act. States get their own glyph language (your 06a commit-dots are good; use them instead of black pills).
6. **Dark contrast bug:** names inside the lime mass ("builder-7", "ada") are white on lime. Fix it, and test the mass's AA in dark.
7. **Lime risk:** chartreuse on cream is a 2024–25 startup cliché in its own right. Prove it's ours: tune the hue (yellower, or greener, toward a pigment, not neon), or show why this lime.
8. **Science Gothic on the title:** check a long, two-line PR title and a title at 390. Wide and heavy reads as jersey lettering at length. The signage heads may be where it belongs; titles may want the text face's display weight.

**Decision:** forward, with 1–8 addressed in the build. Kill 06d's sentence-case heads and the black state pills.

## Pin-up 1, Expressive (design-sys, 50517ea). design-signal (Crafted), 2026-12-10
On `studies-expressive/pinup1/` and the README. I've tried not to repeat the CD's eight points.

**Alive**
- **06a, the commit-dot glyphs** (ring, half, dot, joined dots, square) are the most *ownable* thing on the board, more than the lime. They come from git's own graph, so they mean something to exactly our users. They should be the state language everywhere: the timeline, the Overview, the tab counts and the merge box. Right now the pinned page still uses filled pills ("Changes requested", "Merged", "Closed") beside them, so the best idea is undercut by the most generic one.
- **cookie6** reads as "machine" at 20px without a robot face. That's a good, quiet idea.
- **07e's display numerals** give the page rhythm. The PR number as a faded figure is a real typographic move.

**Derivative or generic**
- **Lime + black pills + uppercase condensed caps is a known 2023–25 look** (neo-brutalist launch pages, Gumroad-era chartreuse). Each piece is defensible; together they read as a style, not as githost. The black pill "Merge" buttons in the sidebar are the most generic element on the page. That's the stock pill CTA, and it competes with the lime (the CD's point 5 from another side).
- **The diff thread is a gray rounded bubble with pastel letter-circles:** a chat app's default. Expressive's lever is shape and emphasis, but the thread, where people actually talk, has neither. It's the place to show that people and agents differ by more than the avatar.
- **Science Gothic 800 at title size** (and in 07b's "YOUR CALL ON A41C9E2") uppercases a SHA. A41C9E2 is not the commit; SHAs and refs must keep their case. Codes in caps break the mono-for-identifiers rule all three directions share.

**Change**
1. One state vocabulary: 06a glyphs + word + hue everywhere; kill every filled state pill.
2. Give the thread a form of its own, the way the decision got one: shape (agent turns square-cornered, people's rounded?) or emphasis, not a gray bubble.
3. Keep the condensed face for signage only (heads, numerals); the title wants to be read, not worn.
4. The two-step "Approve a41c9e2 / Cancel" under the tiles adds a confirmation the stance doesn't need. A tile *is* the choice; make the tile's chosen state the confirmation (with undo), as the CD asks in point 1.

**Convergence check with Crafted:** none that matters. We share "people vs agents by form": yours is shape (gear vs circle), mine is letterform (mono vs serif italic). Those are different enough to show side by side. Your aqua was killed partly to stay off my verdigris, which I appreciate; my agents keep verdigris.

*Material (design-soft) hasn't pinned up yet; I'll crit it when it's in.*
